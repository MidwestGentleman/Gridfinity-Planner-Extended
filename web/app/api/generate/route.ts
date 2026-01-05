import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir, unlink, readFile } from 'fs/promises';
import { join } from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { BasicCupParameters, BaseplateParameters, TrayParameters, ItemHolderParameters, DrawersParameters, SilverwareParameters, ModelType, ModelParameters } from '@/lib/types';
import { calculateDrawerFit } from '@/lib/drawer-calculator';

const execAsync = promisify(exec);

// For MVP: Use the existing SCAD file and inject parameters
// This is simpler than generating a complete script
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { modelType, parameters }: { modelType: ModelType; parameters: ModelParameters } = body;

    // Determine which SCAD file to use and which parameters to process
    let scadFilePath: string;
    let replacements: Array<[RegExp, string]> = [];

    if (modelType === 'basic_cup') {
      scadFilePath = join(process.cwd(), '..', 'gridfinity_basic_cup.scad');
      const cupParams = parameters as BasicCupParameters;
      
      replacements = [
        // Dimensions
        [/^(\s*)width\s*=\s*\[[^\]]+\];/m, `$1width = [${cupParams.width[0]}, ${cupParams.width[1]}];`],
        [/^(\s*)depth\s*=\s*\[[^\]]+\];/m, `$1depth = [${cupParams.depth[0]}, ${cupParams.depth[1]}];`],
        [/^(\s*)height\s*=\s*\[[^\]]+\];/m, `$1height = [${cupParams.height[0]}, ${cupParams.height[1]}];`],
        // General options
        [/^(\s*)filled_in\s*=\s*"[^"]+";/m, `$1filled_in = "${cupParams.filled_in}";`],
        [/^(\s*)wall_thickness\s*=\s*[^;]+;/m, `$1wall_thickness = ${cupParams.wall_thickness};`],
        [/^(\s*)headroom\s*=\s*[^;]+;/m, `$1headroom = ${cupParams.headroom};`],
        // Lip options
        [/^(\s*)lip_style\s*=\s*"[^"]+";/m, `$1lip_style = "${cupParams.lip_style}";`],
        [/^(\s*)lip_top_notches\s*=\s*\w+;/m, `$1lip_top_notches = ${cupParams.lip_top_notches};`],
        [/^(\s*)lip_clip_position\s*=\s*"[^"]+";/m, `$1lip_clip_position = "${cupParams.lip_clip_position}";`],
        // Subdivisions
        [/^(\s*)vertical_chambers\s*=\s*\d+;/m, `$1vertical_chambers = ${cupParams.vertical_chambers};`],
        [/^(\s*)horizontal_chambers\s*=\s*\d+;/m, `$1horizontal_chambers = ${cupParams.horizontal_chambers};`],
        [/^(\s*)chamber_wall_thickness\s*=\s*\[[^\]]+\];/m, `$1chamber_wall_thickness = [${cupParams.chamber_wall_thickness[0]}, ${cupParams.chamber_wall_thickness[1]}];`],
        // Base features
        [/^(\s*)enable_magnets\s*=\s*\w+;/m, `$1enable_magnets = ${cupParams.enable_magnets};`],
        [/^(\s*)enable_screws\s*=\s*\w+;/m, `$1enable_screws = ${cupParams.enable_screws};`],
        [/^(\s*)magnet_size\s*=\s*\[[^\]]+\];/m, `$1magnet_size = [${cupParams.magnet_size[0]}, ${cupParams.magnet_size[1]}];`],
        [/^(\s*)screw_size\s*=\s*\[[^\]]+\];/m, `$1screw_size = [${cupParams.screw_size[0]}, ${cupParams.screw_size[1]}];`],
        [/^(\s*)magnet_easy_release\s*=\s*"[^"]+";/m, `$1magnet_easy_release = "${cupParams.magnet_easy_release}";`],
        [/^(\s*)floor_thickness\s*=\s*[^;]+;/m, `$1floor_thickness = ${cupParams.floor_thickness};`],
        [/^(\s*)efficient_floor\s*=\s*"[^"]+";/m, `$1efficient_floor = "${cupParams.efficient_floor}";`],
        [/^(\s*)half_pitch\s*=\s*\w+;/m, `$1half_pitch = ${cupParams.half_pitch};`],
        [/^(\s*)flat_base\s*=\s*"[^"]+";/m, `$1flat_base = "${cupParams.flat_base}";`],
        // Label options
        [/^(\s*)label_style\s*=\s*"[^"]+";/m, `$1label_style = "${cupParams.label_style}";`],
        [/^(\s*)label_position\s*=\s*"[^"]+";/m, `$1label_position = "${cupParams.label_position}";`],
        // Wall Cutout - Vertical
        [/^(\s*)wallcutout_vertical\s*=\s*"[^"]+";/m, `$1wallcutout_vertical = "${cupParams.wallcutout_vertical}";`],
        [/^(\s*)wallcutout_vertical_position\s*=\s*\[[^\]]+\];/m, `$1wallcutout_vertical_position = [${cupParams.wallcutout_vertical_position[0]}, ${cupParams.wallcutout_vertical_position[1]}, ${cupParams.wallcutout_vertical_position[2]}, ${cupParams.wallcutout_vertical_position[3]}];`],
        [/^(\s*)wallcutout_vertical_width\s*=\s*[^;]+;/m, `$1wallcutout_vertical_width = ${cupParams.wallcutout_vertical_width};`],
        [/^(\s*)wallcutout_vertical_angle\s*=\s*[^;]+;/m, `$1wallcutout_vertical_angle = ${cupParams.wallcutout_vertical_angle};`],
        [/^(\s*)wallcutout_vertical_height\s*=\s*[^;]+;/m, `$1wallcutout_vertical_height = ${cupParams.wallcutout_vertical_height};`],
        [/^(\s*)wallcutout_vertical_corner_radius\s*=\s*[^;]+;/m, `$1wallcutout_vertical_corner_radius = ${cupParams.wallcutout_vertical_corner_radius};`],
        // Wall Cutout - Horizontal
        [/^(\s*)wallcutout_horizontal\s*=\s*"[^"]+";/m, `$1wallcutout_horizontal = "${cupParams.wallcutout_horizontal}";`],
        [/^(\s*)wallcutout_horizontal_position\s*=\s*\[[^\]]+\];/m, `$1wallcutout_horizontal_position = [${cupParams.wallcutout_horizontal_position[0]}, ${cupParams.wallcutout_horizontal_position[1]}, ${cupParams.wallcutout_horizontal_position[2]}, ${cupParams.wallcutout_horizontal_position[3]}];`],
        [/^(\s*)wallcutout_horizontal_width\s*=\s*[^;]+;/m, `$1wallcutout_horizontal_width = ${cupParams.wallcutout_horizontal_width};`],
        [/^(\s*)wallcutout_horizontal_angle\s*=\s*[^;]+;/m, `$1wallcutout_horizontal_angle = ${cupParams.wallcutout_horizontal_angle};`],
        [/^(\s*)wallcutout_horizontal_height\s*=\s*[^;]+;/m, `$1wallcutout_horizontal_height = ${cupParams.wallcutout_horizontal_height};`],
        [/^(\s*)wallcutout_horizontal_corner_radius\s*=\s*[^;]+;/m, `$1wallcutout_horizontal_corner_radius = ${cupParams.wallcutout_horizontal_corner_radius};`],
        // Wall Pattern
        [/^(\s*)wallpattern_enabled\s*=\s*\w+;/m, `$1wallpattern_enabled = ${cupParams.wallpattern_enabled};`],
        [/^(\s*)wallpattern_style\s*=\s*"[^"]+";/m, `$1wallpattern_style = "${cupParams.wallpattern_style}";`],
        [/^(\s*)wallpattern_strength\s*=\s*[^;]+;/m, `$1wallpattern_strength = ${cupParams.wallpattern_strength};`],
        [/^(\s*)wallpattern_walls\s*=\s*\[[^\]]+\];/m, `$1wallpattern_walls = [${cupParams.wallpattern_walls[0]}, ${cupParams.wallpattern_walls[1]}, ${cupParams.wallpattern_walls[2]}, ${cupParams.wallpattern_walls[3]}];`],
        [/^(\s*)wallpattern_rotate_grid\s*=\s*\w+;/m, `$1wallpattern_rotate_grid = ${cupParams.wallpattern_rotate_grid};`],
        [/^(\s*)wallpattern_cell_size\s*=\s*\[[^\]]+\];/m, `$1wallpattern_cell_size = [${cupParams.wallpattern_cell_size[0]}, ${cupParams.wallpattern_cell_size[1]}];`],
        [/^(\s*)wallpattern_dividers_enabled\s*=\s*"[^"]+";/m, `$1wallpattern_dividers_enabled = "${cupParams.wallpattern_dividers_enabled}";`],
        [/^(\s*)wallpattern_hole_sides\s*=\s*\d+;/m, `$1wallpattern_hole_sides = ${cupParams.wallpattern_hole_sides};`],
        [/^(\s*)wallpattern_hole_radius\s*=\s*[^;]+;/m, `$1wallpattern_hole_radius = ${cupParams.wallpattern_hole_radius};`],
        [/^(\s*)wallpattern_fill\s*=\s*"[^"]+";/m, `$1wallpattern_fill = "${cupParams.wallpattern_fill}";`],
        [/^(\s*)wallpattern_border\s*=\s*[^;]+;/m, `$1wallpattern_border = ${cupParams.wallpattern_border};`],
        [/^(\s*)wallpattern_depth\s*=\s*[^;]+;/m, `$1wallpattern_depth = ${cupParams.wallpattern_depth};`],
        [/^(\s*)wallpattern_pattern_grid_chamfer\s*=\s*[^;]+;/m, `$1wallpattern_pattern_grid_chamfer = ${cupParams.wallpattern_pattern_grid_chamfer};`],
        [/^(\s*)wallpattern_pattern_voronoi_noise\s*=\s*[^;]+;/m, `$1wallpattern_pattern_voronoi_noise = ${cupParams.wallpattern_pattern_voronoi_noise};`],
        [/^(\s*)wallpattern_pattern_brick_weight\s*=\s*[^;]+;/m, `$1wallpattern_pattern_brick_weight = ${cupParams.wallpattern_pattern_brick_weight};`],
        [/^(\s*)wallpattern_pattern_quality\s*=\s*[^;]+;/m, `$1wallpattern_pattern_quality = ${cupParams.wallpattern_pattern_quality};`],
        [/^(\s*)wallpattern_colored\s*=\s*"[^"]+";/m, `$1wallpattern_colored = "${cupParams.wallpattern_colored}";`],
        // Finger Slide
        [/^(\s*)fingerslide\s*=\s*"[^"]+";/m, `$1fingerslide = "${cupParams.fingerslide}";`],
        [/^(\s*)fingerslide_radius\s*=\s*[^;]+;/m, `$1fingerslide_radius = ${cupParams.fingerslide_radius};`],
        [/^(\s*)fingerslide_walls\s*=\s*\[[^\]]+\];/m, `$1fingerslide_walls = [${cupParams.fingerslide_walls[0]}, ${cupParams.fingerslide_walls[1]}, ${cupParams.fingerslide_walls[2]}, ${cupParams.fingerslide_walls[3]}];`],
        [/^(\s*)fingerslide_lip_aligned\s*=\s*\w+;/m, `$1fingerslide_lip_aligned = ${cupParams.fingerslide_lip_aligned};`],
        // Tapered Corner
        [/^(\s*)tapered_corner\s*=\s*"[^"]+";/m, `$1tapered_corner = "${cupParams.tapered_corner}";`],
        [/^(\s*)tapered_corner_size\s*=\s*[^;]+;/m, `$1tapered_corner_size = ${cupParams.tapered_corner_size};`],
        [/^(\s*)tapered_setback\s*=\s*[^;]+;/m, `$1tapered_setback = ${cupParams.tapered_setback};`],
        // Sliding Lid
        [/^(\s*)sliding_lid_enabled\s*=\s*\w+;/m, `$1sliding_lid_enabled = ${cupParams.sliding_lid_enabled};`],
        [/^(\s*)sliding_lid_thickness\s*=\s*[^;]+;/m, `$1sliding_lid_thickness = ${cupParams.sliding_lid_thickness};`],
        [/^(\s*)sliding_min_wallThickness\s*=\s*[^;]+;/m, `$1sliding_min_wallThickness = ${cupParams.sliding_min_wallThickness};`],
        [/^(\s*)sliding_min_support\s*=\s*[^;]+;/m, `$1sliding_min_support = ${cupParams.sliding_min_support};`],
        [/^(\s*)sliding_clearance\s*=\s*[^;]+;/m, `$1sliding_clearance = ${cupParams.sliding_clearance};`],
        [/^(\s*)sliding_lid_lip_enabled\s*=\s*\w+;/m, `$1sliding_lid_lip_enabled = ${cupParams.sliding_lid_lip_enabled};`],
        // Floor Pattern
        [/^(\s*)floorpattern_enabled\s*=\s*\w+;/m, `$1floorpattern_enabled = ${cupParams.floorpattern_enabled};`],
        [/^(\s*)floorpattern_style\s*=\s*"[^"]+";/m, `$1floorpattern_style = "${cupParams.floorpattern_style}";`],
        [/^(\s*)floorpattern_strength\s*=\s*[^;]+;/m, `$1floorpattern_strength = ${cupParams.floorpattern_strength};`],
        [/^(\s*)floorpattern_rotate_grid\s*=\s*\w+;/m, `$1floorpattern_rotate_grid = ${cupParams.floorpattern_rotate_grid};`],
        [/^(\s*)floorpattern_cell_size\s*=\s*\[[^\]]+\];/m, `$1floorpattern_cell_size = [${cupParams.floorpattern_cell_size[0]}, ${cupParams.floorpattern_cell_size[1]}];`],
        [/^(\s*)floorpattern_hole_sides\s*=\s*\d+;/m, `$1floorpattern_hole_sides = ${cupParams.floorpattern_hole_sides};`],
        [/^(\s*)floorpattern_hole_radius\s*=\s*[^;]+;/m, `$1floorpattern_hole_radius = ${cupParams.floorpattern_hole_radius};`],
        [/^(\s*)floorpattern_fill\s*=\s*"[^"]+";/m, `$1floorpattern_fill = "${cupParams.floorpattern_fill}";`],
        [/^(\s*)floorpattern_border\s*=\s*[^;]+;/m, `$1floorpattern_border = ${cupParams.floorpattern_border};`],
        [/^(\s*)floorpattern_depth\s*=\s*[^;]+;/m, `$1floorpattern_depth = ${cupParams.floorpattern_depth};`],
        [/^(\s*)floorpattern_pattern_grid_chamfer\s*=\s*[^;]+;/m, `$1floorpattern_pattern_grid_chamfer = ${cupParams.floorpattern_pattern_grid_chamfer};`],
        [/^(\s*)floorpattern_pattern_voronoi_noise\s*=\s*[^;]+;/m, `$1floorpattern_pattern_voronoi_noise = ${cupParams.floorpattern_pattern_voronoi_noise};`],
        [/^(\s*)floorpattern_pattern_brick_weight\s*=\s*[^;]+;/m, `$1floorpattern_pattern_brick_weight = ${cupParams.floorpattern_pattern_brick_weight};`],
        [/^(\s*)floorpattern_pattern_quality\s*=\s*[^;]+;/m, `$1floorpattern_pattern_quality = ${cupParams.floorpattern_pattern_quality};`],
        // Advanced Label Options
        [/^(\s*)label_size\s*=\s*\[[^\]]+\];/m, `$1label_size = [${cupParams.label_size[0]}, ${cupParams.label_size[1]}, ${cupParams.label_size[2]}, ${cupParams.label_size[3]}];`],
        [/^(\s*)label_relief\s*=\s*\[[^\]]+\];/m, `$1label_relief = [${cupParams.label_relief[0]}, ${cupParams.label_relief[1]}, ${cupParams.label_relief[2]}, ${cupParams.label_relief[3]}];`],
        [/^(\s*)label_walls\s*=\s*\[[^\]]+\];/m, `$1label_walls = [${cupParams.label_walls[0]}, ${cupParams.label_walls[1]}, ${cupParams.label_walls[2]}, ${cupParams.label_walls[3]}];`],
        [/^(\s*)label_dividers\s*=\s*"[^"]+";/m, `$1label_dividers = "${cupParams.label_dividers}";`],
        // Extendable
        [/^(\s*)extension_x_enabled\s*=\s*"[^"]+";/m, `$1extension_x_enabled = "${cupParams.extension_x_enabled}";`],
        [/^(\s*)extension_x_position\s*=\s*[^;]+;/m, `$1extension_x_position = ${cupParams.extension_x_position};`],
        [/^(\s*)extension_y_enabled\s*=\s*"[^"]+";/m, `$1extension_y_enabled = "${cupParams.extension_y_enabled}";`],
        [/^(\s*)extension_y_position\s*=\s*[^;]+;/m, `$1extension_y_position = ${cupParams.extension_y_position};`],
        [/^(\s*)extension_tabs_enabled\s*=\s*\w+;/m, `$1extension_tabs_enabled = ${cupParams.extension_tabs_enabled};`],
        [/^(\s*)extension_tab_size\s*=\s*\[[^\]]+\];/m, `$1extension_tab_size = [${cupParams.extension_tab_size[0]}, ${cupParams.extension_tab_size[1]}, ${cupParams.extension_tab_size[2]}, ${cupParams.extension_tab_size[3]}];`],
        // Bottom Text
        [/^(\s*)text_1\s*=\s*\w+;/m, `$1text_1 = ${cupParams.text_1};`],
        [/^(\s*)text_size\s*=\s*[^;]+;/m, `$1text_size = ${cupParams.text_size};`],
        [/^(\s*)text_depth\s*=\s*[^;]+;/m, `$1text_depth = ${cupParams.text_depth};`],
        [/^(\s*)text_offset\s*=\s*\[[^\]]+\];/m, `$1text_offset = [${cupParams.text_offset[0]}, ${cupParams.text_offset[1]}];`],
        [/^(\s*)text_font\s*=\s*"[^"]+";/m, `$1text_font = "${cupParams.text_font}";`],
        [/^(\s*)text_2\s*=\s*\w+;/m, `$1text_2 = ${cupParams.text_2};`],
        [/^(\s*)text_2_text\s*=\s*"[^"]*";/m, `$1text_2_text = "${cupParams.text_2_text}";`],
      ];
    } else if (modelType === 'tray') {
      scadFilePath = join(process.cwd(), '..', 'gridfinity_tray.scad');
      const trayParams = parameters as TrayParameters;
      
      replacements = [
        // Dimensions (shared with basic cup)
        [/^(\s*)width\s*=\s*\[[^\]]+\];/m, `$1width = [${trayParams.width[0]}, ${trayParams.width[1]}];`],
        [/^(\s*)depth\s*=\s*\[[^\]]+\];/m, `$1depth = [${trayParams.depth[0]}, ${trayParams.depth[1]}];`],
        [/^(\s*)height\s*=\s*\[[^\]]+\];/m, `$1height = [${trayParams.height[0]}, ${trayParams.height[1]}];`],
        [/^(\s*)wall_thickness\s*=\s*[^;]+;/m, `$1wall_thickness = ${trayParams.wall_thickness};`],
        [/^(\s*)headroom\s*=\s*[^;]+;/m, `$1headroom = ${trayParams.headroom};`],
        [/^(\s*)lip_style\s*=\s*"[^"]+";/m, `$1lip_style = "${trayParams.lip_style}";`],
        // Tray-specific
        [/^(\s*)tray_corner_radius\s*=\s*\d+;/m, `$1tray_corner_radius = ${trayParams.tray_corner_radius};`],
        [/^(\s*)tray_zpos\s*=\s*\d+;/m, `$1tray_zpos = ${trayParams.tray_zpos};`],
        [/^(\s*)tray_magnet_radius\s*=\s*\d+;/m, `$1tray_magnet_radius = ${trayParams.tray_magnet_radius};`],
        [/^(\s*)tray_magnet_thickness\s*=\s*\d+;/m, `$1tray_magnet_thickness = ${trayParams.tray_magnet_thickness};`],
        [/^(\s*)tray_spacing\s*=\s*[^;]+;/m, `$1tray_spacing = ${trayParams.tray_spacing};`],
        [/^(\s*)tray_vertical_compartments\s*=\s*\d+;/m, `$1tray_vertical_compartments = ${trayParams.tray_vertical_compartments};`],
        [/^(\s*)tray_horizontal_compartments\s*=\s*\d+;/m, `$1tray_horizontal_compartments = ${trayParams.tray_horizontal_compartments};`],
        [/^(\s*)tray_custom_compartments\s*=\s*"[^"]*";/m, `$1tray_custom_compartments = "${trayParams.tray_custom_compartments}";`],
        // Base features
        [/^(\s*)enable_magnets\s*=\s*\w+;/m, `$1enable_magnets = ${trayParams.enable_magnets};`],
        [/^(\s*)magnet_size\s*=\s*\[[^\]]+\];/m, `$1magnet_size = [${trayParams.magnet_size[0]}, ${trayParams.magnet_size[1]}];`],
        [/^(\s*)enable_screws\s*=\s*\w+;/m, `$1enable_screws = ${trayParams.enable_screws};`],
        [/^(\s*)screw_size\s*=\s*\[[^\]]+\];/m, `$1screw_size = [${trayParams.screw_size[0]}, ${trayParams.screw_size[1]}];`],
        [/^(\s*)half_pitch\s*=\s*\w+;/m, `$1half_pitch = ${trayParams.half_pitch};`],
      ];
    } else if (modelType === 'item_holder') {
      scadFilePath = join(process.cwd(), '..', 'gridfinity_item_holder.scad');
      const itemParams = parameters as ItemHolderParameters;
      
      replacements = [
        // Dimensions (shared with basic cup)
        [/^(\s*)width\s*=\s*\[[^\]]+\];/m, `$1width = [${itemParams.width[0]}, ${itemParams.width[1]}];`],
        [/^(\s*)depth\s*=\s*\[[^\]]+\];/m, `$1depth = [${itemParams.depth[0]}, ${itemParams.depth[1]}];`],
        [/^(\s*)height\s*=\s*\[[^\]]+\];/m, `$1height = [${itemParams.height[0]}, ${itemParams.height[1]}];`],
        [/^(\s*)wall_thickness\s*=\s*[^;]+;/m, `$1wall_thickness = ${itemParams.wall_thickness};`],
        [/^(\s*)headroom\s*=\s*[^;]+;/m, `$1headroom = ${itemParams.headroom};`],
        // Item Holder specific
        [/^(\s*)itemholder_known_tools\s*=\s*"[^"]+";/m, `$1itemholder_known_tools = "${itemParams.itemholder_known_tools}";`],
        [/^(\s*)itemholder_known_batteries\s*=\s*"[^"]+";/m, `$1itemholder_known_batteries = "${itemParams.itemholder_known_batteries}";`],
        [/^(\s*)itemholder_known_cell_batteries\s*=\s*"[^"]+";/m, `$1itemholder_known_cell_batteries = "${itemParams.itemholder_known_cell_batteries}";`],
        [/^(\s*)itemholder_known_cards\s*=\s*"[^"]+";/m, `$1itemholder_known_cards = "${itemParams.itemholder_known_cards}";`],
        [/^(\s*)itemholder_known_cartridges\s*=\s*"[^"]+";/m, `$1itemholder_known_cartridges = "${itemParams.itemholder_known_cartridges}";`],
        [/^(\s*)itemholder_hole_clearance\s*=\s*[^;]+;/m, `$1itemholder_hole_clearance = ${itemParams.itemholder_hole_clearance};`],
        [/^(\s*)itemholder_hole_depth\s*=\s*[^;]+;/m, `$1itemholder_hole_depth = ${itemParams.itemholder_hole_depth};`],
        [/^(\s*)itemholder_hole_chamfer\s*=\s*[^;]+;/m, `$1itemholder_hole_chamfer = ${itemParams.itemholder_hole_chamfer};`],
        [/^(\s*)itemholder_hole_base_shape\s*=\s*"[^"]+";/m, `$1itemholder_hole_base_shape = "${itemParams.itemholder_hole_base_shape}";`],
        [/^(\s*)itemholder_hole_sides\s*=\s*\d+;/m, `$1itemholder_hole_sides = ${itemParams.itemholder_hole_sides};`],
        [/^(\s*)itemholder_hole_diameter\s*=\s*[^;]+;/m, `$1itemholder_hole_diameter = ${itemParams.itemholder_hole_diameter};`],
        [/^(\s*)itemholder_hole_bottom_radius\s*=\s*[^;]+;/m, `$1itemholder_hole_bottom_radius = ${itemParams.itemholder_hole_bottom_radius};`],
        [/^(\s*)itemholder_hole_size\s*=\s*\[[^\]]+\];/m, `$1itemholder_hole_size = [${itemParams.itemholder_hole_size[0]}, ${itemParams.itemholder_hole_size[1]}];`],
        [/^(\s*)itemholder_hole_rotation\s*=\s*[^;]+;/m, `$1itemholder_hole_rotation = ${itemParams.itemholder_hole_rotation};`],
        [/^(\s*)itemholder_grid_style\s*=\s*"[^"]+";/m, `$1itemholder_grid_style = "${itemParams.itemholder_grid_style}";`],
        [/^(\s*)itemholder_hole_spacing\s*=\s*[^;]+;/m, `$1itemholder_hole_spacing = ${itemParams.itemholder_hole_spacing};`],
        [/^(\s*)itemholder_hole_gridx\s*=\s*\d+;/m, `$1itemholder_hole_gridx = ${itemParams.itemholder_hole_gridx};`],
        [/^(\s*)itemholder_hole_gridy\s*=\s*[^;]+;/m, `$1itemholder_hole_gridy = ${itemParams.itemholder_hole_gridy};`],
        [/^(\s*)itemholder_auto_bin_height\s*=\s*"[^"]+";/m, `$1itemholder_auto_bin_height = "${itemParams.itemholder_auto_bin_height}";`],
        [/^(\s*)itemholder_compartments\s*=\s*\[[^\]]+\];/m, `$1itemholder_compartments = [${itemParams.itemholder_compartments[0]}, ${itemParams.itemholder_compartments[1]}];`],
        [/^(\s*)itemholder_compartment_spacing\s*=\s*[^;]+;/m, `$1itemholder_compartment_spacing = ${itemParams.itemholder_compartment_spacing};`],
        [/^(\s*)itemholder_compartment_centered\s*=\s*\w+;/m, `$1itemholder_compartment_centered = ${itemParams.itemholder_compartment_centered};`],
        // Base features
        [/^(\s*)enable_magnets\s*=\s*\w+;/m, `$1enable_magnets = ${itemParams.enable_magnets};`],
        [/^(\s*)magnet_size\s*=\s*\[[^\]]+\];/m, `$1magnet_size = [${itemParams.magnet_size[0]}, ${itemParams.magnet_size[1]}];`],
        [/^(\s*)half_pitch\s*=\s*\w+;/m, `$1half_pitch = ${itemParams.half_pitch};`],
      ];
    } else if (modelType === 'drawers') {
      scadFilePath = join(process.cwd(), '..', 'gridfinity_drawers.scad');
      const drawerParams = parameters as DrawersParameters;
      
      replacements = [
        // Render choice
        [/^(\s*)render_choice\s*=\s*"[^"]+";/m, `$1render_choice = "${drawerParams.render_choice}";`],
        // Drawer dimensions
        [/^(\s*)drawer_inner_width\s*=\s*\d+;/m, `$1drawer_inner_width = ${drawerParams.drawer_inner_width};`],
        [/^(\s*)drawer_inner_depth\s*=\s*\d+;/m, `$1drawer_inner_depth = ${drawerParams.drawer_inner_depth};`],
        [/^(\s*)drawer_inner_height\s*=\s*\d+;/m, `$1drawer_inner_height = ${drawerParams.drawer_inner_height};`],
        [/^(\s*)drawer_count\s*=\s*\d+;/m, `$1drawer_count = ${drawerParams.drawer_count};`],
        // Drawer options
        [/^(\s*)drawer_base\s*=\s*"[^"]+";/m, `$1drawer_base = "${drawerParams.drawer_base}";`],
        [/^(\s*)drawer_wall_thickness\s*=\s*[^;]+;/m, `$1drawer_wall_thickness = ${drawerParams.drawer_wall_thickness};`],
        [/^(\s*)drawer_enable_magnet\s*=\s*\w+;/m, `$1drawer_enable_magnet = ${drawerParams.drawer_enable_magnet};`],
        [/^(\s*)drawer_magnet_size\s*=\s*\[[^\]]+\];/m, `$1drawer_magnet_size = [${drawerParams.drawer_magnet_size[0]}, ${drawerParams.drawer_magnet_size[1]}];`],
        // Chest options
        [/^(\s*)chest_wall_thickness\s*=\s*[^;]+;/m, `$1chest_wall_thickness = ${drawerParams.chest_wall_thickness};`],
        [/^(\s*)chest_top_style\s*=\s*"[^"]+";/m, `$1chest_top_style = "${drawerParams.chest_top_style}";`],
        [/^(\s*)chest_bottom_grid\s*=\s*"[^"]+";/m, `$1chest_bottom_grid = "${drawerParams.chest_bottom_grid}";`],
        // Clearances
        [/^(\s*)drawer_clearance\s*=\s*\[[^\]]+\];/m, `$1drawer_clearance = [${drawerParams.drawer_clearance[0]}, ${drawerParams.drawer_clearance[1]}, ${drawerParams.drawer_clearance[2]}];`],
        [/^(\s*)chest_clearance\s*=\s*\[[^\]]+\];/m, `$1chest_clearance = [${drawerParams.chest_clearance[0]}, ${drawerParams.chest_clearance[1]}, ${drawerParams.chest_clearance[2]}];`],
        // Handle
        [/^(\s*)handle_size\s*=\s*\[[^\]]+\];/m, `$1handle_size = [${drawerParams.handle_size[0]}, ${drawerParams.handle_size[1]}, ${drawerParams.handle_size[2]}, ${drawerParams.handle_size[3]}];`],
        [/^(\s*)handle_vertical_center\s*=\s*\w+;/m, `$1handle_vertical_center = ${drawerParams.handle_vertical_center};`],
      ];
    } else if (modelType === 'silverware') {
      scadFilePath = join(process.cwd(), '..', 'gridfinity_silverware.scad');
      const silverParams = parameters as SilverwareParameters;
      
      replacements = [
        // Silverware specific
        [/^(\s*)number_of_utensils\s*=\s*\d+;/m, `$1number_of_utensils = ${silverParams.number_of_utensils};`],
        [/^(\s*)utensil_1\s*=\s*\[[^\]]+\];/m, `$1utensil_1 = [${silverParams.utensil_1.join(', ')}];`],
        [/^(\s*)utensil_2\s*=\s*\[[^\]]+\];/m, `$1utensil_2 = [${silverParams.utensil_2.join(', ')}];`],
        [/^(\s*)utensil_3\s*=\s*\[[^\]]+\];/m, `$1utensil_3 = [${silverParams.utensil_3.join(', ')}];`],
        [/^(\s*)utensil_4\s*=\s*\[[^\]]+\];/m, `$1utensil_4 = [${silverParams.utensil_4.join(', ')}];`],
        [/^(\s*)utensil_5\s*=\s*\[[^\]]+\];/m, `$1utensil_5 = [${silverParams.utensil_5.join(', ')}];`],
        [/^(\s*)utensil_6\s*=\s*\[[^\]]+\];/m, `$1utensil_6 = [${silverParams.utensil_6.join(', ')}];`],
        [/^(\s*)utensil_7\s*=\s*\[[^\]]+\];/m, `$1utensil_7 = [${silverParams.utensil_7.join(', ')}];`],
        [/^(\s*)utensil_8\s*=\s*\[[^\]]+\];/m, `$1utensil_8 = [${silverParams.utensil_8.join(', ')}];`],
        [/^(\s*)utensil_9\s*=\s*\[[^\]]+\];/m, `$1utensil_9 = [${silverParams.utensil_9.join(', ')}];`],
        [/^(\s*)utensil_10\s*=\s*\[[^\]]+\];/m, `$1utensil_10 = [${silverParams.utensil_10.join(', ')}];`],
        [/^(\s*)utensil_11\s*=\s*\[[^\]]+\];/m, `$1utensil_11 = [${silverParams.utensil_11.join(', ')}];`],
        [/^(\s*)utensil_12\s*=\s*\[[^\]]+\];/m, `$1utensil_12 = [${silverParams.utensil_12.join(', ')}];`],
        [/^(\s*)utensil_13\s*=\s*\[[^\]]+\];/m, `$1utensil_13 = [${silverParams.utensil_13.join(', ')}];`],
        [/^(\s*)utensil_14\s*=\s*\[[^\]]+\];/m, `$1utensil_14 = [${silverParams.utensil_14.join(', ')}];`],
        [/^(\s*)utensil_margin\s*=\s*[^;]+;/m, `$1utensil_margin = ${silverParams.utensil_margin};`],
        [/^(\s*)silverware_wall_clearance\s*=\s*[^;]+;/m, `$1silverware_wall_clearance = ${silverParams.silverware_wall_clearance};`],
        [/^(\s*)height\s*=\s*\[[^\]]+\];/m, `$1height = [${silverParams.height[0]}, ${silverParams.height[1]}];`],
        [/^(\s*)chamber_wall_thickness\s*=\s*\[[^\]]+\];/m, `$1chamber_wall_thickness = [${silverParams.chamber_wall_thickness[0]}, ${silverParams.chamber_wall_thickness[1]}];`],
        [/^(\s*)chamber_wall_headroom\s*=\s*[^;]+;/m, `$1chamber_wall_headroom = ${silverParams.chamber_wall_headroom};`],
        [/^(\s*)chamber_wall_top_radius\s*=\s*[^;]+;/m, `$1chamber_wall_top_radius = ${silverParams.chamber_wall_top_radius};`],
        [/^(\s*)vertical_separator_bend_angle\s*=\s*[^;]+;/m, `$1vertical_separator_bend_angle = ${silverParams.vertical_separator_bend_angle};`],
        [/^(\s*)vertical_separator_bend_position\s*=\s*[^;]+;/m, `$1vertical_separator_bend_position = ${silverParams.vertical_separator_bend_position};`],
        [/^(\s*)vertical_separator_cut_depth\s*=\s*[^;]+;/m, `$1vertical_separator_cut_depth = ${silverParams.vertical_separator_cut_depth};`],
        // Shared parameters (many are the same as Basic Cup)
        [/^(\s*)filled_in\s*=\s*"[^"]+";/m, `$1filled_in = "${silverParams.filled_in}";`],
        [/^(\s*)wall_thickness\s*=\s*[^;]+;/m, `$1wall_thickness = ${silverParams.wall_thickness};`],
        [/^(\s*)headroom\s*=\s*[^;]+;/m, `$1headroom = ${silverParams.headroom};`],
        [/^(\s*)lip_style\s*=\s*"[^"]+";/m, `$1lip_style = "${silverParams.lip_style}";`],
        [/^(\s*)lip_side_relief_trigger\s*=\s*\[[^\]]+\];/m, `$1lip_side_relief_trigger = [${silverParams.lip_side_relief_trigger[0]}, ${silverParams.lip_side_relief_trigger[1]}];`],
        [/^(\s*)lip_top_relief_height\s*=\s*[^;]+;/m, `$1lip_top_relief_height = ${silverParams.lip_top_relief_height};`],
        [/^(\s*)lip_top_notches\s*=\s*\w+;/m, `$1lip_top_notches = ${silverParams.lip_top_notches};`],
        [/^(\s*)enable_magnets\s*=\s*\w+;/m, `$1enable_magnets = ${silverParams.enable_magnets};`],
        [/^(\s*)enable_screws\s*=\s*\w+;/m, `$1enable_screws = ${silverParams.enable_screws};`],
        [/^(\s*)magnet_size\s*=\s*\[[^\]]+\];/m, `$1magnet_size = [${silverParams.magnet_size[0]}, ${silverParams.magnet_size[1]}];`],
        [/^(\s*)screw_size\s*=\s*\[[^\]]+\];/m, `$1screw_size = [${silverParams.screw_size[0]}, ${silverParams.screw_size[1]}];`],
        [/^(\s*)center_magnet_size\s*=\s*\[[^\]]+\];/m, `$1center_magnet_size = [${silverParams.center_magnet_size[0]}, ${silverParams.center_magnet_size[1]}];`],
        [/^(\s*)magnet_easy_release\s*=\s*"[^"]+";/m, `$1magnet_easy_release = "${silverParams.magnet_easy_release}";`],
        [/^(\s*)hole_overhang_remedy\s*=\s*\d+;/m, `$1hole_overhang_remedy = ${silverParams.hole_overhang_remedy};`],
        [/^(\s*)box_corner_attachments_only\s*=\s*\w+;/m, `$1box_corner_attachments_only = ${silverParams.box_corner_attachments_only};`],
        [/^(\s*)floor_thickness\s*=\s*[^;]+;/m, `$1floor_thickness = ${silverParams.floor_thickness};`],
        [/^(\s*)cavity_floor_radius\s*=\s*[^;]+;/m, `$1cavity_floor_radius = ${silverParams.cavity_floor_radius};`],
        [/^(\s*)efficient_floor\s*=\s*"[^"]+";/m, `$1efficient_floor = "${silverParams.efficient_floor}";`],
        [/^(\s*)half_pitch\s*=\s*\w+;/m, `$1half_pitch = ${silverParams.half_pitch};`],
        [/^(\s*)flat_base\s*=\s*"[^"]+";/m, `$1flat_base = "${silverParams.flat_base}";`],
        [/^(\s*)spacer\s*=\s*\w+;/m, `$1spacer = ${silverParams.spacer};`],
        [/^(\s*)minimum_printable_pad_size\s*=\s*[^;]+;/m, `$1minimum_printable_pad_size = ${silverParams.minimum_printable_pad_size};`],
        [/^(\s*)flat_base_rounded_radius\s*=\s*[^;]+;/m, `$1flat_base_rounded_radius = ${silverParams.flat_base_rounded_radius};`],
        [/^(\s*)flat_base_rounded_easyPrint\s*=\s*[^;]+;/m, `$1flat_base_rounded_easyPrint = ${silverParams.flat_base_rounded_easyPrint};`],
        [/^(\s*)label_style\s*=\s*"[^"]+";/m, `$1label_style = "${silverParams.label_style}";`],
        [/^(\s*)label_position\s*=\s*"[^"]+";/m, `$1label_position = "${silverParams.label_position}";`],
        [/^(\s*)label_size\s*=\s*\[[^\]]+\];/m, `$1label_size = [${silverParams.label_size[0]}, ${silverParams.label_size[1]}, ${silverParams.label_size[2]}, ${silverParams.label_size[3]}];`],
        [/^(\s*)label_relief\s*=\s*\[[^\]]+\];/m, `$1label_relief = [${silverParams.label_relief[0]}, ${silverParams.label_relief[1]}, ${silverParams.label_relief[2]}, ${silverParams.label_relief[3]}];`],
        [/^(\s*)label_walls\s*=\s*\[[^\]]+\];/m, `$1label_walls = [${silverParams.label_walls[0]}, ${silverParams.label_walls[1]}, ${silverParams.label_walls[2]}, ${silverParams.label_walls[3]}];`],
        // Note: Many more shared parameters exist but adding all would be very long
        // For MVP, focusing on the unique silverware parameters
      ];
    } else if (modelType === 'baseplate') {
      scadFilePath = join(process.cwd(), '..', 'gridfinity_baseplate.scad');
      const plateParams = parameters as BaseplateParameters;
      
      replacements = [
        // Dimensions
        [/^(\s*)Width\s*=\s*\[[^\]]+\];/m, `$1Width = [${plateParams.Width[0]}, ${plateParams.Width[1]}];`],
        [/^(\s*)Depth\s*=\s*\[[^\]]+\];/m, `$1Depth = [${plateParams.Depth[0]}, ${plateParams.Depth[1]}];`],
        // Plate options
        [/^(\s*)Base_Plate_Options\s*=\s*"[^"]+";/m, `$1Base_Plate_Options = "${plateParams.Base_Plate_Options}";`],
        [/^(\s*)oversize_method\s*=\s*"[^"]+";/m, `$1oversize_method = "${plateParams.oversize_method}";`],
        [/^(\s*)position_fill_grid_x\s*=\s*"[^"]+";/m, `$1position_fill_grid_x = "${plateParams.position_fill_grid_x}";`],
        [/^(\s*)position_fill_grid_y\s*=\s*"[^"]+";/m, `$1position_fill_grid_y = "${plateParams.position_fill_grid_y}";`],
        [/^(\s*)plate_corner_radius\s*=\s*[^;]+;/m, `$1plate_corner_radius = ${plateParams.plate_corner_radius};`],
        // Outer dimensions - only modify if drawer sizing is enabled, otherwise preserve original [0,0]
        // We'll handle outer dimensions in the drawer sizing section below
        [/^(\s*)outer_Height\s*=\s*[^;]+;/m, `$1outer_Height = ${plateParams.outer_Height};`],
        // Base plate options
        [/^(\s*)Enable_Magnets\s*=\s*\w+;/m, `$1Enable_Magnets = ${plateParams.Enable_Magnets};`],
        [/^(\s*)Magnet_Size\s*=\s*\[[^\]]+\];/m, `$1Magnet_Size = [${plateParams.Magnet_Size[0]}, ${plateParams.Magnet_Size[1]}];`],
        [/^(\s*)Magnet_Z_Offset\s*=\s*[^;]+;/m, `$1Magnet_Z_Offset = ${plateParams.Magnet_Z_Offset};`],
        [/^(\s*)Magnet_Top_Cover\s*=\s*[^;]+;/m, `$1Magnet_Top_Cover = ${plateParams.Magnet_Top_Cover};`],
        [/^(\s*)Corner_Screw_Enabled\s*=\s*\w+;/m, `$1Corner_Screw_Enabled = ${plateParams.Corner_Screw_Enabled};`],
        [/^(\s*)Center_Screw_Enabled\s*=\s*\w+;/m, `$1Center_Screw_Enabled = ${plateParams.Center_Screw_Enabled};`],
        [/^(\s*)Enable_Weight\s*=\s*\w+;/m, `$1Enable_Weight = ${plateParams.Enable_Weight};`],
        // Connectors
        [/^(\s*)Connector_Clip_Enabled\s*=\s*\w+;/m, `$1Connector_Clip_Enabled = ${plateParams.Connector_Clip_Enabled};`],
        [/^(\s*)Connector_Clip_Size\s*=\s*\d+;/m, `$1Connector_Clip_Size = ${plateParams.Connector_Clip_Size};`],
        [/^(\s*)Connector_Clip_Tolerance\s*=\s*[^;]+;/m, `$1Connector_Clip_Tolerance = ${plateParams.Connector_Clip_Tolerance};`],
      ];

      // Always add outer dimension replacements - they will be updated below if drawer sizing is enabled
      // This ensures the replacements exist when we try to update them
      replacements.push(
        [/^(\s*)outer_Width\s*=\s*\[[^\]]+\];/m, `$1outer_Width = [0, 0];`],
        [/^(\s*)outer_Depth\s*=\s*\[[^\]]+\];/m, `$1outer_Depth = [0, 0];`],
        [/^(\s*)position_grid_in_outer_x\s*=\s*"[^"]+";/m, `$1position_grid_in_outer_x = "${plateParams.position_grid_in_outer_x}";`],
        [/^(\s*)position_grid_in_outer_y\s*=\s*"[^"]+";/m, `$1position_grid_in_outer_y = "${plateParams.position_grid_in_outer_y}";`]
      );

      // Handle half-grid positioning
      // Check if Width or Depth has a half unit
      // Half unit can be: [5.5, 0] (fractional grid units) or [5, 21] (21mm = half grid unit)
      const HALF_GRID_MM = 21;
      const hasHalfWidth = plateParams.Width[0] % 1 !== 0 || plateParams.Width[1] === HALF_GRID_MM;
      const hasHalfDepth = plateParams.Depth[0] % 1 !== 0 || plateParams.Depth[1] === HALF_GRID_MM;

      if (hasHalfWidth || hasHalfDepth) {
        // Find position_fill_grid replacements
        const posFillXIdx = replacements.findIndex(r => r[0].source.includes('position_fill_grid_x'));
        const posFillYIdx = replacements.findIndex(r => r[0].source.includes('position_fill_grid_y'));

        // Map half-grid position to OpenSCAD position_fill_grid values:
        // - "left" / "bottom" = "near" (at start)
        // - "right" / "top" = "far" (at end)
        if (hasHalfWidth && posFillXIdx >= 0) {
          const positionX = plateParams.half_grid_position_width === 'left' ? 'near' : 'far';
          replacements[posFillXIdx] = [
            /^(\s*)position_fill_grid_x\s*=\s*"[^"]+";/m,
            `$1position_fill_grid_x = "${positionX}";`
          ];
        }

        if (hasHalfDepth && posFillYIdx >= 0) {
          const positionY = plateParams.half_grid_position_depth === 'bottom' ? 'near' : 'far';
          replacements[posFillYIdx] = [
            /^(\s*)position_fill_grid_y\s*=\s*"[^"]+";/m,
            `$1position_fill_grid_y = "${positionY}";`
          ];
        }
      }

      // Handle drawer sizing - ONLY if explicitly enabled
      // This feature is optional and should not affect normal baseplate generation
      if (plateParams.drawer_sizing_enabled && plateParams.drawer_width > 0 && plateParams.drawer_depth > 0) {
        const calculation = calculateDrawerFit(
          plateParams.drawer_width,
          plateParams.drawer_depth,
          plateParams.drawer_size_unit,
          plateParams.center_in_drawer
        );

        // Update Width and Depth with suggested values (only when drawer sizing is enabled)
        const widthIdx = replacements.findIndex(r => r[0].source.includes('Width\\s*=\\s*\\['));
        if (widthIdx >= 0) {
          replacements[widthIdx] = [
            /^(\s*)Width\s*=\s*\[[^\]]+\];/m,
            `$1Width = [${calculation.suggestedWidth[0]}, ${calculation.suggestedWidth[1]}];`
          ];
        }

        const depthIdx = replacements.findIndex(r => r[0].source.includes('Depth\\s*=\\s*\\['));
        if (depthIdx >= 0) {
          replacements[depthIdx] = [
            /^(\s*)Depth\s*=\s*\[[^\]]+\];/m,
            `$1Depth = [${calculation.suggestedDepth[0]}, ${calculation.suggestedDepth[1]}];`
          ];
        }

        // If centering is enabled, set outer dimensions to drawer size
        // The outer dimensions must be LARGER than the grid to create a border
        if (plateParams.center_in_drawer) {
          // Use the calculated outer dimensions from the drawer calculator
          // These represent the full drawer size in grid units
          const outerWidthGrid = calculation.outerWidthGrid;
          const outerDepthGrid = calculation.outerDepthGrid;

          // Find and update outer dimension replacements (they were added above)
          const outerWidthIdx = replacements.findIndex(r => r[0].source.includes('outer_Width\\s*=\\s*\\['));
          const outerDepthIdx = replacements.findIndex(r => r[0].source.includes('outer_Depth\\s*=\\s*\\['));
          const posXIdx = replacements.findIndex(r => r[0].source.includes('position_grid_in_outer_x'));
          const posYIdx = replacements.findIndex(r => r[0].source.includes('position_grid_in_outer_y'));

          // Always set outer dimensions to drawer size when centering is enabled
          // The baseplate module will handle positioning
          if (outerWidthIdx >= 0) {
            replacements[outerWidthIdx] = [
              /^(\s*)outer_Width\s*=\s*\[[^\]]+\];/m,
              `$1outer_Width = [${outerWidthGrid.toFixed(4)}, 0];`
            ];
          }

          if (outerDepthIdx >= 0) {
            replacements[outerDepthIdx] = [
              /^(\s*)outer_Depth\s*=\s*\[[^\]]+\];/m,
              `$1outer_Depth = [${outerDepthGrid.toFixed(4)}, 0];`
            ];
          }

          // Set positioning: center for X, but Y depends on move_remainder_to_top
          if (posXIdx >= 0) {
            replacements[posXIdx] = [
              /^(\s*)position_grid_in_outer_x\s*=\s*"[^"]+";/m,
              `$1position_grid_in_outer_x = "center";`
            ];
          }

          if (posYIdx >= 0) {
            // If move_remainder_to_top is enabled, use 'near' to put grid at bottom (remainder at top)
            // Otherwise, use 'center' to center the grid
            const positionY = plateParams.move_remainder_to_top ? 'near' : 'center';
            replacements[posYIdx] = [
              /^(\s*)position_grid_in_outer_y\s*=\s*"[^"]+";/m,
              `$1position_grid_in_outer_y = "${positionY}";`
            ];
          }
        } else {
          // Drawer sizing is enabled but centering is disabled
          // Reset outer dimensions to [0,0] to preserve normal grid behavior
          const outerWidthIdx = replacements.findIndex(r => r[0].source.includes('outer_Width\\s*=\\s*\\['));
          const outerDepthIdx = replacements.findIndex(r => r[0].source.includes('outer_Depth\\s*=\\s*\\['));
          
          if (outerWidthIdx >= 0) {
            replacements[outerWidthIdx] = [
              /^(\s*)outer_Width\s*=\s*\[[^\]]+\];/m,
              `$1outer_Width = [0, 0];`
            ];
          }
          
          if (outerDepthIdx >= 0) {
            replacements[outerDepthIdx] = [
              /^(\s*)outer_Depth\s*=\s*\[[^\]]+\];/m,
              `$1outer_Depth = [0, 0];`
            ];
          }
        }
      }
      // When drawer_sizing_enabled is false, outer dimensions are set to [0,0] above
      // This ensures the grid displays normally without an outer frame
    } else {
      return NextResponse.json(
        { error: `Model type '${modelType}' is not yet supported` },
        { status: 400 }
      );
    }

    // Read the original SCAD file
    let scadContent = await readFile(scadFilePath, 'utf-8');

    // Apply parameter replacements
    for (const [pattern, replacement] of replacements) {
      scadContent = scadContent.replace(pattern, replacement);
    }

    // The SCAD file uses include <modules/...> which expects modules/ to be in the same directory
    // Place the SCAD file in the parent directory root (same level as modules/) so paths work
    const parentDir = join(process.cwd(), '..');
    const tempDir = join(parentDir, 'tmp');
    await mkdir(tempDir, { recursive: true });

    // Write modified SCAD file to parent directory root (not in tmp) so modules can be found
    // We'll use a unique filename to avoid conflicts
    const timestamp = Date.now();
    const scadFileName = `gridfinity_temp_${timestamp}.scad`;
    const stlFileName = `gridfinity_temp_${timestamp}.stl`;
    
    // Place SCAD file in parent root (same level as modules/)
    const scadFile = join(parentDir, scadFileName);
    // Place STL file in tmp directory
    const stlFile = join(tempDir, stlFileName);
    
    // Write SCAD file without modifying include paths (they should work from root)
    await writeFile(scadFile, scadContent);

    // Find OpenSCAD executable
    // On macOS, Homebrew installs it in /Applications, not in PATH
    let openscadPath = 'openscad';
    const possiblePaths = [
      'openscad', // In PATH
      '/opt/homebrew/bin/openscad', // Homebrew on Apple Silicon
      '/usr/local/bin/openscad', // Homebrew on Intel
      '/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD', // macOS App bundle
    ];

    // Try each path until we find one that works
    for (const path of possiblePaths) {
      try {
        await execAsync(`"${path}" --version`);
        openscadPath = path;
        console.log(`Found OpenSCAD at: ${path}`);
        break;
      } catch {
        // Try next path
        continue;
      }
    }

    // Final check - if still default, try to verify
    if (openscadPath === 'openscad') {
      try {
        await execAsync('openscad --version');
      } catch {
        return NextResponse.json(
          {
            error: 'OpenSCAD not found',
            hint: 'OpenSCAD is not installed or not in PATH. Please install it from https://openscad.org/downloads.html or ensure it is accessible.',
            possiblePaths: possiblePaths,
          },
          { status: 500 }
        );
      }
    }

    // Execute OpenSCAD from parent directory
    // SCAD file is in root, modules/ is in root, so include <modules/...> will work
    const command = `cd "${parentDir}" && ${openscadPath} -o "tmp/${stlFileName}" "${scadFileName}"`;

    try {
      await execAsync(command, {
        timeout: 120000, // 2 minute timeout
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
      });
    } catch (error: any) {
      // Clean up
      await unlink(scadFile).catch(() => {});
      await unlink(stlFile).catch(() => {});
      
      // Extract more detailed error information
      const errorMessage = error.message || 'Unknown error';
      const stderr = error.stderr || '';
      const stdout = error.stdout || '';
      
      // Check if error is related to version or modules
      const isVersionError = (stderr || '').includes('Parser error') || (stderr || '').includes('unknown module');
      const versionHint = isVersionError 
        ? 'This project requires OpenSCAD Developer Version (not stable 2021.01). Download from https://openscad.org/downloads.html#snapshots. The stable version may not support all features.'
        : 'Make sure OpenSCAD is installed and the modules directory is accessible.';
      
      return NextResponse.json(
        {
          error: `OpenSCAD execution failed: ${errorMessage}`,
          hint: versionHint,
          details: stderr || stdout,
          isVersionError,
        },
        { status: 500 }
      );
    }

    // Read STL file
    let stlBuffer: Buffer;
    try {
      stlBuffer = await readFile(stlFile);
    } catch (error: any) {
      // Clean up on read error
      await unlink(scadFile).catch(() => {});
      await unlink(stlFile).catch(() => {});
      return NextResponse.json(
        {
          error: `Failed to read generated STL file: ${error.message}`,
          hint: 'STL file may not have been generated successfully. Check that OpenSCAD completed without errors.',
        },
        { status: 500 }
      );
    }

    // Clean up temporary files
    await unlink(scadFile).catch(() => {});
    await unlink(stlFile).catch(() => {});

    // Return STL file
    // Convert Buffer to Uint8Array for NextResponse
    return new NextResponse(new Uint8Array(stlBuffer), {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="gridfinity_${modelType}_${Date.now()}.stl"`,
      },
    });
  } catch (error: any) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate model' },
      { status: 500 }
    );
  }
}
