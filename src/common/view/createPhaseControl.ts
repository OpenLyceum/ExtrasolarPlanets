/**
 * createPhaseControl.ts
 *
 * The one-row phase slider under each screen's control panel, as in the Flash
 * simulators: it moves the planet and the chart cursor by hand. Using it pauses
 * the animation, which would otherwise carry the thumb away.
 *
 * The slider moves a 0–1 position; the readout shows the orbital phase there. On
 * the Radial Velocity screen the two are the same. On the Transit screen the
 * position runs across the light curve's window, and the readout matches the
 * chart's phase axis.
 */

import type { NumberProperty, Property, TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, toFixed } from "scenerystack/dot";
import { combineOptions } from "scenerystack/phet-core";
import { HBox, type Node } from "scenerystack/scenery";
import { NumberControl, type NumberControlOptions } from "scenerystack/scenery-phet";
import ExtrasolarPlanetsColors from "../../ExtrasolarPlanetsColors.js";
import { FLAT_ARROW_BUTTON_OPTIONS } from "../ExtrasolarPlanetsButtonOptions.js";

type PhaseControlOptions = {
  readonly titleProperty: TReadOnlyProperty<string>;
  /** What the slider moves, 0–1. */
  readonly positionProperty: NumberProperty;
  /** What the readout shows. */
  readonly phaseProperty: TReadOnlyProperty<number>;
  readonly decimalPlaces: number;
  /** Set to false when the student takes hold of the slider. */
  readonly isPlayingProperty: Property<boolean>;
  readonly accessibleHelpText: TReadOnlyProperty<string>;
};

/** Arrow-button step and snap interval, as a fraction of the slider's length. */
const POSITION_DELTA = 0.005;
const TRACK_SIZE = new Dimension2(220, 3);

export function createPhaseControl(options: PhaseControlOptions): NumberControl {
  const { positionProperty, phaseProperty } = options;
  const formatPhase = (): string => toFixed(phaseProperty.value, options.decimalPlaces);

  return new NumberControl(
    options.titleProperty,
    positionProperty,
    positionProperty.range,
    combineOptions<NumberControlOptions>(
      {
        delta: POSITION_DELTA,
        accessibleName: options.titleProperty,
        accessibleHelpText: options.accessibleHelpText,
        startCallback: () => {
          options.isPlayingProperty.value = false;
        },
        // On the screen background, not a panel, so it takes the color of the chart titles.
        titleNodeOptions: { fill: ExtrasolarPlanetsColors.chartTickColorProperty, maxWidth: 80 },
        numberDisplayOptions: {
          textOptions: { fill: ExtrasolarPlanetsColors.textColorProperty },
          numberFormatter: formatPhase,
          numberFormatterDependencies: [phaseProperty],
        },
        sliderOptions: {
          trackSize: TRACK_SIZE,
          pdomCreateAriaValueText: formatPhase,
          // The slider's own Property is already a dependency, and may not be listed again.
          pdomDependencies: phaseProperty === positionProperty ? [] : [phaseProperty],
        },
        layoutFunction: (titleNode, numberDisplay, slider, decrementButton, incrementButton): Node =>
          new HBox({
            spacing: 8,
            children: [titleNode, decrementButton, slider, incrementButton, numberDisplay].filter(
              (node): node is NonNullable<typeof node> => node !== null,
            ),
          }),
      },
      FLAT_ARROW_BUTTON_OPTIONS,
    ),
  );
}
