/**
 * manual-stepping.test.ts
 *
 * The animation: how long an orbit or a sweep of the transit window takes, that playing
 * keeps the transiting planet in view, and that the step button advances one paused frame.
 */

import { Range } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { TRANSIT_PRESETS } from "../src/ExtrasolarPlanetsConstants.js";
import { RadialVelocityModel } from "../src/radial-velocity/model/RadialVelocityModel.js";
import { unwrapPhaseIntoWindow } from "../src/transit/model/EclipseGeometry.js";
import { TransitModel } from "../src/transit/model/TransitModel.js";

const FRAME = 1 / 60;

describe("RadialVelocityModel", () => {
  it("advances one paused frame without starting playback, wrapping the orbit", () => {
    const model = new RadialVelocityModel();
    model.phaseProperty.value = 0.9999;
    model.animationSpeedProperty.value = 0.001;
    model.step(FRAME);
    expect(model.phaseProperty.value).toBe(0.9999);
    model.step(FRAME, true);
    expect(model.phaseProperty.value).toBeCloseTo(0.9999 + FRAME - 1, 12);
    expect(model.timer.timeProperty.value).toBeCloseTo(FRAME, 12);
    expect(model.timer.isPlayingProperty.value).toBe(false);
  });

  it("completes half an orbit per second at the default speed, as in Flash", () => {
    const model = new RadialVelocityModel();
    model.timer.isPlayingProperty.value = true;
    for (let i = 0; i < 60; i++) {
      model.step(FRAME);
    }
    expect(model.phaseProperty.value).toBeCloseTo(0.5, 9);
  });
});

describe("TransitModel", () => {
  it("advances one paused frame without starting playback, wrapping the window", () => {
    const model = new TransitModel();
    model.windowPhaseProperty.value = 0.9999;
    model.animationSpeedProperty.value = 0.001;
    model.step(FRAME);
    expect(model.windowPhaseProperty.value).toBe(0.9999);
    model.step(FRAME, true);
    expect(model.windowPhaseProperty.value).toBeCloseTo(0.9999 + FRAME - 1, 12);
    expect(model.timer.timeProperty.value).toBeCloseTo(FRAME, 12);
    expect(model.timer.isPlayingProperty.value).toBe(false);
  });

  it("sweeps the window in 5 s at the default speed", () => {
    const model = new TransitModel();
    model.windowPhaseProperty.value = 0;
    model.timer.isPlayingProperty.value = true;
    for (let i = 0; i < 150; i++) {
      model.step(FRAME);
    }
    expect(model.windowPhaseProperty.value).toBeCloseTo(0.5, 9);
  });

  it("keeps the planet inside the displayed window while playing, for every preset", () => {
    for (const preset of TRANSIT_PRESETS) {
      const model = new TransitModel();
      model.windowPhaseProperty.value = 0.013;
      model.presetProperty.value = preset;
      model.timer.isPlayingProperty.value = true;
      for (let i = 0; i < 400; i++) {
        model.step(FRAME);
        const window = model.chartPhaseWindowProperty.value;
        expect(
          unwrapPhaseIntoWindow(model.phaseProperty.value, new Range(window.min - 1e-9, window.max + 1e-9)),
          preset.name,
        ).not.toBeNull();
      }
    }
  });
});
