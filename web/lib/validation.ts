import { BasicCupParameters, BaseplateParameters, ModelParameters } from './types';

export interface ValidationError {
  field: string;
  message: string;
}

export function validateBasicCupParameters(params: BasicCupParameters): ValidationError[] {
  const errors: ValidationError[] = [];

  // Dimensions validation
  if (params.width[0] < 0.5) {
    errors.push({ field: 'width', message: 'Width must be at least 0.5 grid units' });
  }
  if (params.depth[0] < 0.5) {
    errors.push({ field: 'depth', message: 'Depth must be at least 0.5 grid units' });
  }
  if (params.height[0] < 1) {
    errors.push({ field: 'height', message: 'Height must be at least 1 grid unit' });
  }

  // Wall thickness validation
  if (params.wall_thickness < 0) {
    errors.push({ field: 'wall_thickness', message: 'Wall thickness cannot be negative' });
  }
  if (params.wall_thickness > 5) {
    errors.push({ field: 'wall_thickness', message: 'Wall thickness should not exceed 5mm' });
  }

  // Headroom validation
  if (params.headroom < 0) {
    errors.push({ field: 'headroom', message: 'Headroom cannot be negative' });
  }
  if (params.headroom > 5) {
    errors.push({ field: 'headroom', message: 'Headroom should not exceed 5mm' });
  }

  // Magnet validation
  if (params.enable_magnets) {
    if (params.magnet_size[0] <= 0) {
      errors.push({ field: 'magnet_size', message: 'Magnet diameter must be greater than 0 when magnets are enabled' });
    }
    if (params.magnet_size[1] <= 0) {
      errors.push({ field: 'magnet_size', message: 'Magnet height must be greater than 0 when magnets are enabled' });
    }
    if (params.magnet_size[0] > 20) {
      errors.push({ field: 'magnet_size', message: 'Magnet diameter should not exceed 20mm' });
    }
    if (params.magnet_size[1] > 10) {
      errors.push({ field: 'magnet_size', message: 'Magnet height should not exceed 10mm' });
    }
  }

  // Screw validation
  if (params.enable_screws) {
    if (params.screw_size[0] <= 0) {
      errors.push({ field: 'screw_size', message: 'Screw diameter must be greater than 0 when screws are enabled' });
    }
    if (params.screw_size[1] <= 0) {
      errors.push({ field: 'screw_size', message: 'Screw height must be greater than 0 when screws are enabled' });
    }
  }

  // Chamber validation
  if (params.vertical_chambers < 1) {
    errors.push({ field: 'vertical_chambers', message: 'Vertical chambers must be at least 1' });
  }
  if (params.horizontal_chambers < 1) {
    errors.push({ field: 'horizontal_chambers', message: 'Horizontal chambers must be at least 1' });
  }
  if (params.vertical_chambers > 20) {
    errors.push({ field: 'vertical_chambers', message: 'Vertical chambers should not exceed 20' });
  }
  if (params.horizontal_chambers > 20) {
    errors.push({ field: 'horizontal_chambers', message: 'Horizontal chambers should not exceed 20' });
  }

  // Chamber wall thickness validation
  if (params.chamber_wall_thickness[0] < 0) {
    errors.push({ field: 'chamber_wall_thickness', message: 'Chamber wall bottom thickness cannot be negative' });
  }
  if (params.chamber_wall_thickness[1] < 0) {
    errors.push({ field: 'chamber_wall_thickness', message: 'Chamber wall top thickness cannot be negative' });
  }

  // Floor thickness validation
  if (params.floor_thickness < 0) {
    errors.push({ field: 'floor_thickness', message: 'Floor thickness cannot be negative' });
  }
  if (params.floor_thickness > 5) {
    errors.push({ field: 'floor_thickness', message: 'Floor thickness should not exceed 5mm' });
  }

  // Wall Cutout validation
  if (params.wallcutout_vertical !== 'disabled') {
    if (params.wallcutout_vertical_angle < 0 || params.wallcutout_vertical_angle > 90) {
      errors.push({ field: 'wallcutout_vertical_angle', message: 'Vertical cutout angle must be between 0 and 90 degrees' });
    }
    if (params.wallcutout_vertical_width < 0) {
      errors.push({ field: 'wallcutout_vertical_width', message: 'Vertical cutout width cannot be negative' });
    }
    if (params.wallcutout_vertical_corner_radius < 0) {
      errors.push({ field: 'wallcutout_vertical_corner_radius', message: 'Vertical cutout corner radius cannot be negative' });
    }
  }

  if (params.wallcutout_horizontal !== 'disabled') {
    if (params.wallcutout_horizontal_angle < 0 || params.wallcutout_horizontal_angle > 90) {
      errors.push({ field: 'wallcutout_horizontal_angle', message: 'Horizontal cutout angle must be between 0 and 90 degrees' });
    }
    if (params.wallcutout_horizontal_width < 0) {
      errors.push({ field: 'wallcutout_horizontal_width', message: 'Horizontal cutout width cannot be negative' });
    }
    if (params.wallcutout_horizontal_corner_radius < 0) {
      errors.push({ field: 'wallcutout_horizontal_corner_radius', message: 'Horizontal cutout corner radius cannot be negative' });
    }
  }

  // Wall Pattern validation
  if (params.wallpattern_enabled) {
    if (params.wallpattern_strength < 0) {
      errors.push({ field: 'wallpattern_strength', message: 'Wall pattern strength cannot be negative' });
    }
    if (params.wallpattern_cell_size[0] <= 0 || params.wallpattern_cell_size[1] <= 0) {
      errors.push({ field: 'wallpattern_cell_size', message: 'Wall pattern cell size must be greater than 0' });
    }
    if (params.wallpattern_hole_sides < 3) {
      errors.push({ field: 'wallpattern_hole_sides', message: 'Wall pattern hole sides must be at least 3' });
    }
    if (params.wallpattern_hole_radius < 0) {
      errors.push({ field: 'wallpattern_hole_radius', message: 'Wall pattern hole radius cannot be negative' });
    }
    if (params.wallpattern_border < 0) {
      errors.push({ field: 'wallpattern_border', message: 'Wall pattern border cannot be negative' });
    }
    if (params.wallpattern_depth < 0) {
      errors.push({ field: 'wallpattern_depth', message: 'Wall pattern depth cannot be negative' });
    }
  }

  // Finger Slide validation
  if (params.fingerslide !== 'none') {
    if (params.fingerslide_radius === 0) {
      errors.push({ field: 'fingerslide_radius', message: 'Finger slide radius cannot be 0' });
    }
  }

  // Tapered Corner validation
  if (params.tapered_corner !== 'none') {
    if (params.tapered_corner_size <= 0) {
      errors.push({ field: 'tapered_corner_size', message: 'Tapered corner size must be greater than 0' });
    }
  }

  // Sliding Lid validation
  if (params.sliding_lid_enabled) {
    if (params.sliding_clearance < 0) {
      errors.push({ field: 'sliding_clearance', message: 'Sliding lid clearance cannot be negative' });
    }
  }

  // Floor Pattern validation
  if (params.floorpattern_enabled) {
    if (params.floorpattern_strength < 0) {
      errors.push({ field: 'floorpattern_strength', message: 'Floor pattern strength cannot be negative' });
    }
    if (params.floorpattern_cell_size[0] <= 0 || params.floorpattern_cell_size[1] <= 0) {
      errors.push({ field: 'floorpattern_cell_size', message: 'Floor pattern cell size must be greater than 0' });
    }
    if (params.floorpattern_hole_sides < 3) {
      errors.push({ field: 'floorpattern_hole_sides', message: 'Floor pattern hole sides must be at least 3' });
    }
    if (params.floorpattern_hole_radius < 0) {
      errors.push({ field: 'floorpattern_hole_radius', message: 'Floor pattern hole radius cannot be negative' });
    }
  }

  return errors;
}

