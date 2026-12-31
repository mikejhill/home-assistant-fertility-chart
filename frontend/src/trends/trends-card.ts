/** @file The Cycle Trends card: cycle numbers over time. */

import { ChartCard } from "../card/index.ts";
import type { CycleSummary } from "../chart/index.ts";
import { Elements } from "../shared/elements.ts";
import { LineChart } from "./line-chart.ts";
import type { Series } from "./line-chart.ts";

const RANGES = [
  [12, "Last 12"],
  [24, "Last 24"],
  [Infinity, "All"],
] as const;

/** The lines, in the order of the colors that were checked to be told apart. */
const SERIES: readonly Series[] = [
  { key: "length", label: "Cycle Length" },
  { key: "menses_days", label: "Menses Days" },
  { key: "intercourse_count", label: "Intercourse" },
  { key: "peak_days", label: "Peak Days" },
  { key: "final_peak_day", label: "Final Peak Day" },
  { key: "days_post_peak", label: "Days Post Peak" },
];

/** Shows recent cycles as lines and as a table. */
export class TrendsCard extends ChartCard {
  protected readonly defaultTitle = "Cycle Trends";
  #cycles: readonly CycleSummary[] = [];
  #count: number = RANGES[0][0];
  readonly #hidden = new Set<Series["key"]>();

  /** Load the cycle summaries. */
  protected override async load(): Promise<void> {
    const { cycles } = await this.client.overview();
    this.#cycles = cycles;
    this.#render();
  }

  /** Draw the card, scrolled to the newest cycle. */
  #render(): void {
    const shown = this.#cycles
      .filter((cycle) => cycle.length > 0)
      .slice(0, this.#count);
    this.body.replaceChildren(
      this.heading(),
      this.#ranges(),
      ...(shown.length === 0
        ? [Elements.html("p", {}, "No cycles yet")]
        : this.#plot(shown)),
      ...(shown.length === 0 ? [] : [this.#legend(), this.#table(shown)]),
    );
    const scroll = this.body.querySelector(".scroll");
    if (scroll !== null) scroll.scrollLeft = scroll.scrollWidth;
  }

  /** Return the buttons that choose how many cycles to show. */
  #ranges(): HTMLElement {
    return Elements.styled(
      "div",
      "row",
      ...RANGES.map(([count, label]) =>
        Elements.button(
          label,
          () => {
            this.#count = count;
            this.#render();
          },
          { attributes: { "aria-pressed": String(this.#count === count) } },
        ),
      ),
    );
  }

  /** Return the lines and the text about the chosen cycle. */
  #plot(shown: readonly CycleSummary[]): readonly HTMLElement[] {
    const series = SERIES.filter(({ key }) => !this.#hidden.has(key));
    const tip = Elements.styled(
      "p",
      "tip small",
      "Point at a cycle for its numbers",
    );
    tip.ariaLive = "polite";
    const chart = new LineChart(this.dates, shown.toReversed(), (cycle) => {
      tip.textContent = this.#describe(cycle, series);
    });
    return [chart.render(series), tip];
  }

  /** Return a cycle's shown numbers as a sentence. */
  #describe(cycle: CycleSummary, series: readonly Series[]): string {
    const numbers = series.map(
      ({ key, label }) => `${label} ${String(cycle[key] ?? "–")}`,
    );
    const open = cycle === this.#cycles[0] ? ["still in progress"] : [];
    return `${this.dates.long(cycle.start)}: ${[...numbers, ...open].join(", ")}`;
  }

  /** Return a button for every line that shows or hides it. */
  #legend(): HTMLElement {
    return Elements.styled(
      "div",
      "row small",
      ...SERIES.map(({ key, label }) => {
        const button = Elements.button(
          label,
          () => {
            if (!this.#hidden.delete(key)) this.#hidden.add(key);
            this.#render();
          },
          {
            properties: { className: `series ${key}` },
            attributes: { "aria-pressed": String(!this.#hidden.has(key)) },
          },
        );
        button.prepend(Elements.styled("span", "swatch"));
        return button;
      }),
    );
  }

  /** Return the same numbers as a table. */
  #table(shown: readonly CycleSummary[]): HTMLElement {
    const row = (
      cell: "th" | "td",
      values: readonly (string | number | null)[],
    ): HTMLElement =>
      Elements.html(
        "tr",
        {},
        ...values.map((value) => Elements.html(cell, {}, String(value ?? "–"))),
      );
    return Elements.html(
      "details",
      {},
      Elements.html("summary", {}, "Show Table"),
      Elements.styled(
        "div",
        "scroll",
        Elements.html(
          "table",
          {},
          row("th", ["Start", ...SERIES.map(({ label }) => label)]),
          ...shown.map((cycle) =>
            row("td", [
              this.dates.format(cycle.start, {
                year: "numeric",
                month: "short",
                day: "numeric",
              }),
              ...SERIES.map(({ key }) => cycle[key]),
            ]),
          ),
        ),
      ),
    );
  }
}
