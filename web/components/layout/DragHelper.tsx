'use client';

import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { ArrowHelper } from 'three';
import * as THREE from 'three';

interface DragHelperProps {
  position: [number, number, number];
  size: [number, number, number]; // [width, height, depth]
}

export default function DragHelper({ position, size }: DragHelperProps) {
  const [width, height, depth] = size;
  const axisLength = Math.max(width, depth) * 0.6;

  // Create arrow helpers
  const xArrow = useMemo(() => {
    return new ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      axisLength,
      0xff0000,
      axisLength * 0.2,
      axisLength * 0.1
    );
  }, [axisLength]);

  const zArrow = useMemo(() => {
    return new ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, 0),
      axisLength,
      0x0000ff,
      axisLength * 0.2,
      axisLength * 0.1
    );
  }, [axisLength]);

  return (
    <group position={position}>
      {/* X-axis (red) */}
      <primitive object={xArrow} />
      
      {/* Z-axis (blue) - note: Z is depth in Three.js */}
      <primitive object={zArrow} />

      {/* Center sphere */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[2, 16, 16]} />
        <meshStandardMaterial 
          color="#ffffff" 
          emissive="#ffffff" 
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  );
}

