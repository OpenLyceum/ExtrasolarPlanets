# Extrasolar Planets — Implementation Notes

Developer-facing notes on the architecture. Educator-facing physics are in [model.md](./model.md).

## Architecture

Two independent screens, each a standard `Screen<Model, ScreenView>` pairing. Screens share no model
state (no root model; slider values do not carry between screens); they share physics helpers,
themed panels, strings and colors.

```
src/ExtrasolarPlanetsConstants.ts   Flash physics constants, slider ranges/defaults, both preset tables
src/common/                         pure physics (no SceneryStack imports except TimeModel):
                                    OrbitalMechanics, StarProperties, RandomUtils, Projection3D, TimeModel
src/common/view/                    chartUtils, createNumberControl, createPhaseControl, createChartTitles,
                                    formatSignificant, presetName, StarPropertiesNode
src/radial-velocity/                RadialVelocityModel; view: chart, OrbitViewsNode, control panel
src/transit/                        TransitModel + EclipseGeometry (pure Flash Lightcurve port);
                                    view: chart, TransitVisualizationNode, control panel
src/preferences/                    startup query parameters (rvPreset, transitPreset) and the readouts preference
```

**Layout** (1024×618): top row is a square visualization (sized to the chart height), then the
chart (`CHART_VIEW_WIDTH` × `CHART_VIEW_HEIGHT`, 420 × 230, with axis titles from
`createChartTitles`); a full-width `ExtrasolarPlanetsPanel` control strip below; along the bottom,
`TimeControlNode`, the phase slider (`createPhaseControl`) and Reset All.

### RadialVelocityModel

| Category | Properties |
|---|---|
| Orbital controls | `planetMassProperty`, `starMassProperty`, `semimajorAxisProperty`, `eccentricityProperty`, `inclinationProperty`, `longitudeProperty` (ω) |
| Measurement | `noiseProperty`, `numberOfMeasurementsProperty` |
| View toggles | `showTheoreticalCurveProperty`, `showSimulatedMeasurementsProperty`, `showMultipleViewsProperty` |
| Animation | `timer: TimeModel`, `phaseProperty`, `animationSpeedProperty` |
| Preset | `presetProperty` → `applyPreset()`; `presetModifiedProperty`, `restorePreset()` |
| Derived | `starPropertiesProperty`, `periodSecondsProperty`, `periodDaysProperty`, `amplitudeProperty`, `centerVelocityProperty`, `theoreticalCurveProperty`, `measurementsProperty` |

`step(dt)`: `timer.step(dt)`; if playing, `phase += animationSpeed × dt × 1000`, wrapped mod 1. The
speed is in phase per millisecond, as in Flash (`DoAction_3.as` multiplies it by `getTimer()`
differences): 2 s per orbit by default. joist calls the model's `step` once per frame, so the
ScreenViews must not call it again.

### TransitModel and EclipseGeometry

Same orbital/measurement and preset pattern plus `planetRadiusProperty`. Assembles a `TransitSystem`; derived:
`eclipseIntervalProperty`, `eclipseDepthProperty`, `eclipseDurationHoursProperty`,
`chartPhaseWindowProperty`, `fluxCurveProperty`, `measurementsProperty`.

Key `EclipseGeometry` exports: `blackbodyVisualFactor`, `circleCircleOverlapArea`,
`normalizedFluxAtPhase`, `findEclipseInterval`, `eclipseDepth`, `transitPhaseWindow`. Window bounds
are unwrapped (`min` may be negative, `max` may exceed 1); `unwrapPhaseIntoWindow` maps an orbital
phase into them.

`windowPhaseProperty` (0–1 across the window) is what the phase slider and the animation change, and
`phaseProperty` is derived from it and the window. So the planet and the cursor never leave the
displayed window, and mid-transit stays mid-transit when a slider or preset moves the window. Playing
sweeps the window and starts again at its left edge: `windowPhase += animationSpeed × dt × 1000`. The
Flash transit simulator had a phase slider but no animation, so this rate (5 s per sweep by default)
is the port's own.

Presets: `RADIAL_VELOCITY_PRESETS` (7) and `TRANSIT_PRESETS` (11), in `ExtrasolarPlanetsConstants.ts`.

## Key design decisions

1. **Flash fidelity over textbook physics** for the RV *a₁* = (Mp/M★)·a and the orbit-view mass
   ratio, *G* = 6.673×10⁻¹¹, and the two Jupiter masses (`RV_M_JUP_KG` vs `TRANSIT_M_JUP_KG`). Do not
   "fix" or unify them without deciding to depart from the port.
2. **Measurements via `Multilink` + mutable `Property`**, not `DerivedProperty`, so the random scatter
   stays put until a physics input, the noise or the count changes (a `DerivedProperty` would redraw
   on every recomputation).
3. **Preset `lazyLink`** on construction, so applying Option A at start-up is a no-op; slider edits
   do not sync the combo box backwards. They enable the Restore Preset button (the Flash **set**
   button) through `presetModifiedProperty`, since choosing the current preset again changes nothing.
4. **`longitudeProperty` = ω**: NAAP/Flash naming kept in the UI ("Longitude").
5. **Pure physics in `common/` and `EclipseGeometry.ts`**, with no SceneryStack imports, so it is
   unit-tested directly; `polarGaussian(mean, stdDev, nextDouble?)` takes an injectable generator
   (production passes `dotRandom`).
