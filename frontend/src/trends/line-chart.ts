/** @file Draws a cycle's numbers as lines over time. */

import type { CycleSummary } from "../chart/index.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";

/** A line: the number it shows and its name. */
export interface Series {
  readonly key: Exclude<keyof CycleSummary, "start">;
  readonly label: string;
}

/** A cycle and where it lies between the edges, in percent. */
interface Point {
  readonly cycle: CycleSummary;
  readonly x: number;
}

/** The inner drawing uses these units and stretches; text and dots do not. */
const UNITS = 1000;
const TOP = 4;
const BOTTOM = 90;
const LABELS = 6;
const WIDTH_PER_CYCLE = 9;

/** How far each key moves the chosen cycle. */
const STEPS: ReadonlyMap<string, number> = new Map([
  ["ArrowLeft", -1],
  ["ArrowRight", 1],
]);

/** Draws the lines and reports which cycle is pointed at. */
export class LineChart {
  readonly #dates: DateText;
  readonly #points: readonly Point[];
  readonly #choose: (cycle: CycleSummary) => void;
  readonly #cursor = Elements.svg("line", {
    y1: `${String(TOP)}%`,
    y2: `${String(BOTTOM)}%`,
    class: "cursor",
    visibility: "hidden",
  });
  #chosen: number;

  /** Take the cycles in time order. */
  constructor(
    dates: DateText,
    cycles: readonly CycleSummary[],
    choose: (cycle: CycleSummary) => void,
  ) {
    this.#dates = dates;
    const days = cycles.map((cycle) => Date.parse(cycle.start));
    const first = Math.min(...days);
    const span = Math.max(...days) - first;
    this.#points = cycles.map((cycle, index) => ({
      cycle,
      x: span === 0 ? 50 : 4 + (92 * ((days[index] ?? first) - first)) / span,
    }));
    this.#choose = choose;
    this.#chosen = cycles.length;
  }

  /** Return the lines on one shared scale of days. */
  render(series: readonly Series[]): HTMLElement {
    const values = this.#points.flatMap(({ cycle }) =>
      series.map(({ key }) => cycle[key] ?? 0),
    );
    const top = Math.max(10, Math.ceil(Math.max(0, ...values) / 10) * 10);
    const chart = Elements.svg(
      "svg",
      {
        class: "lines",
        tabindex: 0,
        role: "application",
        "aria-label":
          "Cycle numbers over time. Use the arrow keys to move between cycles.",
        style: `min-width: ${String(this.#points.length * WIDTH_PER_CYCLE)}px`,
      },
      ...LineChart.#scale(top),
      ...this.#months(),
      this.#cursor,
      ...this.#lines(series, top),
      ...this.#dots(series, top),
    );
    chart.addEventListener("pointermove", (event) => {
      this.#point(event, chart);
    });
    chart.addEventListener("pointerdown", (event) => {
      this.#point(event, chart);
    });
    chart.addEventListener("keydown", (event) => {
      const step = STEPS.get(event.key);
      if (step === undefined) return;
      event.preventDefault();
      this.#move(this.#chosen + step);
    });
    return Elements.styled(
      "div",
      "scroll",
      Elements.styled("div", "plot wide", chart),
    );
  }

  /** Return the horizontal guides with their numbers of days. */
  static #scale(top: number): readonly SVGElement[] {
    const step = top > 50 ? 20 : 10;
    const ticks = Array.from(
      { length: Math.floor(top / step) + 1 },
      (_, index) => index * step,
    );
    return ticks.flatMap((tick) => {
      const y = `${String(LineChart.#y(tick, top))}%`;
      return [
        Elements.svg("line", {
          x1: 0,
          x2: "100%",
          y1: y,
          y2: y,
          stroke: "var(--divider-color)",
        }),
        Elements.svg("text", { x: 0, y, dy: -3 }, String(tick)),
      ];
    });
  }

  /** Return a few months under the lines. */
  #months(): readonly SVGElement[] {
    const every = Math.ceil(this.#points.length / LABELS);
    return this.#points.flatMap(({ cycle, x }, index) =>
      index % every === 0
        ? [
            Elements.svg(
              "text",
              {
                x: `${String(x)}%`,
                y: "98%",
                "text-anchor": "middle",
              },
              this.#dates.format(cycle.start, {
                month: "numeric",
                year: "2-digit",
              }),
            ),
          ]
        : [],
    );
  }

  /** Return every line, broken where a cycle has no number. */
  #lines(series: readonly Series[], top: number): readonly SVGElement[] {
    const lines = series.flatMap(({ key }) => {
      const runs: string[][] = [[]];
      for (const { cycle, x } of this.#points) {
        const value = cycle[key];
        if (value === null) runs.push([]);
        else
          runs
            .at(-1)
            ?.push(
              `${String(x * (UNITS / 100))},${String(LineChart.#y(value, top) * (UNITS / 100))}`,
            );
      }
      return runs
        .filter((run) => run.length > 1)
        .map((run) =>
          Elements.svg("polyline", { points: run.join(" "), class: key }),
        );
    });
    return [
      Elements.svg(
        "svg",
        {
          viewBox: `0 0 ${String(UNITS)} ${String(UNITS)}`,
          preserveAspectRatio: "none",
          width: "100%",
          height: "100%",
        },
        ...lines,
      ),
    ];
  }

  /** Return a dot for every number, so that one between two gaps still shows. */
  #dots(series: readonly Series[], top: number): readonly SVGElement[] {
    return series.flatMap(({ key }) =>
      this.#points.flatMap(({ cycle, x }) => {
        const value = cycle[key];
        if (value === null) return [];
        return [
          Elements.svg("circle", {
            cx: `${String(x)}%`,
            cy: `${String(LineChart.#y(value, top))}%`,
            r: 2.5,
            class: key,
          }),
        ];
      }),
    );
  }

  /** Return the height of a number of days, in percent from the top. */
  static #y(days: number, top: number): number {
    return BOTTOM - ((BOTTOM - TOP) * days) / top;
  }

  /** Choose the cycle nearest to the pointer. */
  #point(event: PointerEvent, chart: SVGElement): void {
    const box = chart.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * 100;
    const distances = this.#points.map(({ x }) => Math.abs(x - at));
    this.#move(distances.indexOf(Math.min(...distances)));
  }

  /** Choose a cycle, staying inside the chart. */
  #move(index: number): void {
    this.#chosen = Math.min(Math.max(index, 0), this.#points.length - 1);
    const point = this.#points[this.#chosen];
    if (point === undefined) return;
    const x = `${String(point.x)}%`;
    this.#cursor.setAttribute("x1", x);
    this.#cursor.setAttribute("x2", x);
    this.#cursor.setAttribute("visibility", "visible");
    this.#choose(point.cycle);
  }
}
