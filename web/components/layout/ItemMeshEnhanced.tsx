'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useThree } from '@react-three/fiber';
import STLMesh from './STLMesh';
import * as THREE from 'three';
import { GridfinityItem, gridToWorld, layoutSelectedItemIdAtom, layoutSelectItemAtom, layoutSceneAtom, layoutUpdateItemAtom, isDraggingAtom } from '@/lib/layout-state-separate';
import { getItemColor, getItemGeometryData } from '@/lib/geometry-helpers';
import { screenToWorldPosition, snapToGrid, isValidGridPosition, getOccupiedPositions } from '@/lib/drag-helpers';

interface ItemMeshProps {
  item: GridfinityItem;
}

export default function ItemMeshEnhanced({ item }: ItemMeshProps) {
  const selectedItemId = useAtomValue(layoutSelectedItemIdAtom);
  const setSelectedItemId = useSetAtom(layoutSelectItemAtom);
  const scene = useAtomValue(layoutSceneAtom);
  const updateItem = useSetAtom(layoutUpdateItemAtom);
  const setIsDraggingGlobal = useSetAtom(isDraggingAtom);
  const { camera, raycaster } = useThree();
  const [hovered, setHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState<[number, number] | null>(null);
  const dragStartRef = useRef<{ gridPos: [number, number]; worldPos: THREE.Vector3 } | null>(null);

  const selected = selectedItemId === item.id;

  // Calculate position in world coordinates (at grid cell edge)
  const position = gridToWorld(item.position[0], item.position[1]);
  
  // Calculate rotation in radians
  const rotationY = (item.rotation * Math.PI) / 180;

  // Use drag position if dragging, otherwise use grid position
  const currentGridPos = dragPosition || item.position;
  const currentWorldPos = gridToWorld(currentGridPos[0], currentGridPos[1]);
  
  // Get item dimensions to calculate offset (STL models are centered)
  const geometryData = getItemGeometryData(item.type, item.parameters);
  const itemWidth = geometryData.width;
  const itemDepth = geometryData.depth;
  
  // STL models are centered, so we need to offset by half width/depth
  // to position the bottom-left corner at the grid edge
  const offsetX = itemWidth / 2;
  const offsetZ = itemDepth / 2;
  
  // Baseplate height is ~4.65mm (from constants: 0.7 + 1.8 + 2.15)
  // Bin feet (cup base) are 5mm tall and nest into the baseplate
  // Position bins 11mm above the baseplate surface
  const baseplateHeight = 4.65; // mm (gf_baseplate_lower_taper_height + riser + upper_taper)
  const binYPosition = baseplateHeight + 11; // 11mm above baseplate
  const adjustedPosition: [number, number, number] = [
    currentWorldPos[0] + offsetX, // Offset to align bottom-left corner with grid edge
    binYPosition, // Bin positioned slightly above baseplate surface
    currentWorldPos[2] + offsetZ, // Offset to align bottom-left corner with grid edge
  ];

  // Handle drag start
  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    // Only allow dragging if item is selected
    if (selected) {
      setIsDragging(true);
      setIsDraggingGlobal(true); // Disable OrbitControls
      // Use adjusted position (with offset) for drag start
      const worldPos = new THREE.Vector3(adjustedPosition[0], adjustedPosition[1], adjustedPosition[2]);
      dragStartRef.current = {
        gridPos: item.position,
        worldPos,
      };
      document.body.style.cursor = 'grabbing';
    } else {
      // Select item on click
      setSelectedItemId(item.id);
    }
  };

  // Add global event listeners for drag
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (dragStartRef.current && selected) {
        const canvas = document.querySelector('canvas');
        const worldPos = screenToWorldPosition(
          { clientX: e.clientX, clientY: e.clientY },
          camera,
          raycaster,
          binYPosition, // Use bin Y position for raycasting plane
          canvas || undefined
        );

        if (worldPos) {
          // Account for STL centering offset when converting world position to grid
          // World position is at the center of the item, but we want the grid position
          // Subtract the offset to get the bottom-left corner position
          const cornerWorldPos = new THREE.Vector3(
            worldPos.x - offsetX,
            worldPos.y,
            worldPos.z - offsetZ
          );
          const snappedGrid = snapToGrid(cornerWorldPos);
          const occupied = getOccupiedPositions(scene.items, item.id);
          const isValid = isValidGridPosition(snappedGrid, scene.baseplate.gridSize, occupied, item.id);
          
          setDragPosition(snappedGrid);
        }
      }
    };

    const handleMouseUp = () => {
      if (dragPosition) {
        const occupied = getOccupiedPositions(scene.items, item.id);
        const isValid = isValidGridPosition(dragPosition, scene.baseplate.gridSize, occupied, item.id);
        
        if (isValid) {
          // Update item position
          updateItem(item.id, { position: dragPosition });
        }
      }
      setDragPosition(null);
      setIsDragging(false);
      setIsDraggingGlobal(false); // Re-enable OrbitControls
      dragStartRef.current = null;
      document.body.style.cursor = 'default';
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      setIsDraggingGlobal(false); // Ensure OrbitControls are re-enabled
      document.body.style.cursor = 'default';
    };
  }, [isDragging, selected, scene.items, scene.baseplate.gridSize, item.id, camera, raycaster, dragPosition, updateItem, setIsDraggingGlobal]);

  const color = getItemColor(item.type, selected, hovered);

  // Check if current drag position is valid
  const isValidDragPosition = useMemo(() => {
    if (!dragPosition) return true;
    const occupied = getOccupiedPositions(scene.items, item.id);
    return isValidGridPosition(dragPosition, scene.baseplate.gridSize, occupied, item.id);
  }, [dragPosition, scene.items, scene.baseplate.gridSize, item.id]);

  return (
    <group
      position={adjustedPosition}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!isDragging) {
          setHovered(true);
          document.body.style.cursor = selected ? 'grab' : 'pointer';
        }
      }}
      onPointerOut={() => {
        if (!isDragging) {
          setHovered(false);
          document.body.style.cursor = 'default';
        }
      }}
      onPointerDown={handlePointerDown}
      onClick={(e) => {
        e.stopPropagation();
        if (!isDragging) {
          setSelectedItemId(item.id);
        }
      }}
    >
      {/* Main item body - use real STL model for accurate preview */}
      <STLMesh
        modelType={item.type}
        parameters={item.parameters}
        position={[0, 0, 0]}
        rotation={[0, rotationY, 0]}
        color={isDragging && !isValidDragPosition ? '#ef4444' : color}
        opacity={isDragging ? 0.6 : selected ? 1 : 0.8}
        transparent={isDragging || !selected}
      />
    </group>
  );
}

