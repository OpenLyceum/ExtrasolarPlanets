/**
 * createChartTitles.ts
 *
 * The title above a chart and its two axis titles, placed around a plotting area
 * of CHART_VIEW_WIDTH × CHART_VIEW_HEIGHT. Each stays centered on the plot when
 * the locale changes its text.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Node, Text } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import ExtrasolarPlanetsColors from "../../ExtrasolarPlanetsColors.js";
import { CHART_VIEW_HEIGHT, CHART_VIEW_WIDTH } from "../../ExtrasolarPlanetsConstants.js";

type ChartTitlesOptions = {
  readonly titleProperty: TReadOnlyProperty<string>;
  readonly xAxisProperty: TReadOnlyProperty<string>;
  readonly yAxisProperty: TReadOnlyProperty<string>;
  /** Position of the plotting area's top-left corner in the chart node. */
  readonly plotLeft: number;
  readonly plotTop: number;
};

const TITLE_FONT = new PhetFont(14);
const AXIS_TITLE_FONT = new PhetFont(12);
/** Distance (px) from the bottom of the plot to the x-axis title, past the tick labels. */
const X_TITLE_OFFSET = 22;

export function createChartTitles(options: ChartTitlesOptions): Node {
  const plotCenterX = options.plotLeft + CHART_VIEW_WIDTH / 2;
  const plotCenterY = options.plotTop + CHART_VIEW_HEIGHT / 2;
  const fill = ExtrasolarPlanetsColors.chartTickColorProperty;

  const title = new Text(options.titleProperty, { font: TITLE_FONT, fill, maxWidth: CHART_VIEW_WIDTH });
  const xTitle = new Text(options.xAxisProperty, { font: AXIS_TITLE_FONT, fill, maxWidth: CHART_VIEW_WIDTH });
  const yTitle = new Text(options.yAxisProperty, {
    font: AXIS_TITLE_FONT,
    fill,
    maxWidth: CHART_VIEW_HEIGHT,
    rotation: -Math.PI / 2,
  });

  title.localBoundsProperty.link(() => {
    title.centerX = plotCenterX;
    title.top = 0;
  });
  xTitle.localBoundsProperty.link(() => {
    xTitle.centerX = plotCenterX;
    xTitle.top = options.plotTop + CHART_VIEW_HEIGHT + X_TITLE_OFFSET;
  });
  yTitle.localBoundsProperty.link(() => {
    yTitle.left = 0;
    yTitle.centerY = plotCenterY;
  });

  return new Node({ children: [title, xTitle, yTitle] });
}
