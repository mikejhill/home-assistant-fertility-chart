/** @file Draws one cycle as a row of colored days with its summary. */

import { DAY_TYPES, Fields, STAMP_REASONS, STAMPS } from "../chart/index.ts";
import type { ChartDay, Cycle, Overview } from "../chart/index.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";

const ROWS = [
  "Day",
  "Date",
  "Stamp",
  "Type",
  "Frequency",
  "Menses",
  "Pain",
  "Intercourse",
  "Peak",
  "Notes",
] as const;

/** Draws cycles, and reports which day is pressed. */
export class CycleView {
  readonly #dates: DateText;
  readonly #colors: Overview["colors"];
  readonly #select: (date: string) => void;

  constructor(
    dates: DateText,
    colors: Overview["colors"],
    select: (date: string) => void,
  ) {
    this.#dates = dates;
    this.#colors = colors;
    this.#select = select;
  }

  /** Return a cycle's heading, numbers, and days, followed by the editor when it is open. */
  render(
    cycle: Cycle,
    selected: string | undefined,
    editor: HTMLElement | null,
  ): HTMLElement {
    const grid = Elements.styled(
      "div",
      "grid",
      Elements.styled(
        "div",
        "labels",
        ...ROWS.map((row) => Elements.html("span", {}, row)),
      ),
      ...cycle.days.map((day) => this.#day(day, day.date === selected)),
    );
    grid.dataset["start"] = cycle.start;
    return Elements.styled(
      "section",
      "cycle",
      Elements.html("strong", {}, this.#dates.long(cycle.start)),
      CycleView.#stats(cycle),
      grid,
      cycle.days.some((day) => day.date === selected) ? editor : null,
    );
  }

  /** Return the cycle's calculated numbers. */
  static #stats(cycle: Cycle): HTMLElement {
    const stats: readonly (readonly [string, number | null])[] = [
      ["Days", cycle.length],
      ["Menses Days", cycle.menses_days],
      ["Intercourse", cycle.intercourse_count],
      ["Peak Days", cycle.peak_days],
      ["Final Peak Day", cycle.final_peak_day],
      ["Days Post Peak", cycle.days_post_peak],
    ];
    return Elements.styled(
      "div",
      "stats small muted",
      ...stats.map(([label, value]) =>
        Elements.html("span", {}, `${label}: ${String(value ?? "–")}`),
      ),
    );
  }

  /** Return a day's stamp and the rule behind it. */
  static #stampText({ stamp, stamp_reason: reason }: ChartDay): string {
    if (stamp === null || reason === null) return "No stamp";
    return `${STAMPS[stamp].name} stamp (${STAMP_REASONS[reason]})`;
  }

  /** Return one day as a column that can be pressed. */
  #day(day: ChartDay, isSelected: boolean): HTMLElement {
    const stamp = day.stamp ?? "none";
    const color = this.#colors === "stamps" ? stamp : (day.day_type ?? "none");
    const label = [
      this.#dates.long(day.date),
      CycleView.#stampText(day),
      ...(this.#colors === "stamps" || day.day_type === null
        ? []
        : [DAY_TYPES[day.day_type]]),
      ...Fields.filled(day),
    ];
    const codes = [
      day.type,
      day.frequency,
      day.menses,
      day.pain,
      day.intercourse,
      day.peak,
    ];
    return Elements.html(
      "button",
      {
        properties: { className: "day", title: label.join("\n") },
        attributes: {
          "aria-label": label.join(", "),
          "aria-pressed": String(isSelected),
        },
        on: {
          click: () => {
            this.#select(day.date);
          },
        },
      },
      Elements.styled("span", "muted", String(day.cycle_day)),
      Elements.html("span", {}, this.#dates.short(day.date)),
      Elements.styled(
        "span",
        `code ${stamp}`,
        stamp.endsWith("_baby") ? "👶" : "",
      ),
      ...codes.map((code) => Elements.styled("span", `code ${color}`, code)),
      Elements.html("span", {}, day.notes === "" ? "" : "✎"),
    );
  }
}
