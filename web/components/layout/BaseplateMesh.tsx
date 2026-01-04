'use client';

import { useMemo } from 'react';
import { useAtomValue } from 'jotai';
import * as THREE from 'three';
import { layoutSceneAtom, GRID_UNIT_MM } from '@/lib/layout-state-separate';
import { calculateDrawerFit } from '@/lib/drawer-calculator';

export default function BaseplateMesh() {
  const scene = useAtomValue(layoutSceneAtom);
  const params = scene.baseplate.parameters;

  // Calculate actual dimensions
  const baseplateData = useMemo(() => {
    // Start with base dimensions from parameters
    let actualWidth = params.Width[0] + params.Width[1] / GRID_UNIT_MM;
    let actualDepth = params.Depth[0] + params.Depth[1] / GRID_UNIT_MM;
    let outerWidth = 0;
    let outerDepth = 0;
    let hasOuterFrame = false;

    // Handle drawer sizing if enabled
    if (params.drawer_sizing_enabled && params.center_in_drawer) {
      const drawerCalc = calculateDrawerFit(
        params.drawer_width,
        params.drawer_depth,
        params.drawer_size_unit,
        true
      );
      actualWidth = drawerCalc.suggestedWidth[0];
      actualDepth = drawerCalc.suggestedDepth[0];
      outerWidth = drawerCalc.outerWidthGrid;
      outerDepth = drawerCalc.outerDepthGrid;
      hasOuterFrame = true;
    } else if (params.outer_Width[0] > 0 || params.outer_Width[1] > 0) {
      // Use outer dimensions if specified
      outerWidth = params.outer_Width[0] + params.outer_Width[1] / GRID_UNIT_MM;
      outerDepth = params.outer_Depth[0] + params.outer_Depth[1] / GRID_UNIT_MM;
      hasOuterFrame = outerWidth > actualWidth || outerDepth > actualDepth;
    }

    // Baseplate geometry (main grid area)
    const baseplateWidth = actualWidth * GRID_UNIT_MM;
    const baseplateDepth = actualDepth * GRID_UNIT_MM;
    const baseplateHeight = 5; // Standard baseplate height in mm

    const baseplateGeo = new THREE.BoxGeometry(
      baseplateWidth,
      baseplateHeight,
      baseplateDepth
    );

    // Outer frame geometry (if drawer sizing with centering)
    // Simplified: just render as a larger box with the baseplate on top
    let outerFrameGeo: THREE.BufferGeometry | null = null;
    let frameOffset: [number, number, number] = [0, 0, 0];
    
    if (hasOuterFrame) {
      const frameWidth = outerWidth * GRID_UNIT_MM;
      const frameDepth = outerDepth * GRID_UNIT_MM;
      const frameHeight = baseplateHeight;
      
      // Create outer frame as a simple box
      outerFrameGeo = new THREE.BoxGeometry(frameWidth, frameHeight, frameDepth);
      
      // Calculate offset to center the inner grid
      frameOffset = [
        (frameWidth - baseplateWidth) / 2,
        0,
        (frameDepth - baseplateDepth) / 2,
      ];
    }

    // Calculate grid positions for visualization
    const positions: Array<[number, number, number]> = [];
    for (let x = 0; x < Math.floor(actualWidth); x++) {
      for (let z = 0; z < Math.floor(actualDepth); z++) {
        positions.push([
          (x + 0.5) * GRID_UNIT_MM,
          baseplateHeight + 0.5,
          (z + 0.5) * GRID_UNIT_MM,
        ]);
      }
    }

    return {
      baseplateGeometry: baseplateGeo,
      outerFrameGeometry: outerFrameGeo,
      gridPositions: positions,
      baseplateWidth,
      baseplateDepth,
      baseplateHeight,
      actualWidth: Math.floor(actualWidth),
      actualDepth: Math.floor(actualDepth),
      hasOuterFrame,
      frameOffset,
      outerWidth: hasOuterFrame ? outerWidth * GRID_UNIT_MM : 0,
      outerDepth: hasOuterFrame ? outerDepth * GRID_UNIT_MM : 0,
    };
  }, [params]);

  // Calculate center position based on actual rendered size
  const centerX = baseplateData.hasOuterFrame 
    ? baseplateData.outerWidth / 2 
    : baseplateData.baseplateWidth / 2;
  const centerZ = baseplateData.hasOuterFrame 
    ? baseplateData.outerDepth / 2 
    : baseplateData.baseplateDepth / 2;

  return (
    <group>
      {/* Outer frame (if drawer sizing with centering) */}
      {baseplateData.hasOuterFrame && baseplateData.outerFrameGeometry && (
        <mesh
          geometry={baseplateData.outerFrameGeometry}
          position={[centerX, baseplateData.baseplateHeight / 2, centerZ]}
        >
          <meshStandardMaterial
            color="#64748b"
            opacity={0.6}
            transparent
          />
        </mesh>
      )}

      {/* Main baseplate - render as individual grid cells with visible borders */}
      {Array.from({ length: baseplateData.actualWidth * baseplateData.actualDepth }, (_, i) => {
        const x = i % baseplateData.actualWidth;
        const z = Math.floor(i / baseplateData.actualWidth);
        
        // Cell spacing - each cell is slightly smaller to create visible borders
        const cellSpacing = 0.5; // mm gap between cells
        const cellSize = GRID_UNIT_MM - cellSpacing;
        const cellX = x * GRID_UNIT_MM + GRID_UNIT_MM / 2 + baseplateData.frameOffset[0];
        const cellZ = z * GRID_UNIT_MM + GRID_UNIT_MM / 2 + baseplateData.frameOffset[2];
        
        return (
          <mesh
            key={`cell-${i}`}
            position={[
              cellX,
              baseplateData.baseplateHeight / 2,
              cellZ,
            ]}
          >
            <boxGeometry args={[cellSize, baseplateData.baseplateHeight, cellSize]} />
            <meshStandardMaterial 
              color="#475569"
              roughness={0.8}
              metalness={0.1}
            />
          </mesh>
        );
      })}

      {/* Grid position indicators and magnets */}
      {baseplateData.gridPositions.map((pos, index) => {
        const x = index % baseplateData.actualWidth;
        const z = Math.floor(index / baseplateData.actualWidth);
        const isCorner =
          (x === 0 && z === 0) ||
          (x === baseplateData.actualWidth - 1 && z === 0) ||
          (x === 0 && z === baseplateData.actualDepth - 1) ||
          (x === baseplateData.actualWidth - 1 && z === baseplateData.actualDepth - 1);
        const isCenter =
          x === Math.floor(baseplateData.actualWidth / 2) &&
          z === Math.floor(baseplateData.actualDepth / 2);

        return (
          <group key={index}>
            {/* Grid position marker - small circular dot on top of cell */}
            <mesh
              position={[
                pos[0] + baseplateData.frameOffset[0],
                baseplateData.baseplateHeight + 0.1,
                pos[2] + baseplateData.frameOffset[2],
              ]}
            >
              <cylinderGeometry args={[1.5, 1.5, 0.2, 16]} />
              <meshStandardMaterial
                color={params.Enable_Magnets && (isCorner || isCenter) ? "#fbbf24" : "#cbd5e1"}
                opacity={0.8}
                transparent
              />
            </mesh>

            {/* Magnet indicators (if enabled) - embedded in baseplate */}
            {params.Enable_Magnets && (isCorner || (isCenter && params.Center_Screw_Enabled)) && (
              <mesh
                position={[
                  pos[0] + baseplateData.frameOffset[0],
                  baseplateData.baseplateHeight - params.Magnet_Size[1] / 2,
                  pos[2] + baseplateData.frameOffset[2],
                ]}
              >
                <cylinderGeometry
                  args={[
                    params.Magnet_Size[0] / 2,
                    params.Magnet_Size[0] / 2,
                    params.Magnet_Size[1],
                    16,
                  ]}
                />
                <meshStandardMaterial 
                  color="#fbbf24" 
                  metalness={0.8} 
                  roughness={0.2}
                  opacity={0.9}
                  transparent
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