6. **Slider scales follow Flash.** Eight Flash sliders are `scalingMode = "logarithmic"` (checked
   against the SWFs in `../Baseline/Astronomy/astroUNL/naap/esp/animations/`): RV planet mass,
   semimajor axis, noise and measurement count; Transit planet mass, planet radius, semimajor axis
   and noise. `createNumberControl({ logarithmic: true })` drives a log₁₀ proxy (snapping to
   0.01 decade) and rounds a dragged value to the readout's figures (`significantFigures`, the
   Flash "significant digits"); a preset's value is kept unrounded. The rest are linear.
7. **Chart y-range leaves ±3σ** (`CHART_NOISE_MARGIN_SIGMAS`) so the scatter is not clipped; with
   measurements hidden it uses `RV_NO_MEASUREMENTS_NOISE` (0, where Flash has 0.1 m/s, so that an
   Earth-mass planet's curve still fills the view) or the Flash
   `TRANSIT_NO_MEASUREMENTS_NOISE` (10⁻⁵). The 3σ multiplier is a reconstruction, not read from
   the SWF. A curve that is exactly flat gets at least the fallback window (±12 m/s, ±1 % flux).
   The noise and measurement-count controls are disabled while measurements are hidden.
8. **Tick helpers are defensive.** `chartUtils.niceStep` treats non-finite or non-positive spans
   as 1, `formatTickValue` renders non-finite values as an em dash and normalizes −0, and
   `applyChartRescale` widens tick spacing before expanding the range (or narrows the range before
   tightening spacing) so extreme presets cannot produce thousands of tick labels.
9. **Nothing is created at runtime.** Models, views and their `DerivedProperty` / `Multilink` links
   live for the sim, so those classes have no `dispose()`; only `TimeModel.dispose()` exists.

## Query parameters

Declared in `src/preferences/extrasolarPlanetsQueryParameters.ts`. The presets are startup-only and
have no Preferences control because each screen already has a preset combo box. `readouts` is a
preference (Preferences → Simulation), because the play area has no control for it: it applies at
once on both screens and Reset All leaves it alone. Text that states a calculated result, spoken or
shown, must follow `readoutsVisibleProperty`.

| Parameter | Type | Default | Effect |
|---|---|---|---|
| `rvPreset` | integer 1–7 | 1 | Radial Velocity starts on that preset (its number in the combo box). |
| `transitPreset` | integer 1–11 | 1 | Transit starts on that preset, e.g. `6` = HD 209458 b. |
| `readouts` | boolean | `true` | Shows the calculated period, velocity amplitude, transit depth and duration. |

Each `*Screen.ts` looks the number up in `RADIAL_VELOCITY_PRESETS` / `TRANSIT_PRESETS` and passes
the preset to the model constructor. The model applies it and then makes it the initial value of
`presetProperty` and of the preset's parameter Properties, so Reset All returns to the linked
preset, not to Option A. Out-of-range values warn and fall back to 1.

## Drawing conventions

Earth is towards +z on both screens. The RV Side View (x, z) puts Earth at the top under a "To
Earth" arrow, so a star moving down it is receding (positive RV). The transit view draws the planet
over the star only when `planetInFront` (the same test the flux uses) is true; at superior
conjunction it is behind the star. The Orbit Views node keeps its ellipses while the phase moves
and redraws hidden views only when they are shown.

## Flash sources

`npm run decompile` (`scripts/decompile-flash.ts`) runs JPEXS FFDec on the Flash sources under
`../Baseline/Astronomy/flash-animations/` into the gitignored `NAAP/decompiled/`; `-- --setup`
downloads FFDec (needs Java). Use it to check a ported constant or formula before changing it.

## Accessibility

Units shown with `<sub>` markup have spoken patterns under `a11y.values` (`accessibleValuePatterns` in
`createNumberControl`), so a slider's `aria-valuetext` never contains tags.

Context responses (`a11y.*.responses`): choosing or restoring a preset announces its name with the period and
*K* (RV) or the transit it gives (Transit); on the Transit screen a slider change that makes the
transit start or stop announces it. A preset sets its parameters one at a time, so the Transit view
skips the start/stop response while `TransitModel.isApplyingPreset` is true and describes only the
final state.

## Testing

| File | Covers |
|---|---|
| `OrbitalMechanics.test.ts` | Kepler period, anomalies, *K*, center velocity |
| `EclipseGeometry.test.ts` | Overlap, HD 209458 b geometry |
| `StarProperties.test.ts` | Sun, M dwarf, spectral table |
| `RandomUtils.test.ts` | `polarGaussian` statistics |
| `Projection3D.test.ts` | Rotations, `orbitalPlanePosition` |
| `Presets.test.ts` | Preset + reset on both models; restoring a modified preset; startup preset and reset back to it, including mid-transit; `isApplyingPreset`; depth current when the transit starts/stops |
| `TimeModel.test.ts` | Play/pause/reset |
| `manual-stepping.test.ts` | Animation rates; planet stays in the transit window; paused step button advances one frame |
| `ScreenViews.test.ts` | Model stepped once per frame; no markup in spoken slider values; distinct flux labels for every startup preset |
| `chartUtils.test.ts` | Chart y-range (±kσ noise margin) and non-finite tick guards |
| `formatSignificant.test.ts` | Significant-figure readouts |
| `createNumberControl.test.ts` | Logarithmic proxy, rounding, range ends, unrounded presets |
| `TransitVisualizationNode.test.ts` | Planet in front of the star at transit, behind it at superior conjunction |
| `OrbitViewsNode.test.ts` | Ellipses kept while the phase moves; hidden views redrawn only when shown |
| `memory-leak.test.ts` | `TimeModel` dispose + GC |

Full derived curves end-to-end and the ScreenView layout are exercised only by the fuzz test
(`tests/fuzz/fuzz.spec.ts`).
