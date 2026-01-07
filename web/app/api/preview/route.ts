import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir, readFile, stat, unlink } from 'fs/promises';
import { join } from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { createHash } from 'crypto';
import { BasicCupParameters, BaseplateParameters, TrayParameters, ItemHolderParameters, DrawersParameters, SilverwareParameters, ModelType, ModelParameters } from '@/lib/types';
import { calculateDrawerFit } from '@/lib/drawer-calculator';
import { generateSCADScript } from '@/lib/scad-generator';

const execAsync = promisify(exec);

// Cache directory for preview STL files
const previewCacheDir = join(process.cwd(), 'tmp', 'preview');

// Generate a hash from parameters for caching
// Include a version string to invalidate cache when calcDimension fix is applied
const CACHE_VERSION = 'v2-calcDimension-fix';
function hashParameters(modelType: ModelType, parameters: ModelParameters): string {
  const str = JSON.stringify({ modelType, parameters, version: CACHE_VERSION });
  return createHash('md5').update(str).digest('hex');
}

// Reuse the SCAD generation logic from the main generate route
async function generateSTL(modelType: ModelType, parameters: ModelParameters): Promise<Buffer> {
  const parentDir = join(process.cwd(), '..');
  const tempDir = join(parentDir, 'tmp');
  await mkdir(tempDir, { recursive: true });

  // Generate SCAD content - reuse logic from generate route
  let scadContent: string;
  let scadFilePath: string;
  let replacements: Array<[RegExp, string]> = [];
  
  if (modelType === 'basic_cup') {
    // Use the dedicated SCAD generator for basic cup
    scadContent = generateSCADScript(parameters as BasicCupParameters);
  } else {
    // For other types, read the SCAD file and apply replacements
    // This is a simplified version - in production, you'd want to extract this logic
    if (modelType === 'baseplate') {
      scadFilePath = join(parentDir, 'gridfinity_baseplate.scad');
      const plateParams = parameters as BaseplateParameters;
      
    // Debug logging for baseplate parameters
    const widthTotalUnits = plateParams.Width[0] + plateParams.Width[1] / 42;
    const depthTotalUnits = plateParams.Depth[0] + plateParams.Depth[1] / 42;
    console.log('API Preview - Baseplate Parameters:', {
      Width: plateParams.Width,
      Depth: plateParams.Depth,
      WidthTotalUnits: widthTotalUnits,
      DepthTotalUnits: depthTotalUnits,
      WidthTotalMm: plateParams.Width[0] * 42 + plateParams.Width[1],
      DepthTotalMm: plateParams.Depth[0] * 42 + plateParams.Depth[1],
      ExpectedCalcDimensionWidth: `${plateParams.Width[0]} + ${plateParams.Width[1]}/42 = ${widthTotalUnits}`,
      ExpectedCalcDimensionDepth: `${plateParams.Depth[0]} + ${plateParams.Depth[1]}/42 = ${depthTotalUnits}`,
    });
      
      replacements = [
        [/^(\s*)Width\s*=\s*\[[^\]]+\];/m, `$1Width = [${plateParams.Width[0]}, ${plateParams.Width[1]}];`],
        [/^(\s*)Depth\s*=\s*\[[^\]]+\];/m, `$1Depth = [${plateParams.Depth[0]}, ${plateParams.Depth[1]}];`],
        [/^(\s*)outer_Width\s*=\s*\[[^\]]+\];/m, `$1outer_Width = [${plateParams.outer_Width[0]}, ${plateParams.outer_Width[1]}];`],
        [/^(\s*)outer_Depth\s*=\s*\[[^\]]+\];/m, `$1outer_Depth = [${plateParams.outer_Depth[0]}, ${plateParams.outer_Depth[1]}];`],
        [/^(\s*)Enable_Magnets\s*=\s*\w+;/m, `$1Enable_Magnets = ${plateParams.Enable_Magnets};`],
      ];
    } else {
      // For now, only support basic_cup and baseplate for preview
      // Other types can be added later
      throw new Error(`STL preview not yet implemented for ${modelType}. Only 'basic_cup' and 'baseplate' are supported.`);
    }
    
    const { readFile } = await import('fs/promises');
    scadContent = await readFile(scadFilePath, 'utf-8');
    for (const [pattern, replacement] of replacements) {
      scadContent = scadContent.replace(pattern, replacement);
    }
    
    // Debug: Log the generated SCAD content for baseplate to verify calcDimension is included
    if (modelType === 'baseplate') {
      const hasCalcDimension = scadContent.includes('calcDimensionWidth') || scadContent.includes('functions_gridfinity');
      console.log(`[Preview API] Baseplate SCAD - includes calcDimension functions: ${hasCalcDimension}`);
      if (!hasCalcDimension) {
        console.warn('[Preview API] WARNING: calcDimension functions may not be available in baseplate SCAD!');
      }
    }
  }

  const timestamp = Date.now();
  const scadFileName = `preview_${timestamp}.scad`;
  const stlFileName = `preview_${timestamp}.stl`;
  
  const scadFile = join(parentDir, scadFileName);
  const stlFile = join(tempDir, stlFileName);
  
  await writeFile(scadFile, scadContent);

  // Find OpenSCAD executable
  let openscadPath = 'openscad';
  const possiblePaths = [
    'openscad',
    '/opt/homebrew/bin/openscad',
    '/usr/local/bin/openscad',
    '/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD',
  ];

  for (const path of possiblePaths) {
    try {
      await execAsync(`"${path}" --version`);
      openscadPath = path;
      break;
    } catch {
      continue;
    }
  }

  // Execute OpenSCAD
  const command = `cd "${parentDir}" && ${openscadPath} -o "tmp/${stlFileName}" "${scadFileName}"`;
  
  console.log(`[Preview API] Executing OpenSCAD: ${command}`);
  try {
    const { stdout, stderr } = await execAsync(command, { maxBuffer: 10 * 1024 * 1024 });
    if (stdout) console.log(`[Preview API] OpenSCAD stdout: ${stdout}`);
    if (stderr) console.log(`[Preview API] OpenSCAD stderr: ${stderr}`);
  } catch (error) {
    console.error(`[Preview API] OpenSCAD execution failed:`, error);
    throw new Error(`OpenSCAD execution failed: ${error}`);
  }

  // Read the STL file
  const stlBuffer = await readFile(stlFile);
  
  // Clean up temporary files
  try {
    await unlink(scadFile);
    await unlink(stlFile);
  } catch {
    // Ignore cleanup errors
  }

  return stlBuffer;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const modelType = searchParams.get('modelType') as ModelType;
    const parametersJson = searchParams.get('parameters');
    
    if (!modelType || !parametersJson) {
      return NextResponse.json(
        { error: 'Missing modelType or parameters' },
        { status: 400 }
      );
    }

    const parameters: ModelParameters = JSON.parse(parametersJson);
    const cacheKey = hashParameters(modelType, parameters);
    const cacheFile = join(previewCacheDir, `${cacheKey}.stl`);

    // Check cache first
    try {
      const stats = await stat(cacheFile);
      if (stats.isFile()) {
        console.log(`[Preview API] Using cached STL for ${modelType}, cacheKey: ${cacheKey}`);
        const stlBuffer = await readFile(cacheFile);
        // Convert Buffer to Uint8Array for NextResponse
        const stlArray = new Uint8Array(stlBuffer);
        return new NextResponse(stlArray, {
          headers: {
            'Content-Type': 'application/octet-stream',
            'Content-Disposition': `inline; filename="preview_${cacheKey}.stl"`,
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    } catch {
      // Cache miss, generate new STL
      console.log(`[Preview API] Cache miss for ${modelType}, generating new STL, cacheKey: ${cacheKey}`);
    }

    // Generate STL
    await mkdir(previewCacheDir, { recursive: true });
    console.log(`[Preview API] Generating STL for ${modelType}...`);
    const stlBuffer = await generateSTL(modelType, parameters);
    console.log(`[Preview API] STL generated successfully, size: ${stlBuffer.length} bytes`);
    
    // Cache it
    await writeFile(cacheFile, stlBuffer);
    console.log(`[Preview API] STL cached to ${cacheFile}`);

    // Convert Buffer to Uint8Array for NextResponse
    const stlArray = new Uint8Array(stlBuffer);
    return new NextResponse(stlArray, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `inline; filename="preview_${cacheKey}.stl"`,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Preview generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate preview' },
      { status: 500 }
    );
  }
}

