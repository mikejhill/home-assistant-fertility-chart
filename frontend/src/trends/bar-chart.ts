/** @file Draws cycle lengths as bars, split at the final peak day. */

import type { CycleSummary } from "../chart/index.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";

const HEIGHT = 200;
const TOP = 10;
const STEP = 26;
const BAR = 16;

/** Draws bars and reports which cycle is chosen. */
export class BarChart {
  readonly #dates: DateText;
  readonly #describe: (cycle: CycleSummary) => string;
  readonly #choose: (description: string) => void;

  constructor(
    dates: DateText,
    describe: (cycle: CycleSummary) => string,
    choose: (description: string) => void,
  ) {
    this.#dates = dates;
    this.#describe = describe;
    this.#choose = choose;
  }

  /** Return the bars for cycles in time order, beside an axis that does not scroll. */
  render(cycles: readonly CycleSummary[]): HTMLElement {
    const longest = Math.max(...cycles.map((cycle) => cycle.length));
    const top = Math.ceil(longest / 10) * 10;
    const height = HEIGHT + 34;
    const width = cycles.length * STEP + 4;
    const axis = Elements.svg("svg", {
      width: 26,
      height,
      "aria-hidden": "true",
    });
    const bars = Elements.svg("svg", {
      width,
      height,
      role: "group",
      "aria-label": "Days per cycle",
    });
    for (let tick = 0; tick <= top; tick += top > 50 ? 20 : 10) {
      const y = BarChart.#y(tick, top);
      bars.append(
        Elements.svg("line", {
          x1: 0,
          x2: width,
          y1: y,
          y2: y,
          stroke: "var(--divider-color)",
        }),
      );
      axis.append(
        Elements.svg(
          "text",
          { x: 20, y: y + 4, "text-anchor": "end" },
          String(tick),
        ),
      );
    }
    for (const [index, cycle] of cycles.entries()) {
      bars.append(this.#bar(cycle, index * STEP + 5, top));
      if (index % 2 === 0) bars.append(this.#label(cycle, index * STEP + 13));
    }
    return Elements.styled(
      "div",
      "plot",
      axis,
      Elements.styled("div", "scroll", bars),
    );
  }

  /** Return the height at which a number of days is drawn. */
  static #y(days: number, top: number): number {
    return TOP + HEIGHT * (1 - days / top);
  }

  /** Return one cycle's bar, with a target as wide as its column. */
  #bar(cycle: CycleSummary, x: number, top: number): SVGElement {
    const part = (from: number, to: number, name: string): SVGElement => {
      const y = BarChart.#y(to, top);
      const height = Math.max(BarChart.#y(from, top) - y - 1, 0);
      return Elements.svg("rect", {
        x,
        y,
        width: BAR,
        height,
        rx: 2,
        class: name,
      });
    };
    const peak = cycle.final_peak_day;
    const description = this.#describe(cycle);
    const group = Elements.svg(
      "g",
      { tabindex: 0, role: "img", "aria-label": description },
      Elements.svg("rect", {
        x: x - 5,
        y: 0,
        width: STEP,
        height: HEIGHT + 10,
        fill: "transparent",
      }),
      ...(peak === null
        ? [part(0, cycle.length, "whole")]
        : [part(0, peak, "before"), part(peak, cycle.length, "after")]),
    );
    for (const event of ["pointerenter", "click", "focus"])
      group.addEventListener(event, () => {
        this.#choose(description);
      });
    return group;
  }

  /** Return a cycle's month under its bar. */
  #label(cycle: CycleSummary, x: number): SVGElement {
    return Elements.svg(
      "text",
      { x, y: HEIGHT + 26, "text-anchor": "middle" },
      this.#dates.format(cycle.start, { month: "numeric", year: "2-digit" }),
    );
  }
}
