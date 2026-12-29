/**
 * RadialVelocityScreen.ts
 *
 * The top-level Screen component for the Radial Velocity screen. It wires
 * together the model and view factories and passes screen-level options (name,
 * background color, tandem) to the parent Screen class.
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createRadialVelocityIcon } from "../common/ExtrasolarPlanetsScreenIcons.js";
import ExtrasolarPlanetsColors from "../ExtrasolarPlanetsColors.js";
import { RADIAL_VELOCITY_DEFAULT_PRESET, RADIAL_VELOCITY_PRESETS } from "../ExtrasolarPlanetsConstants.js";
import type { ExtrasolarPlanetsPreferencesModel } from "../preferences/ExtrasolarPlanetsPreferencesModel.js";
import extrasolarPlanetsQueryParameters from "../preferences/extrasolarPlanetsQueryParameters.js";
import { RadialVelocityModel } from "./model/RadialVelocityModel.js";
import { RadialVelocityKeyboardHelpContent } from "./view/RadialVelocityKeyboardHelpContent.js";
import { RadialVelocityScreenView } from "./view/RadialVelocityScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type RadialVelocityScreenOptions = ScreenOptions & { tandem: Tandem };

export class RadialVelocityScreen extends Screen<RadialVelocityModel, RadialVelocityScreenView> {
  public constructor(preferences: ExtrasolarPlanetsPreferencesModel, options: RadialVelocityScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () =>
        new RadialVelocityModel(
          RADIAL_VELOCITY_PRESETS[extrasolarPlanetsQueryParameters.rvPreset - 1] ?? RADIAL_VELOCITY_DEFAULT_PRESET,
        ),
      // View factory — receives the model instance
      (model) =>
        new RadialVelocityScreenView(model, preferences.readoutsVisibleProperty, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<RadialVelocityScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: ExtrasolarPlanetsColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new RadialVelocityKeyboardHelpContent(),
          homeScreenIcon: createRadialVelocityIcon(),
          navigationBarIcon: createRadialVelocityIcon(),
        },
        options,
      ),
    );
  }
}
