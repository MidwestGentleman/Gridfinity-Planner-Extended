'use client';

import { useMemo } from 'react';
import { useAtomValue } from 'jotai';
import * as THREE from 'three';
import { layoutSceneAtom } from '@/lib/layout-state-separate';
import { calculateDrawerFit } from '@/lib/drawer-calculator';

export default function DrawerPlane() {
  const scene = useAtomValue(layoutSceneAtom);
  const drawerSize = scene.baseplate.drawerSize;

  const planeData = useMemo(() => {
    if (!drawerSize?.enabled || drawerSize.width <= 0 || drawerSize.depth <= 0) {
      return null;
    }

    const calc = calculateDrawerFit(
      drawerSize.width,
      drawerSize.depth,
      drawerSize.unit,
      false
    );

    const drawerWidthMM = calc.drawerWidthMM;
    const drawerDepthMM = calc.drawerDepthMM;

    // Create plane geometry
    const geometry = new THREE.PlaneGeometry(drawerWidthMM, drawerDepthMM);
    
    // Create material with semi-transparent appearance
    const material = new THREE.MeshStandardMaterial({
      color: '#3b82f6', // Blue color
      opacity: 0.2,
      transparent: true,
      side: THREE.DoubleSide,
      emissive: '#1e40af',
      emissiveIntensity: 0.1,
    });

    // Position the plane below the baseplate (at Y = 0, baseplate is at ~4.65mm)
    // Center it at the same position as the grid center
    // Grid extends from [0, 0] to [gridWidthMM, gridDepthMM], so center is at [gridWidthMM/2, gridDepthMM/2]
    const gridWidthMM = scene.baseplate.gridSize[0] * 42;
    const gridDepthMM = scene.baseplate.gridSize[1] * 42;
    const position: [number, number, number] = [
      gridWidthMM / 2, // Center X at grid center
      -2, // Position below the baseplate (baseplate is at ~4.65mm)
      gridDepthMM / 2, // Center Z at grid center
    ];

    return { geometry, material, position, drawerWidthMM, drawerDepthMM };
  }, [drawerSize, scene.baseplate.gridSize]);

  if (!planeData) {
    return null;
  }

  return (
    <mesh
      geometry={planeData.geometry}
      material={planeData.material}
      position={planeData.position}
      rotation={[-Math.PI / 2, 0, 0]} // Rotate to be horizontal
    >
      {/* Add wireframe edges for better visibility */}
      <lineSegments>
        <edgesGeometry args={[planeData.geometry]} />
        <lineBasicMaterial color="#3b82f6" opacity={0.5} transparent />
      </lineSegments>
    </mesh>
  );
}

