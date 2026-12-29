/**
 * RadialVelocityScreenView.ts
 *
 * The top-level view for the Radial Velocity screen.
 *
 * Layout (within layoutBounds 1024×618) — arranged to mirror the NAAP Flash
 * simulator:
 *   - orbit views (top-left; a single 2-D orbit, or a 2×2 grid of side / earth /
 *     2-D / 3-D perspectives when "show multiple views" is on)
 *   - radial-velocity chart (top-right)
 *   - grouped control panel (bottom, spanning the width: presets / planet / orbit
 *     / star / measurements)
 *   - time control (play/pause/step, beneath the orbit views)
 *   - phase slider (beneath the control panel, right of the time control)
 *   - Reset All button (bottom-right)
 *
 * joist steps the model once per frame, and everything here listens to the model,
 * so the view has no step() of its own.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { Node, Rectangle } from "scenerystack/scenery";
import { ResetAllButton, TimeControlNode } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import {
  FLAT_RESET_ALL_BUTTON_OPTIONS,
  FLAT_TIME_CONTROL_NODE_OPTIONS,
} from "../../common/ExtrasolarPlanetsButtonOptions.js";
import { createPhaseControl } from "../../common/view/createPhaseControl.js";
import { formatSignificant } from "../../common/view/formatSignificant.js";
import { presetNameText } from "../../common/view/presetName.js";
import ExtrasolarPlanetsColors from "../../ExtrasolarPlanetsColors.js";
import { SCREEN_VIEW_MARGIN } from "../../ExtrasolarPlanetsConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { RadialVelocityModel } from "../model/RadialVelocityModel.js";
import { OrbitViewsNode } from "./OrbitViewsNode.js";
import { RadialVelocityChartNode } from "./RadialVelocityChartNode.js";
import { RadialVelocityControlPanel } from "./RadialVelocityControlPanel.js";
import { RadialVelocityScreenSummaryContent } from "./RadialVelocityScreenSummaryContent.js";

export type RadialVelocityScreenViewOptions = ScreenViewOptions;

/** Decimals of the phase readout. */
const PHASE_DECIMAL_PLACES = 3;

export class RadialVelocityScreenView extends ScreenView {
  public constructor(
    model: RadialVelocityModel,
    readoutsVisibleProperty: TReadOnlyProperty<boolean>,
    providedOptions?: RadialVelocityScreenViewOptions,
  ) {
    // ── Accessibility: screen summary ───────────────────────────────────────────
    const options = optionize<RadialVelocityScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      {
        screenSummaryContent: new RadialVelocityScreenSummaryContent(model, readoutsVisibleProperty),
      },
      providedOptions,
    );
    super(options);

    // ── Background ────────────────────────────────────────────────────────────
    const backgroundRect = new Rectangle(0, 0, this.layoutBounds.width, this.layoutBounds.height, {
      fill: ExtrasolarPlanetsColors.backgroundColorProperty,
    });
    this.addChild(backgroundRect);

    // Combo-box list parent — created here (passed into the control panel below)
    // but added as the LAST child so its dropdown overlays every panel.
    const comboBoxListParent = new Node();

    // ── Top row: visualization (left) + chart (right) ───────────────────────────
    // Matches the NAAP Flash arrangement: the orbit views sit on the left and the
    // radial-velocity plot on the right, side by side at the top of the screen.
    const chartNode = new RadialVelocityChartNode(model);
    const vizSize = chartNode.height; // square orbit views, sized to the chart height
    const topGap = 18;
    const topRowWidth = vizSize + topGap + chartNode.width;
    const topRowLeft = (this.layoutBounds.width - topRowWidth) / 2;
    const topY = SCREEN_VIEW_MARGIN;

    const orbitViews = new OrbitViewsNode(model, vizSize, vizSize);
    orbitViews.left = topRowLeft;
    orbitViews.top = topY;
    this.addChild(orbitViews);

    chartNode.left = topRowLeft + vizSize + topGap;
    chartNode.top = topY;
    this.addChild(chartNode);

