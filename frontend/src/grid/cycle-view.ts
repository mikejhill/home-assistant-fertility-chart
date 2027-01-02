/** @file Draws one cycle as a table with a column of codes for every day. */

import { DAY_TYPES } from "../chart/index.ts";
import type { ChartDay, Cycle, Overview } from "../chart/index.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";
import { CycleText } from "./cycle-text.ts";

const ROWS = [
  "Day",
  "Date",
  "Stamp",
  "Mucus",
  "How Often",
  "Bleeding",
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

  /** Return a cycle's recorded days. */
  render(cycle: Cycle, selected: string | undefined): HTMLElement {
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
    return grid;
  }

  /** Return one day as a column that can be pressed. */
  #day(day: ChartDay, isSelected: boolean): HTMLElement {
    const stamp = day.stamp ?? "none";
    const color = this.#colors === "stamps" ? stamp : (day.day_type ?? "none");
    const label = CycleText.day(
      day,
      this.#dates,
      this.#colors === "stamps" || day.day_type === null
        ? []
        : [DAY_TYPES[day.day_type]],
    );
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
