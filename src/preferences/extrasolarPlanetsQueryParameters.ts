/**
 * extrasolarPlanetsQueryParameters.ts
 *
 * Sim-specific startup query parameters. This is the single place where every
 * sim-specific query parameter is declared and documented. Public-facing
 * parameters (intended for end users / sharing links) must set `public: true`.
 *
 * ── How to add a query parameter ──────────────────────────────────────────────
 * 1. Add an entry below with a `type`, `defaultValue`, and (if user-facing)
 *    `public: true`. Add `isValidValue` to bound numeric ranges.
 * 2. If it should also be user-editable at runtime, surface it as a preference
 *    in ExtrasolarPlanetsPreferencesModel (initialize that Property from this query parameter).
 *
 * `rvPreset` and `transitPreset` are startup-only: each screen already has a preset combo
 * box, so they choose where the screen (and its Reset All) starts rather than
 * adding a Preferences control. `readouts` is the initial value of a preference.
 *
 * Usage: append e.g. `?transitPreset=6` to the sim URL to open the Transit
 * screen on HD 209458 b.
 */

import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import { RADIAL_VELOCITY_PRESETS, TRANSIT_PRESETS } from "../ExtrasolarPlanetsConstants.js";
import ExtrasolarPlanetsNamespace from "../ExtrasolarPlanetsNamespace.js";

const extrasolarPlanetsQueryParameters = QueryStringMachine.getAll({
  /**
   * The preset the Radial Velocity screen starts on, by its number in the preset
   * combo box (1 = Option A … 5–7 = HD 68988 b, HD 33564 b, HD 39091 b). Reset All
   * returns to it. A teacher can hand out a link that opens on a real planet's
   * wobble, or give each lab group a different option to analyse.
   */
  rvPreset: {
    type: "number",
    defaultValue: 1,
    public: true,
    isValidValue: (value: number) => Number.isInteger(value) && value >= 1 && value <= RADIAL_VELOCITY_PRESETS.length,
  },

  /**
   * The preset the Transit screen starts on, by its number in the preset combo
   * box (1 = Option A, 2 = Option B, 3–11 = real transiting planets such as
   * 6 = HD 209458 b and 9 = HD 189733 b). Reset All returns to it. Useful for a
   * link that opens on the planet a worksheet asks about.
   */
  transitPreset: {
    type: "number",
    defaultValue: 1,
    public: true,
    isValidValue: (value: number) => Number.isInteger(value) && value >= 1 && value <= TRANSIT_PRESETS.length,
  },
  /**
   * Whether the results the sim calculates are shown: orbital period, velocity
   * amplitude, transit depth and transit duration. On by default. Turn it off for
   * a lab in which students measure these on the graphs. Screen-reader text leaves
   * them out too. Also in Preferences → Simulation, since the play area has no
   * control for it.
   */
  readouts: {
    type: "boolean",
    defaultValue: true,
    public: true,
  },
});

ExtrasolarPlanetsNamespace.register("extrasolarPlanetsQueryParameters", extrasolarPlanetsQueryParameters);

// Log query parameters (for the console / PhET-iO).
logGlobal("phet.chipper.queryParameters");

export default extrasolarPlanetsQueryParameters;
