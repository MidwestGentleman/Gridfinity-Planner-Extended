// Grid placement utilities adapted from gridfinity_base_planner
// Works on millimeter inputs and constrains placements to a maximum printable grid.

export interface PlacementSpace {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Placement {
  x: number;
  y: number;
  position: {
    x: number;
    y: number;
  };
}

/**
  * Calculate how many full grid cells (42mm) fit in the given dimensions and
  * pack them into chunks respecting the max printable grid size.
  */
export function calculateGridPlacements(
  widthMm: number,
  heightMm: number,
  maxGridX: number,
  maxGridY: number,
): { placedGrids: Placement[]; freeSpaces: PlacementSpace[] } {
  const GRID_MM = 42;

  // Total whole units and remainders in grid units
  const totalGridsX = Math.floor(widthMm / GRID_MM);
  const totalGridsY = Math.floor(heightMm / GRID_MM);
  const remainderX = widthMm % GRID_MM;
  const remainderY = heightMm % GRID_MM;

  const MIN_USEFUL_SIZE = 1; // minimum grid unit size to consider useful

  const workingSpaces: PlacementSpace[] = [
    {
      x: 0,
      y: 0,
      width: totalGridsX,
      height: totalGridsY,
    },
  ];

  const placedGrids: Placement[] = [];
  const unusableSpaces: PlacementSpace[] = [];

  while (workingSpaces.length > 0) {
    const space = workingSpaces.shift();
    if (!space) break;

    // Skip spaces too small to be useful
    if (space.width < MIN_USEFUL_SIZE || space.height < MIN_USEFUL_SIZE) {
      unusableSpaces.push(space);
      continue;
    }

    // Find the largest grid that fits within both the space and the max printable grid size
    let bestFit: { gridWidth: number; gridHeight: number } | null = null;
    let maxArea = 0;

    for (let x = 1; x <= Math.min(space.width, maxGridX); x++) {
      for (let y = 1; y <= Math.min(space.height, maxGridY); y++) {
        const area = x * y;
        if (area > maxArea) {
          maxArea = area;
          bestFit = { gridWidth: x, gridHeight: y };
        }
      }
    }

    if (!bestFit) {
      unusableSpaces.push(space);
      continue;
    }

    placedGrids.push({
      x: bestFit.gridWidth,
      y: bestFit.gridHeight,
      position: {
        x: space.x,
        y: space.y,
      },
    });

    // Create right-side leftover
    const rightWidth = space.width - bestFit.gridWidth;
    if (rightWidth >= MIN_USEFUL_SIZE) {
      workingSpaces.push({
        x: space.x + bestFit.gridWidth,
        y: space.y,
        width: rightWidth,
        height: space.height,
      });
    } else if (rightWidth > 0) {
      unusableSpaces.push({
        x: space.x + bestFit.gridWidth,
        y: space.y,
        width: rightWidth,
        height: space.height,
      });
    }

    // Create bottom leftover
    const bottomHeight = space.height - bestFit.gridHeight;
    if (bottomHeight >= MIN_USEFUL_SIZE) {
      workingSpaces.push({
        x: space.x,
        y: space.y + bestFit.gridHeight,
        width: bestFit.gridWidth,
        height: bottomHeight,
      });
    } else if (bottomHeight > 0) {
      unusableSpaces.push({
        x: space.x,
        y: space.y + bestFit.gridHeight,
        width: bestFit.gridWidth,
        height: bottomHeight,
      });
    }
  }

  // Add remainder strips/corners as unusable spaces (mm -> grid units)
  if (remainderX > 0) {
    unusableSpaces.push({
      x: totalGridsX,
      y: 0,
      width: remainderX / GRID_MM,
      height: totalGridsY,
    });
  }

  if (remainderY > 0) {
    unusableSpaces.push({
      x: 0,
      y: totalGridsY,
      width: totalGridsX,
      height: remainderY / GRID_MM,
    });
  }

  if (remainderX > 0 && remainderY > 0) {
    unusableSpaces.push({
      x: totalGridsX,
      y: totalGridsY,
      width: remainderX / GRID_MM,
      height: remainderY / GRID_MM,
    });
  }

  return {
    placedGrids,
    freeSpaces: unusableSpaces,
  };
}

