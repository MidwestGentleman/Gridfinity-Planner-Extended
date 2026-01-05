// MVP Types for Gridfinity Extended

export type ModelType = 'basic_cup' | 'baseplate' | 'drawers' | 'item_holder' | 'tray' | 'silverware';

export interface ModelInfo {
  id: ModelType;
  name: string;
  description: string;
  file: string;
}

export interface BasicCupParameters {
  // Dimensions
  width: [number, number]; // [grid_units, mm_offset]
  depth: [number, number];
  height: [number, number];
  
  // General options
  filled_in: 'disabled' | 'enabled' | 'enabledfilllip';
  wall_thickness: number;
  headroom: number;
  
  // Lip options
  lip_style: 'normal' | 'reduced' | 'reduced_double' | 'minimum' | 'none';
  lip_top_notches: boolean;
  lip_clip_position: 'disabled' | 'intersection' | 'center_wall' | 'both';
  
  // Subdivisions
  vertical_chambers: number;
  horizontal_chambers: number;
  chamber_wall_thickness: [number, number]; // [bottom, top]
  
  // Base features
  enable_magnets: boolean;
  enable_screws: boolean;
  magnet_size: [number, number]; // [diameter, height]
  screw_size: [number, number]; // [diameter, height]
  magnet_easy_release: 'off' | 'auto' | 'inner' | 'outer';
  floor_thickness: number;
  efficient_floor: 'off' | 'on' | 'rounded' | 'smooth';
  half_pitch: boolean;
  flat_base: 'off' | 'gridfinity' | 'rounded';
  
  // Label options
  label_style: 'disabled' | 'normal' | 'gflabel' | 'pred' | 'cullenect' | 'cullenect_legacy';
  label_position: 'left' | 'right' | 'center' | 'leftchamber' | 'rightchamber' | 'centerchamber';
  
  // Wall Cutout - Vertical
  wallcutout_vertical: 'disabled' | 'enabled' | 'inneronly' | 'wallsonly' | 'frontonly' | 'backonly';
  wallcutout_vertical_position: [number, number, number, number]; // [front, back, left, right] -0.5: disabled; Positive: GF units; Negative: ratio
  wallcutout_vertical_width: number; // 0 = default binwidth/2
  wallcutout_vertical_angle: number; // degrees
  wallcutout_vertical_height: number; // 0 = binHeight, -1 = floor, Positive: depth from top, Negative: ratio
  wallcutout_vertical_corner_radius: number;
  
  // Wall Cutout - Horizontal
  wallcutout_horizontal: 'disabled' | 'enabled' | 'inneronly' | 'wallsonly' | 'leftonly' | 'rightonly';
  wallcutout_horizontal_position: [number, number, number, number]; // [front, back, left, right]
  wallcutout_horizontal_width: number; // 0 = default binwidth/2
  wallcutout_horizontal_angle: number; // degrees
  wallcutout_horizontal_height: number; // 0 = binHeight
  wallcutout_horizontal_corner_radius: number;
  
  // Wall Pattern
  wallpattern_enabled: boolean;
  wallpattern_style: 'hexgrid' | 'grid' | 'voronoi' | 'voronoigrid' | 'voronoihexgrid' | 'brick' | 'brickoffset';
  wallpattern_strength: number;
  wallpattern_walls: [number, number, number, number]; // [front, back, left, right] - 0: disabled, 1: enabled
  wallpattern_rotate_grid: boolean;
  wallpattern_cell_size: [number, number]; // [width, depth] in mm
  wallpattern_dividers_enabled: 'disabled' | 'horizontal' | 'vertical' | 'both';
  wallpattern_hole_sides: number; // 4, 6, 8, 64
  wallpattern_hole_radius: number;
  wallpattern_fill: 'none' | 'space' | 'crop' | 'crophorizontal' | 'cropvertical' | 'crophorizontal_spacevertical' | 'cropvertical_spacehorizontal' | 'spacevertical' | 'spacehorizontal';
  wallpattern_border: number; // 0 = wall thickness
  wallpattern_depth: number; // 0 = wall width
  wallpattern_pattern_grid_chamfer: number;
  wallpattern_pattern_voronoi_noise: number;
  wallpattern_pattern_brick_weight: number;
  wallpattern_pattern_quality: number;
  wallpattern_colored: 'disabled' | 'enabled';
  
  // Finger Slide
  fingerslide: 'none' | 'rounded' | 'chamfered';
  fingerslide_radius: number; // >1: radius in mm, <0: dimension/abs(n) (e.g., -3 = 1/3 width)
  fingerslide_walls: [number, number, number, number]; // [front, back, left, right] - 0: disabled, 1: enabled, >1: override radius
  fingerslide_lip_aligned: boolean;
  
