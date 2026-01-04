import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { GRID_UNIT_MM, GRID_Z_UNIT_MM } from './layout-state-separate';
import { BasicCupParameters, TrayParameters, ItemHolderParameters, ModelParameters, ModelType } from './types';

// Helper to calculate dimension from [grid_units, mm_offset] format
export function calcDimension(dim: [number, number]): number {
  return dim[0] * GRID_UNIT_MM + dim[1];
}

export function calcDimensionHeight(dim: [number, number]): number {
  return dim[0] * GRID_Z_UNIT_MM + dim[1];
}

// Gridfinity corner radius (standard)
const CORNER_RADIUS = 3.75; // mm

// Create geometry data for different item types
export interface ItemGeometryData {
  width: number;
  depth: number;
  height: number;
  cornerRadius: number;
  hasWallPattern?: boolean;
  wallPatternStyle?: string;
  hasWallCutout?: boolean;
  wallCutoutType?: 'vertical' | 'horizontal';
}

export function getItemGeometryData(type: ModelType, parameters: ModelParameters): ItemGeometryData {
  switch (type) {
    case 'basic_cup':
      return getBasicCupGeometryData(parameters as BasicCupParameters);
    case 'tray':
      return getTrayGeometryData(parameters as TrayParameters);
    case 'item_holder':
      return getItemHolderGeometryData(parameters as ItemHolderParameters);
    case 'drawers':
      return getDrawersGeometryData(parameters);
    case 'silverware':
      return getSilverwareGeometryData(parameters);
    default:
      return {
        width: GRID_UNIT_MM,
        depth: GRID_UNIT_MM,
        height: GRID_Z_UNIT_MM * 3,
        cornerRadius: CORNER_RADIUS,
      };
  }
}

function getBasicCupGeometryData(params: BasicCupParameters): ItemGeometryData {
  const width = calcDimension(params.width);
  const depth = calcDimension(params.depth);
  const height = calcDimensionHeight(params.height);

  return {
    width,
    depth,
    height,
    cornerRadius: CORNER_RADIUS,
    hasWallPattern: params.wallpattern_enabled,
    wallPatternStyle: params.wallpattern_style,
    hasWallCutout: params.wallcutout_vertical !== 'disabled' || params.wallcutout_horizontal !== 'disabled',
    wallCutoutType: params.wallcutout_vertical !== 'disabled' ? 'vertical' : 'horizontal',
  };
}

function getTrayGeometryData(params: TrayParameters): ItemGeometryData {
  const width = calcDimension(params.width);
  const depth = calcDimension(params.depth);
  const height = calcDimensionHeight(params.height);

  return {
    width,
    depth,
    height,
    cornerRadius: params.tray_corner_radius || CORNER_RADIUS,
  };
}

function getItemHolderGeometryData(params: ItemHolderParameters): ItemGeometryData {
  const width = calcDimension(params.width);
  const depth = calcDimension(params.depth);
  const height = calcDimensionHeight(params.height);

  return {
    width,
    depth,
    height,
    cornerRadius: CORNER_RADIUS,
  };
}

function getDrawersGeometryData(params: ModelParameters): ItemGeometryData {
  return {
    width: GRID_UNIT_MM * 4,
    depth: GRID_UNIT_MM * 3,
    height: GRID_Z_UNIT_MM * 4,
    cornerRadius: CORNER_RADIUS,
  };
}

function getSilverwareGeometryData(params: ModelParameters): ItemGeometryData {
  return {
    width: GRID_UNIT_MM * 3,
    depth: GRID_UNIT_MM * 2,
    height: GRID_Z_UNIT_MM * 2,
    cornerRadius: CORNER_RADIUS,
  };
}

// Legacy function for backward compatibility (returns BufferGeometry)
export function createItemGeometry(type: ModelType, parameters: ModelParameters): THREE.BufferGeometry {
  const data = getItemGeometryData(type, parameters);
  // Use RoundedBoxGeometry equivalent - for now return regular box
  // The actual rendering will use RoundedBox component
  return new THREE.BoxGeometry(data.width, data.height, data.depth);
}

function createTrayGeometry(params: TrayParameters): THREE.BufferGeometry {
  const width = calcDimension(params.width);
  const depth = calcDimension(params.depth);
  const height = calcDimensionHeight(params.height);

  // Tray is similar to cup but typically shallower
  return new THREE.BoxGeometry(width, height, depth);
}

function createItemHolderGeometry(params: ItemHolderParameters): THREE.BufferGeometry {
  const width = calcDimension(params.width);
  const depth = calcDimension(params.depth);
  const height = calcDimensionHeight(params.height);

  // Item holder is a box with holes (we'll show it as a box for now)
  return new THREE.BoxGeometry(width, height, depth);
}

function createDrawersGeometry(params: ModelParameters): THREE.BufferGeometry {
  // Drawers are more complex - for now, show as a box
  // In full implementation, we'd show drawer structure
  return new THREE.BoxGeometry(GRID_UNIT_MM * 4, GRID_Z_UNIT_MM * 4, GRID_UNIT_MM * 3);
}

function createSilverwareGeometry(params: ModelParameters): THREE.BufferGeometry {
  // Silverware organizer - simplified as a box
  // Width and depth are calculated from utensils
  return new THREE.BoxGeometry(GRID_UNIT_MM * 3, GRID_Z_UNIT_MM * 2, GRID_UNIT_MM * 2);
}

// Get item color based on type
export function getItemColor(type: ModelType, selected: boolean, hovered: boolean): string {
  if (selected) return '#3b82f6'; // Blue when selected
  if (hovered) return '#60a5fa'; // Light blue when hovered
  
  // Different colors for different types
  switch (type) {
    case 'basic_cup':
      return '#94a3b8'; // Slate
    case 'tray':
      return '#a78bfa'; // Purple
    case 'item_holder':
      return '#f472b6'; // Pink
    case 'drawers':
      return '#fb923c'; // Orange
    case 'silverware':
      return '#34d399'; // Green
    default:
      return '#94a3b8';
  }
}

