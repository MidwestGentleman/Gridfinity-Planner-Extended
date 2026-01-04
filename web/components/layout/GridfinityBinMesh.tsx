'use client';

import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { BasicCupParameters } from '@/lib/types';
import { createGridfinityBinGeometry, GF_LIP_HEIGHT, GF_CUP_FLOOR_THICKNESS, getWallThickness } from '@/lib/bin-geometry';

interface GridfinityBinMeshProps {
  width: number;
  depth: number;
  height: number;
  params: BasicCupParameters;
  color: string;
  opacity: number;
  transparent: boolean;
}

export default function GridfinityBinMesh({
  width,
  depth,
  height,
  params,
  color,
  opacity,
  transparent,
}: GridfinityBinMeshProps) {
  const cornerRadius = 3.75; // GF_CUP_CORNER_RADIUS
  const wallThickness = getWallThickness(height, params.wall_thickness || 0);
  const floorThickness = params.floor_thickness || GF_CUP_FLOOR_THICKNESS;
  const lipStyle = params.lip_style || 'normal';
  // Most Gridfinity bins have a lip (only 'none' style doesn't)
  const hasLip = true; // Simplified for now - can check params.lip_style === 'none' if needed
  
  // Calculate dimensions
  const bodyHeight = height - (hasLip ? GF_LIP_HEIGHT : 0);
  const innerWidth = width - wallThickness * 2;
  const innerDepth = depth - wallThickness * 2;
  const innerHeight = bodyHeight - floorThickness;

  // Position calculations - all relative to base (Y=0 at bottom of bin)
  // The group is positioned at the baseplate surface, so Y=0 is the floor
  const bodyY = bodyHeight / 2;
  const floorY = floorThickness / 2;
  const lipY = bodyHeight + GF_LIP_HEIGHT / 2;

  // Adjust positions relative to group center
  // The group will be positioned at the item's base position
  const bodyOffsetY = bodyHeight / 2;
  const floorOffsetY = floorThickness / 2;
  const lipOffsetY = bodyHeight + GF_LIP_HEIGHT / 2;
  const innerOffsetY = bodyY - floorThickness;

  return (
    <group>
      {/* Main body - outer shell with walls */}
      <RoundedBox
        args={[width, bodyHeight, depth]}
        radius={cornerRadius}
        smoothness={4}
        position={[0, bodyOffsetY, 0]}
      >
        <meshStandardMaterial
          color={color}
          opacity={opacity}
          transparent={transparent}
          metalness={0.1}
          roughness={0.7}
        />
      </RoundedBox>

      {/* Inner cavity - shows the hollow interior */}
      {wallThickness > 0 && innerHeight > 0 && innerWidth > 0 && innerDepth > 0 && (
        <RoundedBox
          args={[innerWidth, innerHeight, innerDepth]}
          radius={Math.max(0.1, cornerRadius - wallThickness * 0.8)}
          smoothness={4}
          position={[0, innerOffsetY, 0]}
        >
          <meshStandardMaterial
            color="#1a1a1a"
            opacity={0.5}
            transparent
            side={THREE.DoubleSide}
          />
        </RoundedBox>
      )}

      {/* Floor - solid base at bottom */}
      <RoundedBox
        args={[innerWidth, floorThickness, innerDepth]}
        radius={Math.max(0.1, cornerRadius - wallThickness * 0.8)}
        smoothness={4}
        position={[0, floorOffsetY, 0]}
      >
        <meshStandardMaterial
          color={color}
          opacity={opacity * 0.95}
          transparent={transparent}
          metalness={0.05}
          roughness={0.8}
        />
      </RoundedBox>

      {/* Lip/Rim at top - characteristic Gridfinity stacking feature */}
      {hasLip && (
        <RoundedBox
          args={[width + 0.5, GF_LIP_HEIGHT, depth + 0.5]}
          radius={cornerRadius}
          smoothness={4}
          position={[0, lipOffsetY, 0]}
        >
          <meshStandardMaterial
            color={color}
            opacity={opacity}
            transparent={transparent}
            metalness={0.15}
            roughness={0.6}
          />
        </RoundedBox>
      )}
    </group>
  );
}

