/**
 * ScreenViews.test.ts
 *
 * The assembled screens: joist steps the model and then the view each frame, so the view must
 * not step the model again; no slider speaks markup; and each startup preset opens with
 * readable flux labels.
 */

import { enableAssert } from "scenerystack/assert";
import { StringProperty } from "scenerystack/axon";
import { TickLabelSet } from "scenerystack/bamboo";
import { type Node, RichText, Text } from "scenerystack/scenery";
import { NumberControl } from "scenerystack/scenery-phet";
import { ScreenSummaryContent } from "scenerystack/sim";
import { Tandem } from "scenerystack/tandem";
import { describe, expect, it } from "vitest";
import ExtrasolarPlanetsColors from "../src/ExtrasolarPlanetsColors.js";
import { TRANSIT_PRESETS } from "../src/ExtrasolarPlanetsConstants.js";
import { ExtrasolarPlanetsPreferencesModel } from "../src/preferences/ExtrasolarPlanetsPreferencesModel.js";
import { RadialVelocityScreen } from "../src/radial-velocity/RadialVelocityScreen.js";
import { TransitModel } from "../src/transit/model/TransitModel.js";
import { TransitScreen } from "../src/transit/TransitScreen.js";
import { TransitChartNode } from "../src/transit/view/TransitChartNode.js";

function findAll<T extends Node>(node: Node, type: abstract new (...args: never[]) => T): T[] {
  return [...(node instanceof type ? [node] : []), ...node.children.flatMap((child) => findAll(child, type))];
}

/** Whether a node is visible within a view. (joist hides the view itself until its screen is selected.) */
function isShown(node: Node | null, view: Node): boolean {
  return node === null || node === view || (node.visible && isShown(node.getParent(), view));
}

/** The live paragraph of the screen summary. */
function currentDetails(view: Node): string {
  return findAll(view, ScreenSummaryContent)
    .flatMap((summary) => summary.getSubtreeNodes())
    .map((node) => node.accessibleParagraph ?? node.innerContent ?? "")
    .filter((text) => /host star/i.test(text))
    .join(" ");
}

enableAssert(); // so that an invalid option or Property dependency fails here, as in the sim

const preferences = new ExtrasolarPlanetsPreferencesModel();

const SCREENS = [RadialVelocityScreen, TransitScreen].map((ScreenClass) => {
  const screen = new ScreenClass(preferences, {
    name: new StringProperty(ScreenClass.name),
    tandem: Tandem.OPT_OUT,
    backgroundColorProperty: ExtrasolarPlanetsColors.backgroundColorProperty,
  });
  screen.initializeModel();
  screen.initializeView(new StringProperty("Sim"), new StringProperty("Sim"), 2, false);
  return { name: ScreenClass.name, model: screen.model, view: screen.view };
});

for (const { name, model, view } of SCREENS) {
  describe(name, () => {
    it("steps the model once per frame", () => {
      model.timer.isPlayingProperty.value = true;
      for (let i = 0; i < 60; i++) {
        model.step(1 / 60);
        view.step(1 / 60);
      }
      expect(model.timer.timeProperty.value).toBeCloseTo(1, 9);
      model.reset();
    });

    it("has no markup in any slider's spoken value", () => {
      const controls = findAll(view, NumberControl);
      expect(controls.length).toBeGreaterThan(5);
      for (const control of controls) {
        const { ariaValueText } = control.slider as unknown as { ariaValueText: string };
        expect(ariaValueText).toBeTruthy();
        expect(ariaValueText).not.toContain("<");
      }
    });

    it("leaves calculated results out of the panel and the spoken summary when they are turned off", () => {
      const readouts = () =>
        findAll(view, RichText).filter((text) => /period|amplitude|Eclipse/i.test(text.string) && isShown(text, view))
          .length;
      const numbers = () => /\d/.test(currentDetails(view).replace(/[OBAFGKM]\d/, ""));
      const shown = readouts();
      expect(shown).toBeGreaterThanOrEqual(2);
      expect(numbers()).toBe(true);
      preferences.readoutsVisibleProperty.value = false;
      expect(readouts()).toBe(shown - (name === "TransitScreen" ? 3 : 2));
      expect(numbers()).toBe(false);
      expect(currentDetails(view)).toContain("hidden");
      preferences.reset();
      expect(readouts()).toBe(shown);
      expect(numbers()).toBe(true);
    });
  });
}

describe("TransitChartNode flux labels", () => {
  it("are distinct for every startup preset", () => {
    for (const preset of TRANSIT_PRESETS) {
      const chart = new TransitChartNode(new TransitModel(preset));
      const labels = findAll(chart, TickLabelSet)
        .map((set) => findAll(set, Text).map((text) => text.string))
        .find((strings) => strings.some((text) => text.startsWith("1.0")));
      expect(labels?.length, preset.name).toBeGreaterThan(2);
      expect(new Set(labels).size, `${preset.name}: ${labels?.join(", ")}`).toBe(labels?.length);
    }
  });
});
