# Drawer Sizing Feature for Baseplate ✅

## Overview

Added intelligent drawer sizing and centering functionality to the Baseplate model type. This feature helps users fit Gridfinity baseplates perfectly into custom drawer sizes.

## Features Implemented

### 1. Drawer Size Input
- **Unit Selection**: Choose between millimeters (mm) or inches
- **Width & Depth Input**: Define your drawer dimensions
- **Toggle Control**: Enable/disable drawer sizing mode

### 2. Automatic Grid Calculation
- **Full Grid Units**: Calculates how many complete 42mm grid units fit
- **Remaining Space**: Shows leftover space after full units
- **Half-Grid Suggestions**: Automatically suggests adding 0.5 units (21mm) when remaining space ≥ 21mm

### 3. Centering with Border
- **Toggle Control**: Enable/disable centering mode
- **Automatic Border**: When enabled, calculates and applies thicker border to center the grid
- **Visual Feedback**: Shows border dimensions needed for centering

### 4. Smart Suggestions
- **Half-Grid Unit Detection**: Suggests using half-grid units when space allows
- **One-Click Apply**: Button to apply suggested dimensions automatically
- **Visual Alerts**: Color-coded alerts for suggestions and information

## Technical Implementation

### New Parameters
```typescript
drawer_sizing_enabled: boolean;
drawer_size_unit: 'mm' | 'inches';
drawer_width: number;
drawer_depth: number;
center_in_drawer: boolean;
```

### Calculation Logic
- **Grid Unit**: 42mm (standard Gridfinity unit)
- **Half Grid Unit**: 21mm
- **Conversion**: Inches → mm (× 25.4)
- **Centering**: Uses `outer_Width`, `outer_Depth`, and `position_grid_in_outer_*` parameters

### UI Components
- New "Drawer Fit" tab in BaseplateForm
- Real-time calculation display
- Suggestion alerts with apply button
- Centering border information

## Usage

1. **Enable Drawer Sizing**: Toggle "Enable Drawer Sizing" switch
2. **Select Unit**: Choose mm or inches
3. **Enter Dimensions**: Input drawer width and depth
4. **Review Suggestions**: See half-grid unit suggestions if applicable
5. **Apply Suggestions**: Click "Apply Suggestions" to auto-fill dimensions
6. **Enable Centering**: Toggle "Center Grid in Drawer" to add border
7. **Generate**: Create STL with optimized dimensions

## Example Scenarios

### Scenario 1: Drawer with Half-Grid Space
- Drawer: 200mm × 150mm
- Full units: 4 × 3 (168mm × 126mm)
- Remaining: 32mm × 24mm
- **Suggestion**: Use 4.5 × 3.5 units (189mm × 147.5mm)
- **Result**: Better space utilization

### Scenario 2: Drawer with Centering
- Drawer: 250mm × 200mm
- Grid: 5 × 4 units (210mm × 168mm)
- **Centering**: Adds 20mm border on all sides
- **Result**: Perfectly centered grid in drawer

## API Integration

The API route automatically:
- Calculates optimal grid dimensions
- Applies half-grid units when suggested
- Sets outer dimensions for centering
- Updates positioning parameters

## Benefits

1. **Perfect Fit**: Ensures baseplate fits your specific drawer
2. **Space Optimization**: Maximizes grid coverage with half-grid units
3. **Visual Centering**: Professional appearance with centered grid
4. **User-Friendly**: One-click suggestions and clear feedback
5. **Flexible Units**: Support for both metric and imperial

## Future Enhancements (Optional)

- Multiple drawer presets
- Drawer clearance/tolerance settings
- Visual preview of grid layout
- Export drawer specifications

