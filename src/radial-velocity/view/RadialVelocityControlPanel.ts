/**
 * RadialVelocityControlPanel.ts
 *
 * The Radial Velocity screen's control panel: orbital + measurement sliders,
 * the three view-toggle checkboxes, the derived star-property readout, and the
 * system-period / amplitude readouts, and the preset combo box.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { HBox, type Node, RichText, Text, VBox } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import { Checkbox, ComboBox, type ComboBoxItem, TextPushButton } from "scenerystack/sun";
import { FLAT_PUSH_BUTTON_OPTIONS } from "../../common/ExtrasolarPlanetsButtonOptions.js";
import { ExtrasolarPlanetsPanel } from "../../common/ExtrasolarPlanetsPanel.js";
import { createNumberControl } from "../../common/view/createNumberControl.js";
import { formatSignificant } from "../../common/view/formatSignificant.js";
import { createPresetNameProperty } from "../../common/view/presetName.js";
import { StarPropertiesNode } from "../../common/view/StarPropertiesNode.js";
import ExtrasolarPlanetsColors from "../../ExtrasolarPlanetsColors.js";
import {
  RADIAL_VELOCITY_PRESETS,
  type RadialVelocityPreset,
  RV_ANIMATION_SPEED_RANGE,
  RV_ECCENTRICITY_RANGE,
  RV_INCLINATION_RANGE,
  RV_LONGITUDE_RANGE,
  RV_NOISE_RANGE,
  RV_NUMBER_OF_MEASUREMENTS_RANGE,
  RV_PLANET_MASS_RANGE,
  RV_SEMIMAJOR_AXIS_RANGE,
  RV_STAR_MASS_RANGE,
} from "../../ExtrasolarPlanetsConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { RadialVelocityModel } from "../model/RadialVelocityModel.js";

export class RadialVelocityControlPanel extends ExtrasolarPlanetsPanel {
  /** The interactive nodes, in tab order, for the ScreenView's pdomOrder. */
  public readonly controlsInOrder: Node[];
  /** Sets the sliders back to the selected preset; enabled once one of them has moved away from it. */
  public readonly restorePresetButton: TextPushButton;

  public constructor(
    model: RadialVelocityModel,
    listParent: Node,
    readoutsVisibleProperty: TReadOnlyProperty<boolean>,
  ) {
    const strings = StringManager.getInstance().getRadialVelocityStrings();
    const units = StringManager.getInstance().getUnitStrings();
    const presetStrings = StringManager.getInstance().getPresetStrings();
    const controls = strings.controls;
    const valueStrings = StringManager.getInstance().getA11yStrings().values;
    const a11yStrings = StringManager.getInstance().getRadialVelocityA11yStrings();

    // ── Preset combo box (selects a whole parameter set) ────────────────────────
    const presetItems: ComboBoxItem<RadialVelocityPreset>[] = RADIAL_VELOCITY_PRESETS.map((preset) => ({
      value: preset,
      createNode: () =>
        new Text(createPresetNameProperty(preset.name), {
          font: new PhetFont(13),
          fill: ExtrasolarPlanetsColors.textColorProperty,
        }),
      accessibleName: createPresetNameProperty(preset.name),
    }));
    const presetComboBox = new ComboBox(model.presetProperty, presetItems, listParent, {
      accessibleName: a11yStrings.controls.presetStringProperty,
      accessibleHelpText: a11yStrings.helpText.presetStringProperty,
      xMargin: 8,
      listPosition: "below",
    });

    const restorePresetButton = new TextPushButton(presetStrings.restoreStringProperty, {
      ...FLAT_PUSH_BUTTON_OPTIONS,
      font: new PhetFont(13),
      maxTextWidth: 150,
      enabledProperty: model.presetModifiedProperty,
      accessibleHelpText: a11yStrings.helpText.restorePresetStringProperty,
      listener: () => model.restorePreset(),
    });

    const planetMassControl = createNumberControl(
      controls.planetMassStringProperty,
      model.planetMassProperty,
      RV_PLANET_MASS_RANGE,
      {
        unitsProperty: units.mJupiterStringProperty,
        logarithmic: true,
        significantFigures: 3,
        accessibleValuePatterns: {
          one: valueStrings.oneJupiterMassPatternStringProperty,
          other: valueStrings.jupiterMassesPatternStringProperty,
        },
        accessibleHelpText: a11yStrings.helpText.planetMassStringProperty,
      },
    );
    const semimajorAxisControl = createNumberControl(
      controls.semimajorAxisStringProperty,
      model.semimajorAxisProperty,
      RV_SEMIMAJOR_AXIS_RANGE,
      {
        unitsProperty: units.auStringProperty,
        logarithmic: true,
        significantFigures: 3,
        accessibleHelpText: a11yStrings.helpText.semimajorAxisStringProperty,
      },
    );
    const eccentricityControl = createNumberControl(
      controls.eccentricityStringProperty,
      model.eccentricityProperty,
      RV_ECCENTRICITY_RANGE,
      { decimalPlaces: 2, delta: 0.01, accessibleHelpText: a11yStrings.helpText.eccentricityStringProperty },
    );
    const starMassControl = createNumberControl(
      controls.starMassStringProperty,
      model.starMassProperty,
      RV_STAR_MASS_RANGE,
      {
        unitsProperty: units.mSunStringProperty,
        decimalPlaces: 2,
        delta: 0.01,
        accessibleValuePatterns: {
          one: valueStrings.oneSunMassPatternStringProperty,
          other: valueStrings.sunMassesPatternStringProperty,
        },
        accessibleHelpText: a11yStrings.helpText.starMassStringProperty,
      },
    );
    const inclinationControl = createNumberControl(
      controls.inclinationStringProperty,
      model.inclinationProperty,
      RV_INCLINATION_RANGE,
      {
        unitsProperty: units.degreesStringProperty,
        decimalPlaces: 1,
        delta: 0.5,
        accessibleHelpText: a11yStrings.helpText.inclinationStringProperty,
      },
    );
    const longitudeControl = createNumberControl(
      controls.longitudeStringProperty,
      model.longitudeProperty,
      RV_LONGITUDE_RANGE,
      {
        unitsProperty: units.degreesStringProperty,
        decimalPlaces: 0,
        delta: 1,
        accessibleHelpText: a11yStrings.helpText.longitudeStringProperty,
      },
    );
    // As in Flash, these do nothing visible while the measurements are hidden, so they are disabled.
    const measurementControlOptions = { enabledProperty: model.showSimulatedMeasurementsProperty };
    const noiseControl = createNumberControl(controls.noiseStringProperty, model.noiseProperty, RV_NOISE_RANGE, {
      unitsProperty: units.metersPerSecondStringProperty,
      logarithmic: true,
      significantFigures: 2,
      accessibleHelpText: a11yStrings.helpText.noiseStringProperty,
      numberControlOptions: measurementControlOptions,
    });
    const numberControl = createNumberControl(
      controls.numberOfMeasurementsStringProperty,
      model.numberOfMeasurementsProperty,
      RV_NUMBER_OF_MEASUREMENTS_RANGE,
      {
        decimalPlaces: 0,
        logarithmic: true,
        accessibleHelpText: a11yStrings.helpText.numberOfMeasurementsStringProperty,
        numberControlOptions: measurementControlOptions,
      },
    );
    const animationSpeedControl = createNumberControl(
      controls.animationSpeedStringProperty,
      model.animationSpeedProperty,
      RV_ANIMATION_SPEED_RANGE,
      { decimalPlaces: 5, delta: 0.00005 },
    );

    const makeCheckbox = (
      property: typeof model.showTheoreticalCurveProperty,
      labelProperty: typeof controls.planetMassStringProperty,
      accessibleHelpText?: TReadOnlyProperty<string>,
    ): Checkbox =>
      new Checkbox(
        property,
        new RichText(labelProperty, { fill: ExtrasolarPlanetsColors.textColorProperty, font: new PhetFont(13) }),
        {
          accessibleName: labelProperty,
          ...(accessibleHelpText && { accessibleHelpText }),
          checkboxColor: ExtrasolarPlanetsColors.textColorProperty,
          checkboxColorBackground: ExtrasolarPlanetsColors.panelBackgroundColorProperty,
        },
      );

    const showCurveCheckbox = makeCheckbox(
      model.showTheoreticalCurveProperty,
      controls.showTheoreticalCurveStringProperty,
    );
    const showMeasurementsCheckbox = makeCheckbox(
      model.showSimulatedMeasurementsProperty,
      controls.showSimulatedMeasurementsStringProperty,
    );
    const showViewsCheckbox = makeCheckbox(
      model.showMultipleViewsProperty,
      controls.showMultipleViewsStringProperty,
      a11yStrings.helpText.showMultipleViewsStringProperty,
    );

    // ── Readouts ────────────────────────────────────────────────────────────────
    const starPropertiesNode = new StarPropertiesNode(
      model.starPropertiesProperty,
      strings.readouts.starTypePatternStringProperty,
    );
    const readoutOptions = {
      fill: ExtrasolarPlanetsColors.textColorProperty,
      font: new PhetFont(12),
      maxWidth: 170,
      visibleProperty: readoutsVisibleProperty,
    };
    const periodReadout = new RichText(
      new PatternStringProperty(strings.readouts.systemPeriodPatternStringProperty, {
        value: new DerivedProperty([model.periodDaysProperty], formatSignificant),
      }),
      readoutOptions,
    );
    const amplitudeReadout = new RichText(
      new PatternStringProperty(strings.readouts.amplitudePatternStringProperty, {
        value: new DerivedProperty([model.amplitudeProperty], formatSignificant),
      }),
      readoutOptions,
    );

    // ── Grouped columns: presets / planet / orbit / star / measurements ─────────
    // The controls are arranged side by side along the bottom of the screen
    // (matching the NAAP Flash layout) rather than in one tall panel.
    const groups = strings.groups;
    const groupTitle = (titleProperty: TReadOnlyProperty<string>): Text =>
      new Text(titleProperty, {
        font: new PhetFont({ size: 11, weight: "bold" }),
        fill: ExtrasolarPlanetsColors.textColorProperty,
      });
    const makeGroup = (titleProperty: TReadOnlyProperty<string>, children: Node[]): VBox =>
      new VBox({ align: "left", spacing: 7, children: [groupTitle(titleProperty), ...children] });

    const presetGroup = makeGroup(groups.presetStringProperty, [
      presetComboBox,
      restorePresetButton,
      animationSpeedControl,
    ]);
    const planetGroup = makeGroup(groups.planetStringProperty, [planetMassControl, eccentricityControl]);
    const orbitGroup = makeGroup(groups.orbitStringProperty, [
      semimajorAxisControl,
      inclinationControl,
      longitudeControl,
    ]);
    const starGroup = makeGroup(groups.starStringProperty, [starMassControl, periodReadout, amplitudeReadout]);
    const measurementsGroup = makeGroup(groups.measurementsStringProperty, [
      noiseControl,
      numberControl,
      showCurveCheckbox,
      showMeasurementsCheckbox,
      showViewsCheckbox,
    ]);

    const columns = new HBox({
      spacing: 18,
      align: "top",
      children: [presetGroup, planetGroup, orbitGroup, starGroup, measurementsGroup],
    });

    // The star-properties sentence spans the full panel width beneath the columns
    // (a narrower maxWidth scaled the ~700 px sentence down to unreadable ~5 px text).
    starPropertiesNode.maxWidth = columns.width;
    const content = new VBox({
      align: "left",
      spacing: 8,
      children: [columns, starPropertiesNode],
    });

    super(content);
    this.restorePresetButton = restorePresetButton;

    // Match visual column order: preset → restore → animation speed → planet → orbit → star → measurements.
    this.controlsInOrder = [
      presetComboBox,
      restorePresetButton,
      animationSpeedControl,
      planetMassControl,
      eccentricityControl,
      semimajorAxisControl,
      inclinationControl,
      longitudeControl,
      starMassControl,
      noiseControl,
      numberControl,
      showCurveCheckbox,
      showMeasurementsCheckbox,
      showViewsCheckbox,
    ];
  }
}
