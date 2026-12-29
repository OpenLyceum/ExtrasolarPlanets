/**
 * ExtrasolarPlanetsPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Controls are bound to
 * ExtrasolarPlanetsPreferencesModel Properties (initial values from query parameters).
 */

import { RichText, Text, VBox } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import { Checkbox } from "scenerystack/sun";
import type { Tandem } from "scenerystack/tandem";
import ExtrasolarPlanetsColors from "../ExtrasolarPlanetsColors.js";
import { EXTRASOLAR_PLANETS_PREFERENCES_NODE_SETTINGS } from "../ExtrasolarPlanetsConstants.js";
import ExtrasolarPlanetsNamespace from "../ExtrasolarPlanetsNamespace.js";
import { StringManager } from "../i18n/StringManager.js";
import type { ExtrasolarPlanetsPreferencesModel } from "./ExtrasolarPlanetsPreferencesModel.js";

const SETTINGS = EXTRASOLAR_PLANETS_PREFERENCES_NODE_SETTINGS;

/** Preferences dialog content sits on a light background regardless of color profile. */
const PREFERENCES_TEXT_FILL = ExtrasolarPlanetsColors.controlSurfaceTextColorProperty;

export class ExtrasolarPlanetsPreferencesNode extends VBox {
  public constructor(preferencesModel: ExtrasolarPlanetsPreferencesModel, tandem?: Tandem) {
    const prefStrings = StringManager.getInstance().getPreferences();

    const header = new Text(prefStrings.titleStringProperty, {
      font: new PhetFont({ size: SETTINGS.HEADER_FONT_SIZE, weight: "bold" }),
      fill: PREFERENCES_TEXT_FILL,
    });

    const checkbox = new Checkbox(
      preferencesModel.readoutsVisibleProperty,
      new Text(prefStrings.readoutsStringProperty, {
        font: new PhetFont(SETTINGS.LABEL_FONT_SIZE),
        fill: PREFERENCES_TEXT_FILL,
        maxWidth: SETTINGS.DESCRIPTION_LINE_WRAP,
      }),
      {
        checkboxColor: PREFERENCES_TEXT_FILL,
        checkboxColorBackground: ExtrasolarPlanetsColors.controlSurfaceColorProperty,
        accessibleName: prefStrings.readoutsStringProperty,
        accessibleHelpText: prefStrings.readoutsDescriptionStringProperty,
        ...(tandem && { tandem: tandem.createTandem("readoutsCheckbox") }),
      },
    );

    const description = new RichText(prefStrings.readoutsDescriptionStringProperty, {
      font: new PhetFont(SETTINGS.DESCRIPTION_FONT_SIZE),
      fill: PREFERENCES_TEXT_FILL,
      lineWrap: SETTINGS.DESCRIPTION_LINE_WRAP,
    });

    super({
      align: "left",
      spacing: SETTINGS.SPACING,
      children: [header, checkbox, description],
    });
  }
}

ExtrasolarPlanetsNamespace.register("ExtrasolarPlanetsPreferencesNode", ExtrasolarPlanetsPreferencesNode);
