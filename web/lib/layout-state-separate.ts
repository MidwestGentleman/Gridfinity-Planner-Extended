import { atom } from 'jotai';
import { BaseplateParameters, ModelParameters, ModelType } from './types';
import { DEFAULT_BASEPLATE_PARAMS } from './models';

// Gridfinity constants
export const GRID_UNIT_MM = 42; // Standard Gridfinity unit size
export const GRID_Z_UNIT_MM = 7; // Height unit

// Scene data structure for layout designer (separate from single item mode)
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
    gridSize: [number, number]; // [width, depth] in grid units (calculated from parameters, supports 0.5 units)
    maxPrinterSize: [number, number]; // [width, depth] in mm - max printable area
    drawerSize?: {
      enabled: boolean;
      unit: 'mm' | 'inches';
      width: number;
      depth: number;
    };
  };
  items: GridfinityItem[];
}

// Helper function to calculate grid size from baseplate parameters
// Supports half units (0.5 increments)
function calculateGridSize(params: BaseplateParameters, maxPrinterSize: [number, number]): [number, number] {
  // Calculate grid size from Width/Depth parameters (supports half units)
  // Width/Depth format: [grid_units, mm_offset]
  // Convert to total grid units (including fractional)
  let width = params.Width[0] + params.Width[1] / GRID_UNIT_MM;
  let depth = params.Depth[0] + params.Depth[1] / GRID_UNIT_MM;
  
  // Ensure minimum of 0.5 units
  width = Math.max(0.5, width);
  depth = Math.max(0.5, depth);
  
  // Clamp to max printer size (supports fractional units)
  const maxWidth = maxPrinterSize[0] / GRID_UNIT_MM;
  const maxDepth = maxPrinterSize[1] / GRID_UNIT_MM;
  
  width = Math.min(width, maxWidth);
  depth = Math.min(depth, maxDepth);
  
  return [width, depth];
}

// Initial scene for layout designer (independent from single item mode)
// Default: Bambu Lab P2S (256x256mm) with 5x5 grid
const initialParams = { ...DEFAULT_BASEPLATE_PARAMS };
initialParams.Width = [5, 0]; // 5 grid units width
initialParams.Depth = [5, 0]; // 5 grid units depth
const initialMaxPrinterSize: [number, number] = [256, 256]; // Bambu Lab P2S / X1C / P1S / A1
const initialGridSize = calculateGridSize(initialParams, initialMaxPrinterSize);

const initialScene: GridfinityScene = {
  baseplate: {
    type: 'baseplate',
    parameters: initialParams,
    gridSize: initialGridSize,
    maxPrinterSize: initialMaxPrinterSize,
    drawerSize: {
      enabled: false,
      unit: 'mm',
      width: 0,
      depth: 0,
    },
  },
  items: [],
};

// Core atoms (separate from single item mode)
export const layoutSceneAtom = atom<GridfinityScene>(initialScene);
export const layoutSelectedItemIdAtom = atom<string | null>(null);
export const layoutViewModeAtom = atom<'3d' | 'top' | 'front' | 'side'>('3d');
export const isDraggingAtom = atom<boolean>(false); // Track if any item is being dragged

// Derived atoms
export const layoutSelectedItemAtom = atom((get) => {
  const scene = get(layoutSceneAtom);
  const selectedId = get(layoutSelectedItemIdAtom);
  return scene.items.find((item) => item.id === selectedId) || null;
});

// Action atoms
export const layoutAddItemAtom = atom(
  null,
  (get, set, item: Omit<GridfinityItem, 'id' | 'selected' | 'position'>) => {
    const scene = get(layoutSceneAtom);
    
    // Find the next available position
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
    set(layoutSceneAtom, {
      ...scene,
      items: [...scene.items, newItem],
    });
    set(layoutSelectedItemIdAtom, newItem.id);
  }
);

export const layoutRemoveItemAtom = atom(null, (get, set, itemId: string) => {
  const scene = get(layoutSceneAtom);
  set(layoutSceneAtom, {
    ...scene,
    items: scene.items.filter((item) => item.id !== itemId),
  });
  const selectedId = get(layoutSelectedItemIdAtom);
  if (selectedId === itemId) {
    set(layoutSelectedItemIdAtom, null);
  }
});

export const layoutUpdateItemAtom = atom(
  null,
  (get, set, itemId: string, updates: Partial<GridfinityItem>) => {
    const scene = get(layoutSceneAtom);
    set(layoutSceneAtom, {
      ...scene,
      items: scene.items.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    });
  }
);

export const layoutSelectItemAtom = atom(null, (get, set, itemId: string | null) => {
  const scene = get(layoutSceneAtom);
  // Deselect all items
  set(layoutSceneAtom, {
    ...scene,
    items: scene.items.map((item) => ({ ...item, selected: false })),
  });
  // Select the new item
  if (itemId) {
    set(layoutSceneAtom, {
      ...scene,
      items: scene.items.map((item) =>
        item.id === itemId ? { ...item, selected: true } : item
      ),
    });
  }
  set(layoutSelectedItemIdAtom, itemId);
});

export const layoutUpdateBaseplateAtom = atom(
  null,
  (get, set, updates: Partial<GridfinityScene['baseplate']>) => {
    const scene = get(layoutSceneAtom);
    const newBaseplate = { ...scene.baseplate, ...updates };
    
    // Recalculate grid size if parameters or max printer size changed
    if (updates.parameters || updates.maxPrinterSize) {
      newBaseplate.gridSize = calculateGridSize(
        newBaseplate.parameters,
        newBaseplate.maxPrinterSize
      );
    }
    
    set(layoutSceneAtom, {
      ...scene,
      baseplate: newBaseplate,
    });
  }
);

// Grid utility functions
// Grid positions are cell indices (0, 1, 2, ...)
// World positions place items at grid cell edges (bins sit inside cells)
export function gridToWorld(gridX: number, gridY: number): [number, number, number] {
  // Position at grid cell edge: gridX * GRID_UNIT_MM
  // Bins sit inside the grid cell, starting at the edge
  const worldX = gridX * GRID_UNIT_MM;
  const worldY = 0; // Will be adjusted for baseplate height
  const worldZ = gridY * GRID_UNIT_MM; // Note: Z is depth in Three.js
  return [worldX, worldY, worldZ];
}

export function worldToGrid(worldX: number, worldZ: number): [number, number] {
  // Convert world position to grid cell index
  // Items snap to grid cell edges
  const gridX = Math.floor(worldX / GRID_UNIT_MM);
  const gridY = Math.floor(worldZ / GRID_UNIT_MM);
  return [gridX, gridY];
}