  // Tapered Corner
  tapered_corner: 'none' | 'rounded' | 'chamfered';
  tapered_corner_size: number; // mm
  tapered_setback: number; // mm, -1 = default (gridfinity_corner_radius/2)
  
  // Sliding Lid
  sliding_lid_enabled: boolean;
  sliding_lid_thickness: number; // 0 = wall_thickness * 2
  sliding_min_wallThickness: number; // 0 = wall_thickness/2
  sliding_min_support: number; // 0 = default_sliding_lid_thickness/2
  sliding_clearance: number;
  sliding_lid_lip_enabled: boolean;
  
  // Floor Pattern
  floorpattern_enabled: boolean;
  floorpattern_style: 'hexgrid' | 'grid' | 'voronoi' | 'voronoigrid' | 'voronoihexgrid' | 'brick' | 'brickoffset';
  floorpattern_strength: number;
  floorpattern_rotate_grid: boolean;
  floorpattern_cell_size: [number, number]; // [width, depth] in mm
  floorpattern_hole_sides: number; // 4, 6, 8, 64
  floorpattern_hole_radius: number;
  floorpattern_fill: 'none' | 'space' | 'crop' | 'crophorizontal' | 'cropvertical' | 'crophorizontal_spacevertical' | 'cropvertical_spacehorizontal' | 'spacevertical' | 'spacehorizontal';
  floorpattern_border: number; // 0 = wall thickness
  floorpattern_depth: number; // 0 = wall width
  floorpattern_pattern_grid_chamfer: number;
  floorpattern_pattern_voronoi_noise: number;
  floorpattern_pattern_brick_weight: number;
  floorpattern_pattern_quality: number;
  
  // Advanced Label Options
  label_size: [number, number, number, number]; // [width, depth, height, radius] - Width in GF units, Depth/Height in mm
  label_relief: [number, number, number, number]; // [width, depth, height, radius] in mm
  label_walls: [number, number, number, number]; // [front, back, left, right] - 0: disabled, 1: enabled
  label_dividers: 'disabled' | 'horizontal' | 'vertical' | 'both';
  
  // Extendable
  extension_x_enabled: 'disabled' | 'front' | 'back';
  extension_x_position: number; // 0-1 ratio
  extension_y_enabled: 'disabled' | 'front' | 'back';
  extension_y_position: number; // 0-1 ratio
  extension_tabs_enabled: boolean;
  extension_tab_size: [number, number, number, number]; // [height, width, thickness, style] - width 0 = height, thickness 0 = 1.4
  
  // Bottom Text
  text_1: boolean; // Add bin size to bottom
  text_size: number; // mm, 0 = auto
  text_depth: number; // mm
  text_offset: [number, number]; // [x, y] in mm
  text_font: 'Aldo' | 'B612' | 'Open Sans' | 'Ubuntu';
  text_2: boolean; // Add custom text
  text_2_text: string;
}

export interface BaseplateParameters {
  // Dimensions
  Width: [number, number]; // [grid_units, mm_offset]
  Depth: [number, number];
  
  // Plate options
  Base_Plate_Options: 'default' | 'cnclaser';
  oversize_method: 'crop' | 'fill';
  position_fill_grid_x: 'near' | 'center' | 'far';
  position_fill_grid_y: 'near' | 'center' | 'far';
  plate_corner_radius: number;
  
  // Outer dimensions
  outer_Width: [number, number];
  outer_Depth: [number, number];
  outer_Height: number;
  position_grid_in_outer_x: 'near' | 'center' | 'far';
  position_grid_in_outer_y: 'near' | 'center' | 'far';
  
  // Drawer sizing and centering
  drawer_sizing_enabled: boolean;
  drawer_size_unit: 'mm' | 'inches';
  drawer_width: number; // in mm or inches
  drawer_depth: number; // in mm or inches
  center_in_drawer: boolean; // Add thicker border to center grid
  move_remainder_to_top: boolean; // Move all depth remainder to top (only applies when center_in_drawer is true)
  half_grid_position_depth: 'top' | 'bottom'; // Where to place half-grid row for depth (top or bottom)
  half_grid_position_width: 'left' | 'right'; // Where to place half-grid column for width (left or right)
  
  // Base plate options
  Enable_Magnets: boolean;
  Magnet_Size: [number, number];
  Magnet_Z_Offset: number;
  Magnet_Top_Cover: number;
  Corner_Screw_Enabled: boolean;
  Center_Screw_Enabled: boolean;
  Enable_Weight: boolean;
  
  // Connectors
  Connector_Clip_Enabled: boolean;
  Connector_Clip_Size: number;
  Connector_Clip_Tolerance: number;
}

