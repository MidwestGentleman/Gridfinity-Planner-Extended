// Gridfinity grid unit is 42mm
const GRID_UNIT_MM = 42;
const HALF_GRID_UNIT_MM = 21;
const INCH_TO_MM = 25.4;

export interface DrawerCalculation {
  drawerWidthMM: number;
  drawerDepthMM: number;
  fullGridUnitsWidth: number;
  fullGridUnitsDepth: number;
  remainingWidthMM: number;
  remainingDepthMM: number;
  suggestedHalfGridWidth: boolean;
  suggestedHalfGridDepth: boolean;
  suggestedWidth: [number, number]; // [grid_units, mm_offset]
  suggestedDepth: [number, number]; // [grid_units, mm_offset]
  centeredBorderWidth: number; // mm border needed for centering
  centeredBorderDepth: number; // mm border needed for centering
  outerWidthGrid: number; // Outer width in grid units (for centering)
  outerDepthGrid: number; // Outer depth in grid units (for centering)
}

export function calculateDrawerFit(
  drawerWidth: number,
  drawerDepth: number,
  unit: 'mm' | 'inches',
  centerInDrawer: boolean
): DrawerCalculation {
  // Convert to mm if needed
  const drawerWidthMM = unit === 'inches' ? drawerWidth * INCH_TO_MM : drawerWidth;
  const drawerDepthMM = unit === 'inches' ? drawerDepth * INCH_TO_MM : drawerDepth;

  // Calculate how many full grid units fit
  const fullGridUnitsWidth = Math.floor(drawerWidthMM / GRID_UNIT_MM);
  const fullGridUnitsDepth = Math.floor(drawerDepthMM / GRID_UNIT_MM);

  // Calculate remaining space
  const remainingWidthMM = drawerWidthMM - (fullGridUnitsWidth * GRID_UNIT_MM);
  const remainingDepthMM = drawerDepthMM - (fullGridUnitsDepth * GRID_UNIT_MM);

  // Check if remaining space is at least half a grid unit (21mm)
  // Only suggest half-grid when centering is DISABLED
  const suggestedHalfGridWidth = !centerInDrawer && remainingWidthMM >= HALF_GRID_UNIT_MM;
  const suggestedHalfGridDepth = !centerInDrawer && remainingDepthMM >= HALF_GRID_UNIT_MM;

  // Calculate suggested dimensions
  let suggestedWidth: [number, number];
  let suggestedDepth: [number, number];

  if (centerInDrawer) {
    // When centering:
    // 1. If remaining space >= 21mm (half grid unit): add 0.5 unit to grid size
    // 2. Calculate remaining space after adding half-grid
    // 3. If remaining >= 0.2mm: add to outer frame border (split evenly on each side)
    // 4. If remaining < 0.2mm: ignore (too small)
    
    // Width calculation
    let finalWidthGrid = fullGridUnitsWidth;
    let widthRemainingAfterHalfGrid = remainingWidthMM;
    
    if (remainingWidthMM >= HALF_GRID_UNIT_MM) {
      // Add 0.5 unit (half-grid) to the grid
      finalWidthGrid = fullGridUnitsWidth + 0.5;
      // Calculate what's left after adding the half-grid
      widthRemainingAfterHalfGrid = remainingWidthMM - HALF_GRID_UNIT_MM;
    }
    
    // Depth calculation
    let finalDepthGrid = fullGridUnitsDepth;
    let depthRemainingAfterHalfGrid = remainingDepthMM;
    
    if (remainingDepthMM >= HALF_GRID_UNIT_MM) {
      // Add 0.5 unit (half-grid) to the grid
      finalDepthGrid = fullGridUnitsDepth + 0.5;
      // Calculate what's left after adding the half-grid
      depthRemainingAfterHalfGrid = remainingDepthMM - HALF_GRID_UNIT_MM;
    }
    
    suggestedWidth = [finalWidthGrid, 0];
    suggestedDepth = [finalDepthGrid, 0];
  } else {
    // When NOT centering: apply half-grid suggestions if space allows
    if (suggestedHalfGridWidth) {
      // Use full units + half unit
      suggestedWidth = [fullGridUnitsWidth + 0.5, 0];
    } else {
      // Use just full units
      suggestedWidth = [fullGridUnitsWidth, 0];
    }

    if (suggestedHalfGridDepth) {
      // Use full units + half unit
      suggestedDepth = [fullGridUnitsDepth + 0.5, 0];
    } else {
      // Use just full units
      suggestedDepth = [fullGridUnitsDepth, 0];
    }
  }

  // Calculate border needed for centering and outer dimensions
  let centeredBorderWidth = 0;
  let centeredBorderDepth = 0;
  let outerWidthGrid: number = 0;
  let outerDepthGrid: number = 0;

  if (centerInDrawer) {
    const gridWidthMM = suggestedWidth[0] * GRID_UNIT_MM;
    const gridDepthMM = suggestedDepth[0] * GRID_UNIT_MM;
    
    // Calculate remaining space after the grid (including any half-grid units)
    const widthRemainingAfterGrid = drawerWidthMM - gridWidthMM;
    const depthRemainingAfterGrid = drawerDepthMM - gridDepthMM;
    
    // Border is half the remaining space on each side
    // Only add border if remaining >= 0.2mm (threshold to avoid tiny borders)
    const BORDER_THRESHOLD_MM = 0.2;
    
    if (widthRemainingAfterGrid >= BORDER_THRESHOLD_MM) {
      centeredBorderWidth = widthRemainingAfterGrid / 2;
    } else {
      centeredBorderWidth = 0;
    }
    
    if (depthRemainingAfterGrid >= BORDER_THRESHOLD_MM) {
      centeredBorderDepth = depthRemainingAfterGrid / 2;
    } else {
      centeredBorderDepth = 0;
    }
    
    // Outer dimensions must be the full drawer size in grid units
    // This creates the border frame around the grid
    outerWidthGrid = drawerWidthMM / GRID_UNIT_MM;
    outerDepthGrid = drawerDepthMM / GRID_UNIT_MM;
  }

  return {
    drawerWidthMM,
    drawerDepthMM,
    fullGridUnitsWidth,
    fullGridUnitsDepth,
    remainingWidthMM,
    remainingDepthMM,
    suggestedHalfGridWidth,
    suggestedHalfGridDepth,
    suggestedWidth,
    suggestedDepth,
    centeredBorderWidth,
    centeredBorderDepth,
    outerWidthGrid,
    outerDepthGrid,
  };
}

