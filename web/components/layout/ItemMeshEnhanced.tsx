'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useThree } from '@react-three/fiber';
import { TransformControls } from '@react-three/drei';
import STLMesh from './STLMesh';
import * as THREE from 'three';
import {
  GridfinityItem,
  GRID_UNIT_MM,
  gridToWorld,
  layoutSelectedItemIdAtom,
  layoutSelectItemAtom,
  layoutSceneAtom,
  layoutUpdateItemAtom,
  isDraggingAtom,
} from '@/lib/layout-state-separate';
import { getItemColor, getItemGeometryData } from '@/lib/geometry-helpers';
import { isValidGridPosition, getOccupiedPositions } from '@/lib/drag-helpers';

interface ItemMeshProps {
  item: GridfinityItem;
}

export default function ItemMeshEnhanced({ item }: ItemMeshProps) {
  const selectedItemId = useAtomValue(layoutSelectedItemIdAtom);
  const setSelectedItemId = useSetAtom(layoutSelectItemAtom);
  const scene = useAtomValue(layoutSceneAtom);
  const updateItem = useSetAtom(layoutUpdateItemAtom);
  const setIsDraggingGlobal = useSetAtom(isDraggingAtom);
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const translateRef = useRef<any>(null);
  const rotateRef = useRef<any>(null);
  const selected = selectedItemId === item.id;
  const { scene: threeScene } = useThree();

  const geometryData = getItemGeometryData(item.type, item.parameters);
  const itemWidth = geometryData.width;
  const itemDepth = geometryData.depth;
  const offsetX = itemWidth / 2;
  const offsetZ = itemDepth / 2;
  const baseplateHeight = 4.65;
  const binYPosition = baseplateHeight + 11;

  const gridWorld = gridToWorld(item.position[0], item.position[1]);
  const targetPosition: [number, number, number] = [
    gridWorld[0] + offsetX,
    binYPosition,
    gridWorld[2] + offsetZ,
  ];

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.set(...targetPosition);
      meshRef.current.rotation.set(0, (item.rotation * Math.PI) / 180, 0);
    }
  }, [item.position[0], item.position[1], item.rotation, targetPosition[0], targetPosition[1], targetPosition[2]]);

  const color = getItemColor(item.type, selected, hovered);
  const occupied = useMemo(() => getOccupiedPositions(scene.items, item.id), [scene.items, item.id]);

  const snapMeshToGrid = () => {
    if (!meshRef.current) return;
    const currentRot = meshRef.current.rotation.y;
    const rot90 = Math.round((currentRot * 180) / Math.PI / 90) % 4;
    const rotated = rot90 % 2 !== 0;
    const effOffsetX = rotated ? itemDepth / 2 : offsetX;
    const effOffsetZ = rotated ? itemWidth / 2 : offsetZ;
    const step = GRID_UNIT_MM / 2; // half-grid step
    const snapX =
      Math.floor((meshRef.current.position.x - effOffsetX) / step) * step;
    const snapZ =
      Math.floor((meshRef.current.position.z - effOffsetZ) / step) * step;
    meshRef.current.position.set(
      snapX + effOffsetX,
      binYPosition,
      snapZ + effOffsetZ
    );
    // return grid units
    return { snapXUnits: snapX / GRID_UNIT_MM, snapZUnits: snapZ / GRID_UNIT_MM };
  };

  const commitPosition = () => {
    const res = snapMeshToGrid();
    if (!res) return;
    const { snapXUnits, snapZUnits } = res;
    const valid = isValidGridPosition([snapXUnits, snapZUnits], scene.baseplate.gridSize, occupied, item.id);
    if (valid) {
      updateItem(item.id, { position: [snapXUnits, snapZUnits] });
    } else if (meshRef.current) {
      meshRef.current.position.set(...targetPosition);
    }
  };

  const commitRotation = () => {
    if (!meshRef.current) return;
    const deg = Math.round((meshRef.current.rotation.y * 180) / Math.PI / 90) * 90;
    const normalized = ((deg % 360) + 360) % 360;
    meshRef.current.rotation.set(0, (normalized * Math.PI) / 180, 0);
    updateItem(item.id, { rotation: normalized as 0 | 90 | 180 | 270 });
  };

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = selected ? 'grab' : 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        setSelectedItemId(item.id);
      }}
    >
      <mesh
        ref={meshRef}
        position={targetPosition}
        rotation={[0, (item.rotation * Math.PI) / 180, 0]}
      >
        <STLMesh
          modelType={item.type}
          parameters={item.parameters}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          color={color}
          opacity={selected ? 1 : 0.85}
          transparent={!selected}
        />
      </mesh>

      {selected && meshRef.current && (
        <>
          <TransformControls
            ref={translateRef}
            object={meshRef.current}
            showX
            showY={false}
            showZ
            mode="translate"
            size={1}
            onMouseDown={() => {
              setIsDraggingGlobal(true);
            }}
            onMouseUp={() => {
              setIsDraggingGlobal(false);
              commitPosition();
            }}
            onObjectChange={() => {
              snapMeshToGrid();
            }}
          />

          <TransformControls
            ref={rotateRef}
            object={meshRef.current}
            showX={false}
            showY
            showZ={false}
            mode="rotate"
            rotationSnap={Math.PI / 2}
            size={1}
            onMouseDown={() => {
              setIsDraggingGlobal(true);
            }}
            onMouseUp={() => {
              setIsDraggingGlobal(false);
              commitRotation();
            }}
          />
        </>
      )}
    </group>
  );
}