export function validateBaseplateParameters(params: BaseplateParameters): ValidationError[] {
  const errors: ValidationError[] = [];

  // Dimensions validation
  if (params.Width[0] < 0.5) {
    errors.push({ field: 'Width', message: 'Width must be at least 0.5 grid units' });
  }
  if (params.Depth[0] < 0.5) {
    errors.push({ field: 'Depth', message: 'Depth must be at least 0.5 grid units' });
  }

  // Corner radius validation
  if (params.plate_corner_radius < 0) {
    errors.push({ field: 'plate_corner_radius', message: 'Corner radius cannot be negative' });
  }
  if (params.plate_corner_radius > 3.75) {
    errors.push({ field: 'plate_corner_radius', message: 'Corner radius should not exceed 3.75mm' });
  }

  // Magnet validation
  if (params.Enable_Magnets) {
    if (params.Magnet_Size[0] <= 0) {
      errors.push({ field: 'Magnet_Size', message: 'Magnet diameter must be greater than 0 when magnets are enabled' });
    }
    if (params.Magnet_Size[1] <= 0) {
      errors.push({ field: 'Magnet_Size', message: 'Magnet height must be greater than 0 when magnets are enabled' });
    }
  }

  // Connector clip validation
  if (params.Connector_Clip_Enabled) {
    if (params.Connector_Clip_Size <= 0) {
      errors.push({ field: 'Connector_Clip_Size', message: 'Connector clip size must be greater than 0 when clips are enabled' });
    }
    if (params.Connector_Clip_Tolerance < 0) {
      errors.push({ field: 'Connector_Clip_Tolerance', message: 'Connector clip tolerance cannot be negative' });
    }
  }

  return errors;
}

export function validateParameters(modelType: string, parameters: ModelParameters): ValidationError[] {
  if (modelType === 'basic_cup') {
    return validateBasicCupParameters(parameters as BasicCupParameters);
  } else if (modelType === 'baseplate') {
    return validateBaseplateParameters(parameters as BaseplateParameters);
  }
  return [];
}

export function hasValidationErrors(errors: ValidationError[]): boolean {
  return errors.length > 0;
}

