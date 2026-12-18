# Calculation contract — version 1

Written before the UI. Internal length unit: centimetres; 1 inch = 2.54 cm exactly. Inputs are finite bounded numbers. Up to three windows, at most 50 full-width cuts. No fractional-width splitting or optimisation. This is an original geometric model, not a reproduction of a workroom method.

## Width and construction

For each window, C is total coverage, f is fullness, and p is 1 (single) or 2 (equal pair). The requested flat finished width per panel is T = C × f / p. Returns and overlap, if needed, must already be included in coverage according to the chosen making method. No heading style presets are implied.

With usable roll width W, outer hem consumption h at each outside edge, joining seam consumption s per sewn edge, n full widths yield F(n) = nW − 2s(n−1) − 2h. Choose the smallest positive integer n such that F(n) >= T. Require W > 2s and W > 2h. Full widths are retained, so F can exceed T. Display achieved flat width and achieved fullness; the maker must accept that excess. No longitudinal trimming or splits are implied.

Each piece's construction length L = finished drop + top consumption + bottom consumption. Top/bottom values are the full cloth consumed, not a single fold depth. Construction cuts do not include match gaps, optional reserve or purchase rounding.

## Continuous roll and pattern phase

Roll zero is a user-marked motif datum on the actual cloth, before any cuts. The chosen finished-top phase q is measured down from that datum modulo full repeat R. It is a measurement, not image recognition. Usable cloth before datum zero is outside the model. All windows use the same finished-top phase; room-line or bottom alignment is not supported. Raw start phase = (finished-top phase − top allowance) mod R.

For straight repeats every width has finished-top phase q. For a conventional half-drop with compatible full-width side edges, alternate q, q+R/2 modulo R within each panel. Restart at q for each separate panel. This assumes seam-compatible half-drop cloth; a numerical phase check cannot establish real-world horizontal edge compatibility or motif centring. Half-drop remains awaiting practitioner verification.

Cut in window, panel, then width order. Starting at cursor c (initially 0), desired raw phase d, set gap = (d − (c mod R)) mod R, start = c+gap, end = start+L. Move cursor to end. No R for plain cloth: gap=0 and no phase is applicable. Adjacent half-drop widths must have finished-top phases differing by R/2 modulo R. This method directly schedules construction-length rectangles and gaps; it does not round every rectangle to a whole repeat or claim minimum waste.

## Buying

Cut total = sum L. Gap total = sum gaps, including the initial alignment gap. Roll consumption = final end = cut total + gap total. Add purchase reserve once after the final cut. Round that sum upward to the configured selling increment once. Rounding surplus is separate from cutting gaps and side-width surplus. Nothing after the final cut is assigned to a piece. No generic percentage is added.

Floating comparisons use a tiny relative epsilon to avoid phantom gaps or purchase increments at exact boundaries. Values in output tables have up to three decimals; calculations retain full precision. Round/measure conservatively on actual cloth. Diagrams are schematic, never scale cutting templates.

## Bounds and exclusions

Centimetre limits: usable width 10–1000; coverage/drop >0 to 2000; hems/seams/top/bottom 0–100; repeat >0 to 1000 for patterned cloth; reserve 0–1000; selling increment >0 to 100. Fullness 1–4. Plain repeat is zero. Fullness is a planning input, not a heading-system recommendation. Invalid, blank or non-finite inputs stop calculation. Unsupported constructions must be rejected by a required scope confirmation.

No mixed rolls/lots, horizontal motif centring, unusual horizontal repeats, engineered placement prints, railroaded cloth, remnants, irregular nesting, fractional widths, blinds or wallpaper. Cloth direction is never rotated. Shrinkage, faults, and squaring need independently chosen reserve or prepared measurements. No professional accuracy certification is claimed.
