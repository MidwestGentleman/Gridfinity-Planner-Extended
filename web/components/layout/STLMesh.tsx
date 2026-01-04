'use client';

import { useMemo, useEffect, useState } from 'react';
import { useLoader } from '@react-three/fiber';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import * as THREE from 'three';
import { ModelType, ModelParameters } from '@/lib/types';

interface STLMeshProps {
  modelType: ModelType;
  parameters: ModelParameters;
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  opacity?: number;
  transparent?: boolean;
}

export default function STLMesh({
  modelType,
  parameters,
  position,
  rotation = [0, 0, 0],
  color = '#3b82f6',
  opacity = 1,
  transparent = false,
}: STLMeshProps) {
  const isBaseplate = modelType === 'baseplate';
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Generate STL URL from parameters
  const stlUrl = useMemo(() => {
    const params = new URLSearchParams({
      modelType,
      parameters: JSON.stringify(parameters),
    });
    return `/api/preview?${params.toString()}`;
  }, [modelType, parameters]);

  // Load STL file
  useEffect(() => {
    setLoading(true);
    setError(null);

    const loader = new STLLoader();
    
    loader.load(
      stlUrl,
      (loadedGeometry) => {
        // OpenSCAD exports with Z-up coordinate system:
        // - X: width (right)
        // - Y: depth (forward)
        // - Z: height (up)
        //
        // Three.js uses Y-up coordinate system:
        // - X: width (right)
        // - Y: height (up)
        // - Z: depth (forward)
        //
        // To convert: rotate -90° around X axis
        // This maps: X→X, Z→Y, Y→-Z
        // Then we need to flip Z (Y becomes -Z, we want Z): rotate 180° around Y
        // But that flips X too. Instead, let's rotate 90° around X, then 180° around Y
        // Or: rotate -90° around X, then scale Z by -1
        
        // Rotate -90° around X: converts Z-up to Y-up
        // X→X, Z→Y, Y→-Z
        loadedGeometry.rotateX(-Math.PI / 2);
        // Scale Z by -1 to flip it: Y→Z (correct)
        // This preserves X and Y, only flips Z
        loadedGeometry.scale(1, 1, -1);
        
        // Don't center - we want to preserve the original origin
        // The baseplate should start at [0, 0] and items should be positioned relative to that
        loadedGeometry.computeVertexNormals();
        // Only center if it's not a baseplate (items can be centered)
        if (!isBaseplate) {
          loadedGeometry.center();
        }
        
        setGeometry(loadedGeometry);
        setLoading(false);
      },
      undefined,
      (err) => {
        console.error('STL loading error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load STL');
        setLoading(false);
      }
    );
  }, [stlUrl, isBaseplate]);

  if (loading) {
    return (
      <mesh position={position} rotation={rotation}>
        <boxGeometry args={[10, 10, 10]} />
        <meshStandardMaterial color="#94a3b8" opacity={0.3} transparent />
      </mesh>
    );
  }

  if (error || !geometry) {
    return (
      <mesh position={position} rotation={rotation}>
        <boxGeometry args={[10, 10, 10]} />
        <meshStandardMaterial color="#ef4444" opacity={0.5} transparent />
      </mesh>
    );
  }

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
    >
      <meshStandardMaterial
        color={color}
        opacity={opacity}
        transparent={transparent}
        metalness={0.1}
        roughness={0.7}
      />
    </mesh>
  );
}

