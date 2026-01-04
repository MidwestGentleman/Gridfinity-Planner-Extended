'use client';

import { useState, useMemo } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { GridfinityItem, gridToWorld, layoutSelectedItemIdAtom, layoutSelectItemAtom } from '@/lib/layout-state-separate';
import { createItemGeometry, getItemColor, calcDimensionHeight } from '@/lib/geometry-helpers';

interface ItemMeshProps {
  item: GridfinityItem;
}

export default function ItemMesh({ item }: ItemMeshProps) {
  const selectedItemId = useAtomValue(layoutSelectedItemIdAtom);
  const setSelectedItemId = useSetAtom(layoutSelectItemAtom);
  const [hovered, setHovered] = useState(false);

  const selected = selectedItemId === item.id;

  // Create geometry based on item type and parameters
  const geometry = useMemo(
    () => createItemGeometry(item.type, item.parameters),
    [item.type, item.parameters]
  );

  // Calculate position in world coordinates
  const position = gridToWorld(item.position[0], item.position[1]);
  
  // Calculate rotation in radians
  const rotationY = (item.rotation * Math.PI) / 180;

  // Get item dimensions for height calculation
  const itemHeight = useMemo(() => {
    if ('height' in item.parameters) {
      return calcDimensionHeight(item.parameters.height as [number, number]);
    }
    return 21; // Default 3 grid units (21mm)
  }, [item.parameters]);
  const adjustedPosition: [number, number, number] = [
    position[0],
    itemHeight / 2 + 5, // Position at half height + baseplate height (5mm)
    position[2],
  ];

  const color = getItemColor(item.type, selected, hovered);

  return (
    <mesh
      geometry={geometry}
      position={adjustedPosition}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedItemId(item.id);
      }}
    >
      <meshStandardMaterial
        color={color}
        opacity={selected ? 1 : 0.8}
        transparent={!selected}
        metalness={0.1}
        roughness={0.7}
      />
      
      {/* Selection outline using Edges from drei */}
      {selected && (
        <Edges geometry={geometry} scale={1.01}>
          <lineBasicMaterial color="#3b82f6" linewidth={2} />
        </Edges>
      )}
    </mesh>
  );
}

