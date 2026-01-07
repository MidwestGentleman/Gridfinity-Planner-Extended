'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import {
  GRID_UNIT_MM,
  layoutPlacementsAtom,
} from '@/lib/layout-state-separate';
import { useAtomValue } from 'jotai';

interface GridfinityGridProps {
  size: [number, number]; // [width, depth] in grid units
}

export default function GridfinityGrid({ size }: GridfinityGridProps) {
  const [width, depth] = size;
  const placements = useAtomValue(layoutPlacementsAtom);

  // Create grid lines geometry
  const gridLinesGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];

    // Vertical lines (along X axis)
    for (let x = 0; x <= width; x++) {
      positions.push(x * GRID_UNIT_MM, 0.1, 0);
      positions.push(x * GRID_UNIT_MM, 0.1, depth * GRID_UNIT_MM);
    }

    // Horizontal lines (along Z axis)
    for (let z = 0; z <= depth; z++) {
      positions.push(0, 0.1, z * GRID_UNIT_MM);
      positions.push(width * GRID_UNIT_MM, 0.1, z * GRID_UNIT_MM);
    }

    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    return geometry;
  }, [width, depth]);

  return (
    <group>
      {/* Grid lines */}
      <lineSegments geometry={gridLinesGeometry}>
        <lineBasicMaterial color="#94a3b8" opacity={0.3} transparent />
      </lineSegments>

      {/* Printable batch overlays (apply to grid area, not base) */}
      {placements.placedGrids.map((block, idx) => {
        const blockWidth = block.x * GRID_UNIT_MM;
        const blockDepth = block.y * GRID_UNIT_MM;
        // Position at the center of the block (planeGeometry is centered by default)
        // block.position is in grid units, so multiply by GRID_UNIT_MM to get mm
        const posX = block.position.x * GRID_UNIT_MM + blockWidth / 2;
        const posZ = block.position.y * GRID_UNIT_MM + blockDepth / 2;
        const colorPalette = [
          '#60a5fa',
          '#f97316',
          '#22c55e',
          '#a855f7',
          '#ef4444',
          '#14b8a6',
        ];
        const color = colorPalette[idx % colorPalette.length];
        return (
          <mesh
            key={`placement-${idx}`}
            position={[posX, 0.15, posZ]} // Slightly above grid lines (y=0.1)
            rotation={[-Math.PI / 2, 0, 0]} // Rotate to be horizontal
          >
            <planeGeometry args={[blockWidth, blockDepth]} />
            <meshStandardMaterial
              color={color}
              opacity={0.35}
              transparent
              side={THREE.DoubleSide}
              emissive={color}
              emissiveIntensity={0.1}
            />
          </mesh>
        );
      })}
    </group>
  );
}