    // ── Bottom: grouped control panel spanning the screen width ─────────────────
    const controlPanel = new RadialVelocityControlPanel(model, comboBoxListParent, readoutsVisibleProperty);
    const bottomStripHeight = 44; // room for the time control + Reset All below
    const panelTop = orbitViews.bottom + 10;
    const panelMaxHeight = this.layoutBounds.maxY - SCREEN_VIEW_MARGIN - bottomStripHeight - panelTop;
    const panelMaxWidth = this.layoutBounds.width - 2 * SCREEN_VIEW_MARGIN;
    const panelScale = Math.min(1, panelMaxWidth / controlPanel.width, panelMaxHeight / controlPanel.height);
    controlPanel.setScaleMagnitude(panelScale);
    controlPanel.centerX = this.layoutBounds.centerX;
    controlPanel.top = panelTop;
    this.addChild(controlPanel);

    // ── Time control (play/pause/step) — beneath the visualization ──────────────
    const timeControlNode = new TimeControlNode(model.timer.isPlayingProperty, {
      tandem: this.tandem.createTandem("timeControlNode"),
      ...FLAT_TIME_CONTROL_NODE_OPTIONS,
      playPauseStepButtonOptions: {
        ...FLAT_TIME_CONTROL_NODE_OPTIONS.playPauseStepButtonOptions,
        stepForwardButtonOptions: {
          ...FLAT_TIME_CONTROL_NODE_OPTIONS.playPauseStepButtonOptions.stepForwardButtonOptions,
          listener: () => model.step(1 / 60, true),
        },
      },
    });
    timeControlNode.centerX = orbitViews.centerX;
    timeControlNode.bottom = this.layoutBounds.maxY - SCREEN_VIEW_MARGIN;
    this.addChild(timeControlNode);

    // ── Phase slider — moves the planet and the chart cursor by hand ─────────────
    const phaseControl = createPhaseControl({
      titleProperty: StringManager.getInstance().getRadialVelocityStrings().controls.phaseStringProperty,
      positionProperty: model.phaseProperty,
      phaseProperty: model.phaseProperty,
      decimalPlaces: PHASE_DECIMAL_PLACES,
      isPlayingProperty: model.timer.isPlayingProperty,
      accessibleHelpText: StringManager.getInstance().getRadialVelocityA11yStrings().helpText.phaseStringProperty,
    });
    phaseControl.boundsProperty.link(() => {
      phaseControl.centerX = chartNode.centerX;
      phaseControl.centerY = timeControlNode.centerY;
    });
    this.addChild(phaseControl);

    // ── Reset All button ──────────────────────────────────────────────────────
    const resetAllButton = new ResetAllButton({
      listener: () => {
        model.reset();
        this.reset();
      },
      right: this.layoutBounds.maxX - SCREEN_VIEW_MARGIN,
      bottom: this.layoutBounds.maxY - SCREEN_VIEW_MARGIN,
      ...FLAT_RESET_ALL_BUTTON_OPTIONS,
    });
    this.addChild(resetAllButton);

    // ── Accessibility: keyboard / reading traversal order ───────────────────────
    this.addChild(
      new Node({
        pdomOrder: [...controlPanel.controlsInOrder, timeControlNode, phaseControl, resetAllButton],
      }),
    );

    // Combo-box dropdown overlay (kept on top of all panels).
    this.addChild(comboBoxListParent);

    // ── Accessibility: context responses ────────────────────────────────────────
    // The model applies a preset before this listener runs, so the readouts are already final.
    const responses = StringManager.getInstance().getRadialVelocityA11yStrings().responses;
    const describePreset = (): void => {
      const pattern = readoutsVisibleProperty.value
        ? responses.presetAppliedPatternStringProperty
        : responses.presetAppliedHiddenPatternStringProperty;
      this.addAccessibleResponse(
        StringUtils.fillIn(pattern.value, {
          preset: presetNameText(model.presetProperty.value.name),
          period: formatSignificant(model.periodDaysProperty.value),
          amplitude: formatSignificant(model.amplitudeProperty.value),
        }),
      );
    };
    model.presetProperty.lazyLink(describePreset);
    controlPanel.restorePresetButton.addListener(describePreset); // runs after the button's own listener
  }

  public reset(): void {
    // No view-side mutable state to reset yet (orbit views listen to the model).
  }
}
