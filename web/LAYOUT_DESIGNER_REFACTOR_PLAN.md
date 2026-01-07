# Layout Designer Refactor Plan

## Goals
- Align local layout designer UX/behavior with `gridfinity_base_planner`.
- Add unit toggle, printer-aware max printable grid, grid summary, camera overlay, transform gizmos, and print-batch coloring.
- Simplify forms and navbar while keeping existing item palette/param-driven bins.

## Scope (deliverables)
1) **Base dimensions flow**
   - Unit toggle (mm/in) shared by base width/depth.
   - Inputs ordered: width, depth, printer select, max printable grid (defaults from printer or 5×5).
   - Rename drawer size references to base; minimal helper text.
   - Base size snaps down to 0.5 units on blur; inputs stay editable while typing. Grid size derives from base (floored half-units) but grid edits don’t mutate base.
2) **Grid summary**
   - Use remote `calculateGridPlacements` to show placed grids + spacer summary.
   - Embed base vs grid vs difference inside summary; remove current Grid Info block.
3) **Camera controls overlay**
   - Overlay buttons: Reset, Top, Front + Base visibility toggle. Remove navbar “View”.
   - Keep Save Scene / Export / Clear in header.
4) **Grid coloring by print batches**
   - Color tiles by print batch when exceeding max printable grid; optional legend. Overlays sit above the grid; base remains neutral.
5) **Item placement parity**
   - TransformControls (translate XZ, rotate 90° snap); lock camera while active.
   - Snap to grid on release; update occupied map; deselect on canvas click.
   - When no selection, show item list instead of Item Properties; ItemProperties drops position/rotation inputs; keep parameter editor.
6) **Palette & add flow**
   - Keep current param-based palette; ensure add uses occupied-grid validation; start minimal SKUs.
7) **3D/render hygiene**
   - Reuse STL/texture loads, memoized materials; controlled shadows/fog; avoid per-frame state writes.

## Architecture decisions
- **State**: Extend `layout-state-separate` with measurement unit, base dimensions in mm, printer preset + maxGridX/Y, placement summary, selection-none state, base visibility flag. Keep jotai.
- **Logic**: Port remote `calculateGridPlacements` (mm → grids, maxGrid caps) plus spacer summary util.
- **UI**: Refactor `BaseDimensionsPanel` order; add `GridSummaryPanel`; camera overlay component inside canvas container; slim `LayoutToolbar` to actions only.
- **3D**: TransformControls for items; OrbitControls disabled during transforms; canvas background click clears selection; batch colors derived from placement result; base plane rendered from `baseSizeMm` at grid origin with neutral style.

## Work plan (sequenced)
1. **Data layer**
   - Add measurement unit + base width/depth (mm storage) atoms; printer preset to maxGrid defaults; placement summary atoms.
   - Port `calculateGridPlacements` + spacer summary util.
2. **UI refactor**
   - Rework Base Dimensions panel order/labels; default max printable grid from printer or 5×5.
   - Replace Grid Info with Grid Summary component (uses new util + base/grid/diff).
   - Navbar: remove View buttons; retain Save/Export/Clear.
3. **Camera overlay**
   - Add overlay with Reset/Top/Front; extend camera control atom; remove toolbar view toggles; ensure OrbitControls reacts.
4. **Grid coloring**
   - Map placements to batches; color tiles; add optional legend near summary.
5. **Interaction parity**
   - TransformControls for items (translate XZ, rotate 90° snap); lock camera while active; snap on end; occupied map validation.
   - Canvas click-to-deselect; ItemProperties swaps to item list when none selected; hide pos/rot inputs.
6. **Validation & polish**
   - Ensure unit conversions consistent; defaults 5×5 when no printer; performance check (shadows/fog/material memo).
   - Align base plane/grid origins; keep base neutral; keep batch colors on grid only; consider adding batch legend.

## Risks / mitigations
- **TransformControls overlap validation**: Re-run collision after snap; revert if invalid.
- **Unit conversion drift**: Single source of truth in mm; helper to display in current unit.
- **Batch coloring clarity**: Add legend + tooltip; keep palette consistent.

## Open questions
- Export format for layout config (scene + placements) and whether to mirror remote share-link flow.
- Do we need half-unit support for max printable grid inputs or keep integers only?

## Next steps (to resume)
- ✅ **Fixed**: Grid batch overlays - aligned overlays to grid origin/extent with improved visibility (opacity 0.35, emissive glow); overlays sit above grid at y=0.15, base remains neutral.
- ✅ **Fixed**: Base plane and grid alignment - base plane now correctly positioned at origin [0,0] extending to `baseSizeMm`; grid starts at [0,0] extending to `gridSize * 42mm`; both share the same origin.
- ✅ **Fixed**: Base toggle - already working correctly (toggles `layoutShowBaseAtom` visibility only, no camera reset).
- Item snapping: re-check TransformControls snapping for rotated items across all item types; maintain half-grid/whole-grid correctness and overlap validation.
- Palette items: tray and item holder should work through STLMesh component; verify API endpoint generates STLs correctly for these types if issues persist.
- Optional: add batch color legend near Grid Summary for clarity.
