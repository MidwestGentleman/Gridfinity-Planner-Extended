# Drag & Drop Improvements Analysis

## Issues Identified

1. **Canvas Movement During Drag**: OrbitControls is interfering with drag operations
2. **Incorrect Positioning**: Items not all on the same plane (baseplate surface)
3. **Poor Geometry Fidelity**: Items are just rounded boxes, not actual Gridfinity bins
4. **Missing Visual Feedback**: No axis crosshair/helper during drag

## Reference Implementation Analysis

Based on the [gridfinity_base_planner](https://github.com/N-Argyle/gridfinity_base_planner) repository:

### Key Features:
1. **OrbitControls Disabled During Drag**: Canvas doesn't move when dragging items
2. **Axis Crosshair**: Visual helper appears when dragging to show movement axes
3. **Accurate Bin Geometry**: Bins look like actual Gridfinity bins with:
   - Lip/rim at the top
   - Proper wall thickness
   - Corner radius matching Gridfinity spec
   - Floor visible
   - Proper proportions

## Implementation Plan

### 1. Fix OrbitControls Interference
- Add state to track when dragging
- Conditionally disable OrbitControls when `isDragging` is true
- Use a shared atom to track drag state across components

### 2. Fix Item Positioning
- Ensure all items sit on baseplate plane (Y = 5mm, which is baseplate height)
- Use consistent positioning calculation
- Account for item height properly

### 3. Improve Geometry Fidelity
- Create more accurate Gridfinity bin geometry:
  - Add lip/rim at top (typical Gridfinity feature)
  - Show wall thickness (hollow interior)
  - Proper corner radius (3.75mm standard)
  - Floor at bottom
  - Tapered walls if applicable
- Use combination of geometries to build realistic bins

### 4. Add Axis Crosshair
- Create `DragHelper` component
- Show X/Y axes when dragging
- Position at item center
- Color-coded axes (red=X, green=Y, blue=Z)

## Technical Approach

### OrbitControls Disable
```typescript
const isDragging = useAtomValue(isDraggingAtom);
<OrbitControls
  enabled={!isDragging}
  // ... other props
/>
```

### Better Bin Geometry
- Use `RoundedBox` for main body
- Add separate geometry for lip/rim
- Create hollow interior to show wall thickness
- Add floor geometry

### Axis Helper
- Use `@react-three/drei` `GizmoHelper` or custom axes
- Show only during drag
- Position at item center

