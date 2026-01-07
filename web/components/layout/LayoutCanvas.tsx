'use client';

import { Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useAtomValue, useSetAtom } from 'jotai';
import { layoutSceneAtom, layoutViewModeAtom, GRID_UNIT_MM, isDraggingAtom, layoutSelectItemAtom, layoutShowBaseAtom } from '@/lib/layout-state-separate';
import GridfinityGrid from './GridfinityGrid';
import BaseplateSTLMesh from './BaseplateSTLMesh';
import ItemMeshEnhanced from './ItemMeshEnhanced';
import DrawerPlane from './DrawerPlane';
import CameraOverlay from './CameraOverlay';

export default function LayoutCanvas() {
  const scene = useAtomValue(layoutSceneAtom);
  const viewMode = useAtomValue(layoutViewModeAtom);
  const isDragging = useAtomValue(isDraggingAtom);
  const setSelected = useSetAtom(layoutSelectItemAtom);
  const showBase = useAtomValue(layoutShowBaseAtom);
  const controlsRef = useRef<any>(null);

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

  const centerTarget: [number, number, number] = [
    (scene.baseplate.gridSize[0] * GRID_UNIT_MM) / 2,
    0,
    (scene.baseplate.gridSize[1] * GRID_UNIT_MM) / 2,
  ];

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <CameraOverlay />
      <Canvas
        camera={{
          position: cameraPosition as [number, number, number],
          fov: 50,
        }}
        gl={{ antialias: true }}
        onPointerMissed={() => setSelected(null)}
      >
        <Suspense fallback={null}>
          <CameraViewSync
            viewMode={viewMode}
            gridSize={scene.baseplate.gridSize}
            controlsRef={controlsRef}
          />
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, 5, -5]} intensity={0.5} />
          <Environment preset="city" />

          {/* Base/drawer plane toggle */}
          {showBase && <DrawerPlane />}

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
            ref={controlsRef}
            enabled={!isDragging}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={50}
            maxDistance={1000}
            target={centerTarget}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

function CameraViewSync({
  viewMode,
  gridSize,
  controlsRef,
}: {
  viewMode: '3d' | 'top' | 'front' | 'side';
  gridSize: [number, number];
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();
  const isDragging = useAtomValue(isDraggingAtom);
  const prevViewModeRef = useRef(viewMode);
  const isInitialMount = useRef(true);

  const getCameraPosition = () => {
    const centerX = (gridSize[0] * GRID_UNIT_MM) / 2;
    const centerZ = (gridSize[1] * GRID_UNIT_MM) / 2;
    const maxDim = Math.max(gridSize[0], gridSize[1]) * GRID_UNIT_MM;
    const fitDistance = maxDim * 1.2; // zoomed out to fit grid comfortably

    switch (viewMode) {
      case 'top':
        return [centerX, fitDistance, centerZ] as [number, number, number];
      case 'front':
        return [centerX, fitDistance * 0.35, fitDistance] as [number, number, number];
      case 'side':
        return [fitDistance, fitDistance * 0.35, centerZ] as [number, number, number];
      case '3d':
      default:
        return [fitDistance * 0.8, fitDistance * 0.7, fitDistance * 0.8] as [number, number, number];
    }
  };

  const centerTarget: [number, number, number] = [
    (gridSize[0] * GRID_UNIT_MM) / 2,
    0,
    (gridSize[1] * GRID_UNIT_MM) / 2,
  ];

  // Only update camera when viewMode explicitly changes (not during object movement)
  useEffect(() => {
    // Don't update camera if user is dragging an object
    if (isDragging) {
      return;
    }

    // Only update camera if viewMode changed (not on every render)
    const viewModeChanged = prevViewModeRef.current !== viewMode;
    
    // On initial mount, always set camera position
    if (isInitialMount.current || viewModeChanged) {
      const [cx, cy, cz] = getCameraPosition();
      camera.position.set(cx, cy, cz);
      camera.lookAt(centerTarget[0], centerTarget[1], centerTarget[2]);
      camera.updateProjectionMatrix();
      if (controlsRef.current) {
        controlsRef.current.target.set(centerTarget[0], centerTarget[1], centerTarget[2]);
        controlsRef.current.update();
      }
      
      prevViewModeRef.current = viewMode;
      isInitialMount.current = false;
    }
  }, [viewMode, isDragging, camera, controlsRef, gridSize[0], gridSize[1], centerTarget]);

  // Update center target when grid size changes (but don't reset camera position)
  useEffect(() => {
    if (controlsRef.current && !isDragging) {
      controlsRef.current.target.set(centerTarget[0], centerTarget[1], centerTarget[2]);
      controlsRef.current.update();
    }
  }, [gridSize[0], gridSize[1], controlsRef, centerTarget, isDragging]);

  return null;
}

