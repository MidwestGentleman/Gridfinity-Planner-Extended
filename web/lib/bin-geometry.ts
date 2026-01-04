import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GRID_UNIT_MM, GRID_Z_UNIT_MM } from './layout-state-separate';
import { BasicCupParameters } from './types';

// Gridfinity constants from gridfinity_constants.scad
export const GF_CUP_CORNER_RADIUS = 3.75; // mm
export const GF_CUP_FLOOR_THICKNESS = 0.7; // mm
export const GF_LIP_HEIGHT = 3.8; // mm (approximately 4.4 - 0.6)
export const GF_BASE_HEIGHT = 5; // mm (baseplate height)

// Helper to calculate dimension from [grid_units, mm_offset] format
export function calcDimension(dim: [number, number]): number {
  return dim[0] * GRID_UNIT_MM + dim[1];
}

export function calcDimensionHeight(dim: [number, number]): number {
  return dim[0] * GRID_Z_UNIT_MM + dim[1];
}

// Calculate wall thickness based on height
export function getWallThickness(height: number, customThickness: number = 0): number {
  if (customThickness > 0) return customThickness;
  if (height < 8) return 0.95;
  if (height < 16) return 1.2;
  return 1.6;
}

/**
 * Create a more accurate Gridfinity bin geometry
 * Includes: main body, lip/rim, floor, and proper proportions
 */
export function createGridfinityBinGeometry(
  width: number,
  depth: number,
  height: number,
  params?: Partial<BasicCupParameters>
): {
  mainBody: THREE.BufferGeometry;
  lip: THREE.BufferGeometry | null;
  floor: THREE.BufferGeometry;
} {
  const cornerRadius = GF_CUP_CORNER_RADIUS;
  const floorThickness = params?.floor_thickness || GF_CUP_FLOOR_THICKNESS;
  const wallThickness = getWallThickness(height, params?.wall_thickness || 0);
  const headroom = params?.headroom || 0.8;
  const lipStyle = params?.lip_style || 'normal';
  // Check if lip should be shown (all styles except 'none' show a lip)
  const hasLip = true; // Most Gridfinity bins have a lip by default

  // Main body dimensions (outer)
  const outerWidth = width;
  const outerDepth = depth;
  const bodyHeight = height - (hasLip ? GF_LIP_HEIGHT : 0);

  // Inner dimensions (accounting for wall thickness)
  const innerWidth = outerWidth - wallThickness * 2;
  const innerDepth = outerDepth - wallThickness * 2;
  const innerHeight = bodyHeight - floorThickness;

  // Create main body (hollow box)
  const mainBody = new THREE.BoxGeometry(outerWidth, bodyHeight, outerDepth);

  // Create floor
  const floor = new THREE.BoxGeometry(innerWidth, floorThickness, innerDepth);

  // Create lip if enabled
  let lip: THREE.BufferGeometry | null = null;
  if (hasLip && lipStyle !== 'none') {
    // Lip extends outward slightly and has a rim
    const lipWidth = outerWidth + 0.5; // Slight overhang
    const lipDepth = outerDepth + 0.5;
    lip = new THREE.BoxGeometry(lipWidth, GF_LIP_HEIGHT, lipDepth);
  }

  return {
    mainBody,
    lip,
    floor,
  };
}

