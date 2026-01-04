'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import { useAtomValue } from 'jotai';
import { layoutSceneAtom, layoutViewModeAtom, GRID_UNIT_MM, isDraggingAtom } from '@/lib/layout-state-separate';
import GridfinityGrid from './GridfinityGrid';
import BaseplateSTLMesh from './BaseplateSTLMesh';
import ItemMeshEnhanced from './ItemMeshEnhanced';
import DrawerPlane from './DrawerPlane';

export default function LayoutCanvas() {
  const scene = useAtomValue(layoutSceneAtom);
  const viewMode = useAtomValue(layoutViewModeAtom);
  const isDragging = useAtomValue(isDraggingAtom);

  // Camera positions for different view modes
  const getCameraPosition = () => {
    const [width, depth] = scene.baseplate.gridSize;
    const centerX = (width * 42) / 2;
    const centerZ = (depth * 42) / 2;
    const maxDim = Math.max(width, depth) * 42;

    switch (viewMode) {
      case 'top':
        return [centerX, maxDim * 1.5, centerZ];
      case 'front':
        return [centerX, maxDim * 0.5, maxDim * 1.5];
      case 'side':
        return [maxDim * 1.5, maxDim * 0.5, centerZ];
      case '3d':
      default:
        return [maxDim * 0.8, maxDim * 0.8, maxDim * 0.8];
    }
  };

  const cameraPosition = getCameraPosition();

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Canvas
        camera={{
          position: cameraPosition as [number, number, number],
          fov: 50,
        }}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, 5, -5]} intensity={0.5} />
          <Environment preset="city" />

          {/* Drawer Plane - visual comparison (below grid) */}
          <DrawerPlane />

          {/* Grid */}
          <GridfinityGrid size={scene.baseplate.gridSize} />

          {/* Baseplate - using real STL model */}
          <BaseplateSTLMesh />

          {/* Items */}
          {scene.items.map((item) => (
            <ItemMeshEnhanced key={item.id} item={item} />
          ))}

          {/* Controls - disabled during drag */}
          <OrbitControls
            enabled={!isDragging}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={50}
            maxDistance={1000}
            target={[
              (scene.baseplate.gridSize[0] * GRID_UNIT_MM) / 2,
              0,
              (scene.baseplate.gridSize[1] * GRID_UNIT_MM) / 2,
            ]}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

