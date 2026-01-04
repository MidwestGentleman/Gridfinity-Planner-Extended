import { atom } from 'jotai';
import { BaseplateParameters, ModelParameters, ModelType } from './types';
import { DEFAULT_BASEPLATE_PARAMS } from './models';

// Gridfinity constants
export const GRID_UNIT_MM = 42; // Standard Gridfinity unit size
export const GRID_Z_UNIT_MM = 7; // Height unit

// Helper function to calculate grid size from baseplate parameters
function calculateGridSize(params: BaseplateParameters): [number, number] {
  // If drawer sizing is enabled, calculate from drawer size
  if (params.drawer_sizing_enabled) {
    // This will be calculated dynamically in the component
    // For initial state, use the Width/Depth parameters
    const width = Math.max(1, Math.ceil(params.Width[0] + params.Width[1] / GRID_UNIT_MM));
    const depth = Math.max(1, Math.ceil(params.Depth[0] + params.Depth[1] / GRID_UNIT_MM));
    return [width, depth];
  }
  
  // Use Width and Depth parameters
  const width = Math.max(1, Math.ceil(params.Width[0] + params.Width[1] / GRID_UNIT_MM));
  const depth = Math.max(1, Math.ceil(params.Depth[0] + params.Depth[1] / GRID_UNIT_MM));
  return [width, depth];
}

// Scene data structure
export interface GridfinityItem {
  id: string;
  type: ModelType;
  parameters: ModelParameters;
  position: [number, number]; // [x, y] in grid units (0-indexed)
  rotation: 0 | 90 | 180 | 270; // Rotation in degrees
  selected: boolean;
}

export interface GridfinityScene {
  baseplate: {
    type: 'baseplate';
    parameters: BaseplateParameters;
    gridSize: [number, number]; // [width, depth] in grid units (calculated from parameters)
  };
  items: GridfinityItem[];
}

// Initial scene
const initialParams = { ...DEFAULT_BASEPLATE_PARAMS };
const initialGridSize = calculateGridSize(initialParams);

const initialScene: GridfinityScene = {
  baseplate: {
    type: 'baseplate',
    parameters: initialParams,
    gridSize: initialGridSize,
  },
  items: [],
};

// Core atoms
export const sceneAtom = atom<GridfinityScene>(initialScene);
export const selectedItemIdAtom = atom<string | null>(null);
export const viewModeAtom = atom<'3d' | 'top' | 'front' | 'side'>('3d');

// Derived atoms
export const selectedItemAtom = atom((get) => {
  const scene = get(sceneAtom);
  const selectedId = get(selectedItemIdAtom);
  return scene.items.find((item) => item.id === selectedId) || null;
});

// Action atoms
export const addItemAtom = atom(
  null,
  (get, set, item: Omit<GridfinityItem, 'id' | 'selected' | 'position'>) => {
    const scene = get(sceneAtom);
    
    // Find the next available position (simple algorithm: place at first empty spot)
    const [gridWidth, gridDepth] = scene.baseplate.gridSize;
    let position: [number, number] = [0, 0];
    let found = false;
    
    // Get all occupied positions
    const occupied = new Set(
      scene.items.map((i) => `${i.position[0]},${i.position[1]}`)
    );
    
    // Find first empty position
    for (let x = 0; x < gridWidth && !found; x++) {
      for (let z = 0; z < gridDepth && !found; z++) {
        const key = `${x},${z}`;
        if (!occupied.has(key)) {
          position = [x, z];
          found = true;
        }
      }
    }
    
    const newItem: GridfinityItem = {
      ...item,
      position,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      selected: false,
    };
    set(sceneAtom, {
      ...scene,
      items: [...scene.items, newItem],
    });
    set(selectedItemIdAtom, newItem.id);
  }
);

export const removeItemAtom = atom(null, (get, set, itemId: string) => {
  const scene = get(sceneAtom);
  set(sceneAtom, {
    ...scene,
    items: scene.items.filter((item) => item.id !== itemId),
  });
  const selectedId = get(selectedItemIdAtom);
  if (selectedId === itemId) {
    set(selectedItemIdAtom, null);
  }
});

export const updateItemAtom = atom(
  null,
  (get, set, itemId: string, updates: Partial<GridfinityItem>) => {
    const scene = get(sceneAtom);
    set(sceneAtom, {
      ...scene,
      items: scene.items.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    });
  }
);

export const selectItemAtom = atom(null, (get, set, itemId: string | null) => {
  const scene = get(sceneAtom);
  // Deselect all items
  set(sceneAtom, {
    ...scene,
    items: scene.items.map((item) => ({ ...item, selected: false })),
  });
  // Select the new item
  if (itemId) {
    set(sceneAtom, {
      ...scene,
      items: scene.items.map((item) =>
        item.id === itemId ? { ...item, selected: true } : item
      ),
    });
  }
  set(selectedItemIdAtom, itemId);
});

export const updateBaseplateAtom = atom(
  null,
  (get, set, updates: Partial<GridfinityScene['baseplate']>) => {
    const scene = get(sceneAtom);
    set(sceneAtom, {
      ...scene,
      baseplate: { ...scene.baseplate, ...updates },
    });
  }
);

// Helper function to generate unique IDs
function generateId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Grid utility functions
export function gridToWorld(gridX: number, gridY: number): [number, number, number] {
  const worldX = gridX * GRID_UNIT_MM;
  const worldY = 0; // Baseplate is at y=0
  const worldZ = gridY * GRID_UNIT_MM; // Note: Z is depth in Three.js
  return [worldX, worldY, worldZ];
}

export function worldToGrid(worldX: number, worldZ: number): [number, number] {
  const gridX = Math.round(worldX / GRID_UNIT_MM);
  const gridY = Math.round(worldZ / GRID_UNIT_MM);
  return [gridX, gridY];
}