export interface TrayParameters {
  // Tray-specific
  tray_corner_radius: number;
  tray_zpos: number;
  tray_magnet_radius: number;
  tray_magnet_thickness: number;
  tray_spacing: number;
  tray_vertical_compartments: number;
  tray_horizontal_compartments: number;
  tray_custom_compartments: string;
  
  // Inherits from Basic Cup
  width: [number, number];
  depth: [number, number];
  height: [number, number];
  wall_thickness: number;
  headroom: number;
  lip_style: 'normal' | 'reduced' | 'minimum' | 'none';
  enable_magnets: boolean;
  magnet_size: [number, number];
  enable_screws: boolean;
  screw_size: [number, number];
  half_pitch: boolean;
}

export interface ItemHolderParameters {
  // Item Holder specific
  itemholder_known_tools: string;
  itemholder_known_batteries: string;
  itemholder_known_cell_batteries: string;
  itemholder_known_cards: string;
  itemholder_known_cartridges: string;
  itemholder_hole_clearance: number;
  itemholder_hole_depth: number;
  itemholder_hole_chamfer: number;
  itemholder_hole_base_shape: 'round' | 'square' | 'halfround' | 'multicard' | 'custom';
  itemholder_hole_sides: number;
  itemholder_hole_diameter: number;
  itemholder_hole_bottom_radius: number;
  itemholder_hole_size: [number, number];
  itemholder_hole_rotation: number;
  itemholder_grid_style: 'square' | 'hex' | 'auto';
  itemholder_hole_spacing: number;
  itemholder_hole_gridx: number;
  itemholder_hole_gridy: number;
  itemholder_auto_bin_height: 'enabled' | 'enabled_full' | 'disabled';
  itemholder_compartments: [number, number];
  itemholder_compartment_spacing: number;
  itemholder_compartment_centered: boolean;
  
  // Inherits from Basic Cup
  width: [number, number];
  depth: [number, number];
  height: [number, number];
  wall_thickness: number;
  headroom: number;
  enable_magnets: boolean;
  magnet_size: [number, number];
  half_pitch: boolean;
}

export interface DrawersParameters {
  // Drawer system
  render_choice: 'everything' | 'onedrawer' | 'drawers' | 'chest';
  drawer_inner_width: number;
  drawer_inner_depth: number;
  drawer_inner_height: number;
  drawer_count: number;
  drawer_clearance: [number, number, number];
  chest_clearance: [number, number, number];
  chest_wall_thickness: number;
  drawer_wall_thickness: number;
  drawer_base: 'grid' | 'floor' | 'default';
  drawer_enable_magnet: boolean;
  drawer_magnet_size: [number, number];
  handle_size: [number, number, number, number];
  handle_vertical_center: boolean;
  chest_top_style: 'none' | 'baseplate' | 'lugs';
  chest_bottom_grid: 'none' | 'grid' | 'lugs';
}

export interface SilverwareParameters {
  // Silverware specific
  number_of_utensils: number; // 1-14
  utensil_1: [number, number, number, number]; // [narrow, wide, length, position]
  utensil_2: [number, number, number, number];
  utensil_3: [number, number, number, number];
  utensil_4: [number, number, number, number];
  utensil_5: [number, number, number, number];
  utensil_6: [number, number, number, number];
  utensil_7: [number, number, number, number];
  utensil_8: [number, number, number, number];
  utensil_9: [number, number, number, number];
  utensil_10: [number, number, number, number];
  utensil_11: [number, number, number, number];
  utensil_12: [number, number, number, number];
  utensil_13: [number, number, number, number];
  utensil_14: [number, number, number, number];
  utensil_margin: number;
  silverware_wall_clearance: number;
  height: [number, number]; // [grid_units, mm_offset]
  
  // Chamber wall settings
  chamber_wall_thickness: [number, number]; // [bottom, top]
  chamber_wall_headroom: number;
  chamber_wall_top_radius: number; // -ve is ratio of top wall thickness
  
  // Vertical separator settings
  vertical_separator_bend_angle: number;
  vertical_separator_bend_position: number;
  vertical_separator_cut_depth: number;
  
