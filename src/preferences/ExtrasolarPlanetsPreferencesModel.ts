/**
 * ExtrasolarPlanetsPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Each preference Property takes its initial value from the
 * corresponding query parameter in extrasolarPlanetsQueryParameters. Reset All leaves
 * preferences alone. The other query parameters only preset play-area controls.
 */

import { BooleanProperty } from "scenerystack/axon";
import type { Tandem } from "scenerystack/tandem";
import ExtrasolarPlanetsNamespace from "../ExtrasolarPlanetsNamespace.js";
import extrasolarPlanetsQueryParameters from "./extrasolarPlanetsQueryParameters.js";

export class ExtrasolarPlanetsPreferencesModel {
  /** Whether calculated results (period, amplitude, transit depth and duration) are shown and spoken. */
  public readonly readoutsVisibleProperty: BooleanProperty;

  public constructor(tandem?: Tandem) {
    this.readoutsVisibleProperty = new BooleanProperty(extrasolarPlanetsQueryParameters.readouts, {
      ...(tandem && { tandem: tandem.createTandem("readoutsVisibleProperty") }),
    });
  }

  public reset(): void {
    this.readoutsVisibleProperty.reset();
  }
}

ExtrasolarPlanetsNamespace.register("ExtrasolarPlanetsPreferencesModel", ExtrasolarPlanetsPreferencesModel);
