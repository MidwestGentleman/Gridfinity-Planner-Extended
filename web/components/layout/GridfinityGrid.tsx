'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { GRID_UNIT_MM } from '@/lib/layout-state-separate';

interface GridfinityGridProps {
  size: [number, number]; // [width, depth] in grid units
}

export default function GridfinityGrid({ size }: GridfinityGridProps) {
  const [width, depth] = size;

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

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geometry;
  }, [width, depth]);

  return (
    <group>
      {/* Grid lines */}
      <lineSegments geometry={gridLinesGeometry}>
        <lineBasicMaterial color="#94a3b8" opacity={0.3} transparent />
      </lineSegments>

      {/* Grid cell highlights (optional - for hover feedback) */}
      {Array.from({ length: width * depth }, (_, i) => {
        const x = i % width;
        const z = Math.floor(i / width);
        // Position at grid cell edge, not center (bins sit inside cells)
        return (
          <mesh
            key={i}
            position={[x * GRID_UNIT_MM, 0.05, z * GRID_UNIT_MM]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[GRID_UNIT_MM, GRID_UNIT_MM]} />
            <meshStandardMaterial
              color="#e2e8f0"
              opacity={0.1}
              transparent
              side={2} // DoubleSide
            />
          </mesh>
        );
      })}
    </group>
  );
}