  // Shared with Basic Cup
  filled_in: 'disabled' | 'enabled' | 'enabledfilllip';
  wall_thickness: number;
  headroom: number;
  lip_style: 'normal' | 'reduced' | 'minimum' | 'none';
  lip_side_relief_trigger: [number, number];
  lip_top_relief_height: number;
  lip_top_notches: boolean;
  enable_magnets: boolean;
  enable_screws: boolean;
  magnet_size: [number, number];
  screw_size: [number, number];
  center_magnet_size: [number, number];
  magnet_easy_release: 'off' | 'auto' | 'inner' | 'outer';
  hole_overhang_remedy: number;
  box_corner_attachments_only: boolean;
  floor_thickness: number;
  cavity_floor_radius: number;
  efficient_floor: 'off' | 'on' | 'rounded' | 'smooth';
  half_pitch: boolean;
  flat_base: 'off' | 'gridfinity' | 'rounded';
  spacer: boolean;
  minimum_printable_pad_size: number;
  flat_base_rounded_radius: number;
  flat_base_rounded_easyPrint: number;
  label_style: 'disabled' | 'normal' | 'gflabel' | 'pred' | 'cullenect' | 'cullenect_legacy';
  label_position: 'left' | 'right' | 'center' | 'leftchamber' | 'rightchamber' | 'centerchamber';
  label_size: [number, number, number, number];
  label_relief: [number, number, number, number];
  label_walls: [number, number, number, number];
  sliding_lid_enabled: boolean;
  sliding_lid_thickness: number;
  sliding_min_wallThickness: number;
  sliding_min_support: number;
  sliding_clearance: number;
  sliding_lid_lip_enabled: boolean;
  fingerslide: 'none' | 'rounded' | 'chamfered';
  fingerslide_radius: number;
  fingerslide_walls: [number, number, number, number];
  fingerslide_lip_aligned: boolean;
  tapered_corner: 'none' | 'rounded' | 'chamfered';
  tapered_corner_size: number;
  tapered_setback: number;
  wallpattern_enabled: boolean;
  wallpattern_style: 'hexgrid' | 'grid' | 'voronoi' | 'voronoigrid' | 'voronoihexgrid' | 'brick' | 'brickoffset';
  wallpattern_strength: number;
  wallpattern_walls: [number, number, number, number];
  wallpattern_rotate_grid: boolean;
  wallpattern_cell_size: [number, number];
  wallpattern_dividers_enabled: 'disabled' | 'horizontal' | 'vertical' | 'both';
  wallpattern_hole_sides: number;
  wallpattern_hole_radius: number;
  wallpattern_fill: 'none' | 'space' | 'crop' | 'crophorizontal' | 'cropvertical' | 'crophorizontal_spacevertical' | 'cropvertical_spacehorizontal' | 'spacevertical' | 'spacehorizontal';
  wallpattern_border: number;
  wallpattern_depth: number;
  wallpattern_pattern_grid_chamfer: number;
  wallpattern_pattern_voronoi_noise: number;
  wallpattern_pattern_brick_weight: number;
  wallpattern_pattern_quality: number;
  wallpattern_colored: 'disabled' | 'enabled';
  floorpattern_enabled: boolean;
  floorpattern_style: 'hexgrid' | 'grid' | 'voronoi' | 'voronoigrid' | 'voronoihexgrid' | 'brick' | 'brickoffset';
  floorpattern_strength: number;
  floorpattern_rotate_grid: boolean;
  floorpattern_cell_size: [number, number];
  floorpattern_hole_sides: number;
  floorpattern_hole_radius: number;
  floorpattern_fill: 'none' | 'space' | 'crop' | 'crophorizontal' | 'cropvertical' | 'crophorizontal_spacevertical' | 'cropvertical_spacehorizontal' | 'spacevertical' | 'spacehorizontal';
  floorpattern_border: number;
  floorpattern_depth: number;
  floorpattern_pattern_grid_chamfer: number;
  floorpattern_pattern_voronoi_noise: number;
  floorpattern_pattern_brick_weight: number;
  floorpattern_pattern_quality: number;
  wallcutout_horizontal: 'disabled' | 'enabled' | 'inneronly' | 'wallsonly' | 'leftonly' | 'rightonly';
  wallcutout_horizontal_position: [number, number, number, number];
  wallcutout_horizontal_width: number;
  wallcutout_horizontal_angle: number;
  wallcutout_horizontal_height: number;
  wallcutout_horizontal_corner_radius: number;
  extension_x_enabled: 'disabled' | 'front' | 'back';
  extension_x_position: number;
  extension_y_enabled: 'disabled' | 'front' | 'back';
  extension_y_position: number;
  extension_tabs_enabled: boolean;
  extension_tab_size: [number, number, number, number];
  text_1: boolean;
  text_size: number;
  text_depth: number;
  text_offset: [number, number];
  text_font: 'Aldo' | 'B612' | 'Open Sans' | 'Ubuntu';
  text_2: boolean;
  text_2_text: string;
}

export type ModelParameters = BasicCupParameters | BaseplateParameters | TrayParameters | ItemHolderParameters | DrawersParameters | SilverwareParameters;

export interface GenerationRequest {
  modelType: ModelType;
  parameters: ModelParameters;
}

export interface GenerationResponse {
  success: boolean;
  fileUrl?: string;
  error?: string;
  jobId?: string;
}

