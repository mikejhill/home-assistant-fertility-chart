/** @file The Cycle Trends card: cycle numbers over time. */

import { ChartCard } from "../card/index.ts";
import type { CycleSummary } from "../chart/index.ts";
import { Elements } from "../shared/elements.ts";
import { BarChart } from "./bar-chart.ts";

const RANGES = [
  [12, "Last 12"],
  [24, "Last 24"],
  [Infinity, "All"],
] as const;

const KEYS = [
  ["before", "Through Final Peak Day"],
  ["after", "Days Post Peak"],
  ["whole", "No Peak Recorded"],
] as const;

const COLUMNS = [
  "Start",
  "Days",
  "Menses Days",
  "Intercourse",
  "Peak Days",
  "Final Peak Day",
  "Days Post Peak",
] as const;

/** Shows recent cycles as bars and as a table. */
export class TrendsCard extends ChartCard {
  protected readonly defaultTitle = "Cycle Trends";
  #cycles: readonly CycleSummary[] = [];
  #count: number = RANGES[0][0];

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
      TrendsCard.#legend(),
      ...(shown.length === 0 ? [] : [this.#table(shown)]),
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

  /** Return the bars and the text about the chosen one. */
  #plot(shown: readonly CycleSummary[]): readonly HTMLElement[] {
    const tip = Elements.styled("p", "tip small", "Select a bar for details");
    tip.ariaLive = "polite";
    const chart = new BarChart(
      this.dates,
      (cycle) => this.#describe(cycle),
      (description) => {
        tip.textContent = description;
      },
    );
    return [tip, chart.render(shown.toReversed())];
  }

  /** Return a cycle's numbers as a sentence. */
  #describe(cycle: CycleSummary): string {
    const parts = [
      `${this.dates.long(cycle.start)}: ${String(cycle.length)} days`,
    ];
    if (cycle.final_peak_day !== null)
      parts.push(
        `final peak day ${String(cycle.final_peak_day)}`,
        `${String(cycle.days_post_peak)} days post peak`,
      );
    if (cycle === this.#cycles[0]) parts.push("still in progress");
    return parts.join(", ");
  }

  /** Return the meaning of every color. */
  static #legend(): HTMLElement {
    return Elements.styled(
      "div",
      "row small keys",
      ...KEYS.map(([key, label]) =>
        Elements.html("span", {}, Elements.styled("span", `key ${key}`), label),
      ),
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
          row("th", COLUMNS),
          ...shown.map((cycle) =>
            row("td", [
              this.dates.format(cycle.start, {
                year: "numeric",
                month: "short",
                day: "numeric",
              }),
              cycle.length,
              cycle.menses_days,
              cycle.intercourse_count,
              cycle.peak_days,
              cycle.final_peak_day,
              cycle.days_post_peak,
            ]),
          ),
        ),
      ),
    );
  }
}
