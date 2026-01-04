# 3D Preview & Interactive Layout Implementation Plan
## Gridfinity Extended Web Application

**Version:** 1.0  
**Date:** 2024  
**Reference:** [gridfinity_base_planner](https://github.com/N-Argyle/gridfinity_base_planner)

---

## Executive Summary

This document outlines the implementation plan for adding interactive 3D preview and layout functionality to the Gridfinity Extended web application. The goal is to enable users to visually design their Gridfinity storage solutions by placing baseplates and bins (cups, trays, etc.) on a grid, positioning them interactively, and modifying parameters in real-time with live 3D preview.

---

## 1. Analysis of Reference Implementation

### 1.1 gridfinity_base_planner Key Features

Based on the [gridfinity_base_planner repository](https://github.com/N-Argyle/gridfinity_base_planner):

**Technology Stack:**
- Next.js (React framework)
- React Three Fiber (React renderer for Three.js)
- Three.js (3D graphics library)
- Tailwind CSS + shadcn/ui (UI components)
- Jotai (State management)
- TypeScript

**Key Functionality:**
- Interactive 3D visualization of Gridfinity base units
- Guillotine algorithm for optimal placement
- Client-side SPA (no backend needed for preview)
- Real-time 3D updates

**What We Can Learn:**
1. React Three Fiber is the right choice for React + Three.js integration
2. Client-side rendering is feasible for preview (no server needed)
3. State management is critical for complex 3D scenes
4. Interactive placement requires careful coordinate system handling

### 1.2 Comparison with Our Current Implementation

**What We Have:**
- ✅ Parameter forms for all model types
- ✅ STL generation via OpenSCAD CLI
- ✅ Model type selection
- ✅ Parameter validation
- ❌ No 3D preview
- ❌ No interactive layout
- ❌ No visual placement system

**What We Need:**
- 3D preview system
- Interactive grid-based layout
- Drag-and-drop or click-to-place functionality
- Real-time parameter updates
- Multi-item scene management
- Baseplate + items composition

---

## 2. Architecture Design

### 2.1 Data Model

#### Scene Structure
```typescript
interface GridfinityScene {
  baseplate: {
    type: 'baseplate';
    parameters: BaseplateParameters;
    gridSize: [number, number]; // [width, depth] in grid units
  };
  items: GridfinityItem[];
}

interface GridfinityItem {
  id: string; // Unique identifier
  type: 'basic_cup' | 'tray' | 'item_holder' | 'drawers' | 'silverware';
  parameters: ModelParameters;
  position: [number, number]; // [x, y] in grid units (0-indexed)
  rotation: 0 | 90 | 180 | 270; // Rotation in degrees
  selected: boolean;
}
```

#### State Management
```typescript
// Using Jotai atoms (similar to reference implementation)
const sceneAtom = atom<GridfinityScene>(initialScene);
const selectedItemAtom = atom<string | null>(null);
const viewModeAtom = atom<'3d' | 'top' | 'front' | 'side'>('3d');
```

### 2.2 Component Architecture

```
app/
├── layout/
│   └── page.tsx (Main layout page)
│
components/
├── layout/
│   ├── LayoutCanvas.tsx (Main 3D canvas container)
│   ├── GridfinityGrid.tsx (Grid visualization)
│   ├── BaseplateMesh.tsx (3D baseplate rendering)
│   ├── ItemMesh.tsx (3D item rendering - cups, trays, etc.)
│   ├── CameraControls.tsx (Orbit controls wrapper)
│   └── LayoutToolbar.tsx (Toolbar for adding items, view modes)
│
├── layout-editor/
│   ├── ItemPalette.tsx (Palette of available items to add)
│   ├── ItemProperties.tsx (Properties panel for selected item)
│   ├── SceneTree.tsx (Hierarchical view of scene items)
│   └── GridSnapControls.tsx (Grid snapping options)
│
└── preview/
    ├── Preview3D.tsx (3D preview component)
    └── PreviewControls.tsx (View controls, zoom, pan, rotate)
```

### 2.3 Technology Stack Additions

**New Dependencies:**
```json
{
  "@react-three/fiber": "^8.15.0",
  "@react-three/drei": "^9.88.0",
  "three": "^0.160.0",
  "jotai": "^2.6.0",
  "zustand": "^4.4.0" // Alternative to Jotai if preferred
}
```

**Why React Three Fiber:**
- Declarative React API for Three.js
- Automatic scene management
- Built-in performance optimizations
- Excellent TypeScript support
- Active community and ecosystem

**Why @react-three/drei:**
- Pre-built helpers (OrbitControls, Text, etc.)
- Performance utilities
- Common 3D patterns

---

## 3. Implementation Phases

### Phase 1: Foundation (Week 1-2)

#### 1.1 Setup 3D Rendering Infrastructure
**Tasks:**
1. Install React Three Fiber and dependencies
2. Create basic 3D canvas component
3. Set up camera and lighting
4. Implement basic orbit controls
5. Create viewport component structure

**Deliverables:**
- Working 3D canvas with camera controls
- Basic lighting setup
- Viewport switching (3D, top, front, side)

**Acceptance Criteria:**
- Canvas renders without errors
- Camera can orbit, zoom, pan
- Multiple view modes work
- Performance is acceptable (60fps)

#### 1.2 Grid Visualization
**Tasks:**
1. Create grid coordinate system
2. Render grid lines (42mm x 42mm units)
3. Add grid labels/coordinates
4. Implement grid snapping logic
5. Visual feedback for grid cells

**Deliverables:**
- Visible grid overlay
- Grid snapping helper functions
- Coordinate display

**Acceptance Criteria:**
- Grid accurately represents Gridfinity units
- Grid is clearly visible but not distracting
- Snapping works correctly

### Phase 2: Baseplate Rendering (Week 3-4)

#### 2.1 Baseplate 3D Model
**Tasks:**
1. Create simplified baseplate geometry
2. Render baseplate based on parameters
3. Handle different baseplate sizes
4. Add visual styling (colors, materials)
5. Show grid positions on baseplate

**Deliverables:**
- 3D baseplate visualization
- Parameter-driven geometry
- Visual grid overlay on baseplate

**Acceptance Criteria:**
- Baseplate renders correctly
- Size matches parameters
- Grid positions are visible
- Performance is good

#### 2.2 Baseplate Parameter Integration
**Tasks:**
1. Connect baseplate parameters to 3D model
2. Real-time updates when parameters change
3. Handle drawer sizing calculations
4. Visualize outer frame when centering enabled

**Deliverables:**
- Parameter-driven baseplate
- Real-time updates
- Drawer sizing visualization

**Acceptance Criteria:**
- Changes to baseplate parameters update 3D model
- Updates are smooth (no jank)
- All baseplate features visible

### Phase 3: Item Rendering (Week 5-7)

#### 3.1 Simplified Item Geometry
**Tasks:**
1. Create simplified geometry for each item type
2. Basic cup geometry (box with rounded corners)
3. Tray geometry
4. Item holder geometry
5. Drawers geometry
6. Silverware geometry

**Approach:**
- Start with simplified representations (boxes, cylinders)
- Don't need full OpenSCAD detail for preview
- Focus on accurate dimensions and positioning
- Add visual distinction between item types

**Deliverables:**
- 3D geometry for all item types
- Accurate dimensions
- Visual distinction

**Acceptance Criteria:**
- All item types render correctly
- Dimensions match parameters
- Items are visually distinct

#### 3.2 Item Parameter Integration
**Tasks:**
1. Connect item parameters to geometry
2. Handle width, depth, height
3. Visualize subdivisions (chambers)
4. Show wall patterns (simplified)
5. Display labels if enabled

**Deliverables:**
- Parameter-driven item rendering
- Real-time parameter updates
- Visual feedback for key features

**Acceptance Criteria:**
- Parameter changes update geometry
- Updates are performant
- Key features are visible

### Phase 4: Interactive Placement (Week 8-10)

#### 4.1 Item Addition System
**Tasks:**
1. Create item palette component
2. Click-to-add functionality
3. Default placement logic
4. Item creation with unique IDs
5. Add to scene state

**Deliverables:**
- Item palette UI
- Click-to-add functionality
- Items appear in scene

**Acceptance Criteria:**
- Users can add items from palette
- Items appear at valid positions
- Items are added to scene state

#### 4.2 Drag and Drop / Click to Place
**Tasks:**
1. Implement drag-and-drop from palette
2. Click-to-place on grid
3. Grid snapping during placement
4. Collision detection
5. Visual feedback during drag

**Deliverables:**
- Drag-and-drop functionality
- Click-to-place functionality
- Grid snapping
- Collision detection

**Acceptance Criteria:**
- Items can be dragged from palette
- Items snap to grid
- Collisions are prevented
- Visual feedback is clear

#### 4.3 Item Selection and Manipulation
**Tasks:1. Click to select items
2. Visual selection indicator
3. Delete selected item
4. Move selected item (drag on grid)
5. Rotate selected item
6. Duplicate selected item

**Deliverables:**
- Item selection system
- Move/rotate/delete operations
- Visual selection feedback

**Acceptance Criteria:**
- Items can be selected
- Selection is visually clear
- Move/rotate/delete work correctly

### Phase 5: Parameter Editing Integration (Week 11-12)

#### 5.1 Selected Item Parameter Panel
**Tasks:**
1. Show parameter form for selected item
2. Update item parameters in real-time
3. 3D preview updates on parameter change
4. Handle parameter validation
5. Show parameter-specific visualizations

**Deliverables:**
- Parameter panel for selected items
- Real-time 3D updates
- Parameter validation

**Acceptance Criteria:**
- Selecting item shows its parameters
- Parameter changes update 3D model
- Validation works correctly

#### 5.2 Advanced Parameter Visualization
**Tasks:**
1. Visualize wall patterns (simplified)
2. Show wall cutouts
3. Display labels
4. Show subdivisions/chambers
5. Visualize special features

**Deliverables:**
- Visual feedback for advanced parameters
- Simplified but recognizable patterns

**Acceptance Criteria:**
- Key parameters are visually represented
- Visuals are recognizable
- Performance remains good

### Phase 6: Scene Management (Week 13-14)

#### 6.1 Scene State Persistence
**Tasks:**
1. Save scene to localStorage
2. Load scene from localStorage
3. Export scene as JSON
4. Import scene from JSON
5. Scene versioning

**Deliverables:**
- Scene save/load functionality
- Import/export functionality

**Acceptance Criteria:**
- Scenes can be saved and loaded
- Export/import work correctly
- Data integrity maintained

#### 6.2 Scene Operations
**Tasks:**
1. Clear scene
2. Undo/redo operations
3. Scene templates/presets
4. Batch operations
5. Scene validation

**Deliverables:**
- Scene management operations
- Undo/redo system
- Template system

**Acceptance Criteria:**
- All operations work correctly
- Undo/redo is reliable
- Templates are useful

### Phase 7: STL Generation Integration (Week 15-16)

#### 7.1 Batch STL Generation
**Tasks:**
1. Generate STL for baseplate
2. Generate STL for each item
3. Queue management
4. Progress tracking
5. Download all files

**Deliverables:**
- Batch STL generation
- Queue system
- Progress tracking

**Acceptance Criteria:**
- All items can be generated
- Queue works correctly
- Progress is accurate

#### 7.2 Scene Export Options
**Tasks:**
1. Export entire scene as single STL (if possible)
2. Export as collection of STLs
3. Generate assembly instructions
4. Export scene configuration

**Deliverables:**
- Multiple export options
- Assembly instructions

**Acceptance Criteria:**
- Export options work correctly
- Instructions are helpful

---

## 4. Technical Considerations

### 4.1 Performance Optimization

**Challenges:**
- Rendering many items simultaneously
- Real-time parameter updates
- Complex geometries

**Solutions:**
1. **Level of Detail (LOD):**
   - Simplified geometry for preview
   - Full detail only for final STL

2. **Instancing:**
   - Use Three.js instancing for repeated items
   - Reduce draw calls

3. **Culling:**
   - Frustum culling
   - Occlusion culling (if needed)

4. **Debouncing:**
   - Debounce parameter updates
   - Batch geometry updates

5. **Web Workers:**
   - Offload geometry calculations
   - Keep UI responsive

### 4.2 Coordinate System

**Gridfinity Coordinate System:**
- Origin: Top-left or bottom-left? (decide consistently)
- X-axis: Width (increasing right)
- Y-axis: Depth (increasing forward/back)
- Z-axis: Height (increasing up)
- Units: Grid units (42mm) for X/Y, 7mm for Z

**Three.js Coordinate System:**
- Right-handed coordinate system
- Y-up by default
- Need to map Gridfinity to Three.js

**Mapping:**
```typescript
// Gridfinity [x, y] grid position to Three.js [x, y, z]
function gridToWorld(gridX: number, gridY: number): [number, number, number] {
  const worldX = gridX * GRID_UNIT_MM;
  const worldY = 0; // Baseplate is at y=0
  const worldZ = gridY * GRID_UNIT_MM; // Note: Z is depth in Three.js
  return [worldX, worldY, worldZ];
}
```

### 4.3 Geometry Simplification

**Strategy:**
- Don't render full OpenSCAD detail in preview
- Use simplified representations:
  - Cups: Rounded box
  - Trays: Box with divider lines
  - Item Holders: Box with hole indicators
  - Drawers: Box with drawer indicators

**Benefits:**
- Faster rendering
- Better performance
- Still accurate for layout purposes

**Implementation:**
```typescript
// Simplified cup geometry
function createCupGeometry(params: BasicCupParameters): THREE.BufferGeometry {
  const width = calcDimension(params.width) * GRID_UNIT_MM;
  const depth = calcDimension(params.depth) * GRID_UNIT_MM;
  const height = calcDimension(params.height) * GRID_UNIT_MM;
  
  // Use rounded box geometry
  const geometry = new THREE.BoxGeometry(width, height, depth);
  // Apply corner radius if needed
  return geometry;
}
```

### 4.4 State Management Strategy

**Option 1: Jotai (like reference implementation)**
- Pros: Simple, React-friendly, good for 3D scenes
- Cons: Less mature than Zustand

**Option 2: Zustand**
- Pros: More mature, better TypeScript support
- Cons: Slightly more boilerplate

**Recommendation:** Start with Jotai (matches reference), can migrate if needed.

### 4.5 Real-time Updates

**Challenge:** Updating 3D geometry when parameters change

**Solution:**
1. Use React Three Fiber's reactive system
2. Memoize geometry calculations
3. Only update changed items
4. Use `useMemo` for expensive calculations

```typescript
const itemGeometry = useMemo(() => {
  return createItemGeometry(item.parameters);
}, [item.parameters]);
```

---

## 5. User Experience Design

### 5.1 Layout Mode vs. Single Item Mode

**Two Modes:**

1. **Layout Mode (New):**
   - 3D canvas with baseplate
   - Add/position multiple items
   - Edit selected item parameters
   - Full scene management

2. **Single Item Mode (Current):**
   - Focus on one item
   - Full parameter editing
   - Generate single STL
   - Keep existing workflow

**Mode Switching:**
- Toggle between modes
- Layout mode can generate individual STLs
- Single item mode can add to layout

### 5.2 Interaction Patterns

**Adding Items:**
1. Click item in palette
2. Click on grid to place
3. OR drag from palette to grid

**Selecting Items:**
- Click item in 3D view
- OR click item in scene tree
- Visual highlight on selection

**Editing Items:**
- Select item
- Parameter panel appears
- Changes update 3D in real-time

**Moving Items:**
- Drag selected item on grid
- OR use arrow keys
- Grid snapping during move

**Deleting Items:**
- Select item
- Press Delete key
- OR click delete button

### 5.3 Visual Feedback

**Selection:**
- Outline highlight
- Slightly elevated
- Color change

**Hover:**
- Subtle highlight
- Cursor change
- Tooltip with item info

**Invalid Placement:**
- Red outline
- Prevent placement
- Error message

**Grid Snapping:**
- Visual grid highlight
- Snap indicator
- Ghost preview

---

## 6. Implementation Details

### 6.1 Component Structure

```typescript
// Main layout page
<LayoutPage>
  <LayoutToolbar />
  <div className="grid grid-cols-3">
    <ItemPalette />
    <LayoutCanvas>
      <GridfinityGrid />
      <BaseplateMesh />
      {items.map(item => (
        <ItemMesh key={item.id} item={item} />
      ))}
      <CameraControls />
    </LayoutCanvas>
    <ItemProperties />
  </div>
</LayoutPage>
```

### 6.2 Key Components

#### LayoutCanvas.tsx
```typescript
export function LayoutCanvas() {
  const scene = useAtomValue(sceneAtom);
  
  return (
    <Canvas camera={{ position: [0, 100, 100], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} />
      <GridfinityGrid size={scene.baseplate.gridSize} />
      <BaseplateMesh parameters={scene.baseplate.parameters} />
      {scene.items.map(item => (
        <ItemMesh key={item.id} item={item} />
      ))}
      <OrbitControls />
    </Canvas>
  );
}
```

#### ItemMesh.tsx
```typescript
interface ItemMeshProps {
  item: GridfinityItem;
  onSelect?: (id: string) => void;
}

export function ItemMesh({ item, onSelect }: ItemMeshProps) {
  const [hovered, setHovered] = useState(false);
  const selected = useAtomValue(selectedItemAtom) === item.id;
  
  const geometry = useMemo(() => 
    createItemGeometry(item.type, item.parameters),
    [item.type, item.parameters]
  );
  
  const position = gridToWorld(item.position[0], item.position[1]);
  
  return (
    <mesh
      position={position}
      rotation={[0, item.rotation * Math.PI / 180, 0]}
      geometry={geometry}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={() => onSelect?.(item.id)}
    >
      <meshStandardMaterial
        color={selected ? '#3b82f6' : hovered ? '#60a5fa' : '#94a3b8'}
        opacity={selected ? 1 : 0.8}
      />
    </mesh>
  );
}
```

### 6.3 State Management Example

```typescript
// atoms.ts
import { atom } from 'jotai';

export const sceneAtom = atom<GridfinityScene>({
  baseplate: {
    type: 'baseplate',
    parameters: DEFAULT_BASEPLATE_PARAMS,
    gridSize: [4, 4],
  },
  items: [],
});

export const selectedItemAtom = atom<string | null>(null);

// Derived atoms
export const selectedItemAtom = atom(
  (get) => {
    const scene = get(sceneAtom);
    const selectedId = get(selectedItemIdAtom);
    return scene.items.find(item => item.id === selectedId) || null;
  }
);

// Actions
export const addItemAtom = atom(
  null,
  (get, set, item: Omit<GridfinityItem, 'id'>) => {
    const scene = get(sceneAtom);
    const newItem: GridfinityItem = {
      ...item,
      id: generateId(),
      selected: false,
    };
    set(sceneAtom, {
      ...scene,
      items: [...scene.items, newItem],
    });
  }
);
```

---

## 7. Risk Assessment & Mitigation

### 7.1 Technical Risks

**Risk: Performance with many items**
- Mitigation: LOD, instancing, culling
- Monitoring: FPS tracking, performance profiling

**Risk: Complex geometry calculations**
- Mitigation: Web Workers, memoization, simplification
- Monitoring: Calculation time tracking

**Risk: Browser compatibility**
- Mitigation: Progressive enhancement, feature detection
- Testing: Multiple browsers, devices

### 7.2 UX Risks

**Risk: Learning curve**
- Mitigation: Tutorial, tooltips, help system
- Testing: User testing, feedback

**Risk: Parameter editing complexity**
- Mitigation: Clear UI, progressive disclosure
- Testing: Usability testing

### 7.3 Integration Risks

**Risk: Breaking existing functionality**
- Mitigation: Feature flags, gradual rollout
- Testing: Comprehensive testing

---

## 8. Success Metrics

### 8.1 Technical Metrics
- 3D preview renders at 60fps with 20+ items
- Parameter updates complete in <100ms
- Scene save/load completes in <500ms
- Memory usage stays under 200MB

### 8.2 User Metrics
- Users can create a layout in <5 minutes
- 80% of users successfully place 3+ items
- User satisfaction >4/5
- Feature adoption >60%

---

## 9. Future Enhancements

### Phase 8+ (Future)
1. **Advanced Visualization:**
   - Full OpenSCAD detail rendering (optional)
   - Material preview
   - Lighting simulation

2. **Collaboration:**
   - Share scenes
   - Collaborative editing
   - Comments/annotations

3. **Optimization:**
   - Automatic layout optimization
   - Space utilization analysis
   - Print time estimation

4. **Export Options:**
   - Assembly instructions
   - Shopping list
   - Print queue management

---

## 10. Implementation Timeline

**Total Duration: 16 weeks (~4 months)**

- **Phase 1:** Foundation (2 weeks)
- **Phase 2:** Baseplate Rendering (2 weeks)
- **Phase 3:** Item Rendering (3 weeks)
- **Phase 4:** Interactive Placement (3 weeks)
- **Phase 5:** Parameter Editing Integration (2 weeks)
- **Phase 6:** Scene Management (2 weeks)
- **Phase 7:** STL Generation Integration (2 weeks)

**Milestones:**
- Week 2: Basic 3D canvas working
- Week 4: Baseplate renders correctly
- Week 7: All item types render
- Week 10: Interactive placement works
- Week 12: Parameter editing integrated
- Week 14: Scene management complete
- Week 16: Full feature set complete

---

## 11. Next Steps

1. **Review and Approve Plan**
   - Review with team
   - Get stakeholder approval
   - Adjust timeline if needed

2. **Setup Development Environment**
   - Install dependencies
   - Create component structure
   - Set up development workflow

3. **Begin Phase 1**
   - Start with 3D canvas setup
   - Create basic grid visualization
   - Establish coordinate system

4. **Iterate and Test**
   - Regular testing
   - User feedback
   - Performance monitoring

---

## 12. References

- [gridfinity_base_planner](https://github.com/N-Argyle/gridfinity_base_planner) - Reference implementation
- [React Three Fiber Documentation](https://docs.pmnd.rs/react-three-fiber)
- [Three.js Documentation](https://threejs.org/docs)
- [@react-three/drei](https://github.com/pmndrs/drei)
- [Jotai Documentation](https://jotai.org)

---

**Status:** Ready for Implementation  
**Last Updated:** 2024

