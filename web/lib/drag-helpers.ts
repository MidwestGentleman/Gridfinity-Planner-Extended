import { GRID_UNIT_MM } from './layout-state-separate';
import { worldToGrid, gridToWorld } from './layout-state-separate';
import * as THREE from 'three';

/**
 * Convert screen coordinates to 3D world position on the baseplate plane
 */
export function screenToWorldPosition(
  event: { clientX: number; clientY: number },
  camera: THREE.Camera,
  raycaster: THREE.Raycaster,
  baseplateY: number = 0,
  canvasElement?: HTMLElement
): THREE.Vector3 | null {
  // Get canvas element if not provided
  const canvas = canvasElement || document.querySelector('canvas');
  if (!canvas) return null;

  const rect = canvas.getBoundingClientRect();
  const mouse = new THREE.Vector2();
  
  // Convert to normalized device coordinates (-1 to +1)
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  // Raycast to find intersection with baseplate plane
  raycaster.setFromCamera(mouse, camera);
  
  // Create a plane at the baseplate height
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -baseplateY);
  const intersectionPoint = new THREE.Vector3();
  
  if (raycaster.ray.intersectPlane(plane, intersectionPoint)) {
    return intersectionPoint;
  }
  
  return null;
}

/**
 * Snap a world position to the nearest grid cell center
 */
export function snapToGrid(worldPos: THREE.Vector3): [number, number] {
  // Convert world position to grid cell index
  // Items are centered in cells, so we floor to get the cell index
  const gridX = Math.floor(worldPos.x / GRID_UNIT_MM);
  const gridY = Math.floor(worldPos.z / GRID_UNIT_MM);
  return [gridX, gridY];
}

/**
 * Check if a grid position is valid (within bounds and not occupied)
 */
export function isValidGridPosition(
  gridPos: [number, number],
  gridSize: [number, number],
  occupiedPositions: Set<string>,
  excludeItemId?: string
): boolean {
  const [x, z] = gridPos;
  
  // Check bounds
  if (x < 0 || x >= gridSize[0] || z < 0 || z >= gridSize[1]) {
    return false;
  }
  
  // Check if position is occupied (excluding the item being moved)
  const key = `${x},${z}`;
  if (occupiedPositions.has(key)) {
    return false;
  }
  
  return true;
}

/**
 * Get all occupied grid positions from items
 */
export function getOccupiedPositions(
  items: Array<{ id: string; position: [number, number] }>,
  excludeId?: string
): Set<string> {
  const occupied = new Set<string>();
  items.forEach((item) => {
    if (item.id !== excludeId) {
      const key = `${item.position[0]},${item.position[1]}`;
      occupied.add(key);
    }
  });
  return occupied;
}

