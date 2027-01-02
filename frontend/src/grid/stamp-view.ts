/** @file Draws one cycle as stamps that wrap to the width of the card. */

import type { ChartDay, Cycle } from "../chart/index.ts";
import { Dates } from "../shared/dates.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";
import { CycleText } from "./cycle-text.ts";

/** Draws every day of a cycle, recorded or not, and reports which one is pressed. */
export class StampView {
  readonly #dates: DateText;
  readonly #today: string;
  readonly #select: (date: string) => void;

  constructor(dates: DateText, today: string, select: (date: string) => void) {
    this.#dates = dates;
    this.#today = today;
    this.#select = select;
  }

  /** Return a cycle's days up to its last one. */
  render(
    cycle: Cycle,
    last: string,
    selected: string | undefined,
  ): HTMLElement {
    const recorded = new Map(cycle.days.map((day) => [day.date, day]));
    const count = Math.max(0, Dates.between(cycle.start, last) + 1);
    return Elements.styled(
      "div",
      "stamps",
      ...Array.from({ length: count }, (_, index) => {
        const date = Dates.add(cycle.start, index);
        return this.#day(
          date,
          index + 1,
          recorded.get(date),
          date === selected,
        );
      }),
    );
  }

  /** Return one day with its marks. */
  #day(
    date: string,
    cycleDay: number,
    day: ChartDay | undefined,
    isSelected: boolean,
  ): HTMLElement {
    const label =
      day === undefined
        ? [this.#dates.long(date), "not recorded"]
        : CycleText.day(day, this.#dates);
    return Elements.html(
      "button",
      {
        properties: {
          className: day === undefined ? "tile empty" : "tile",
          title: label.join("\n"),
        },
        attributes: {
          "aria-label": label.join(", "),
          "aria-pressed": String(isSelected),
        },
        on: {
          click: () => {
            this.#select(date);
          },
        },
      },
      Elements.html("span", {}, String(cycleDay)),
      Elements.styled(
        "span",
        `stamp ${day?.stamp ?? "none"}`,
        day === undefined
          ? date === this.#today
            ? ""
            : "!"
          : StampView.#marks(day),
      ),
      Elements.styled("span", "muted", this.#dates.short(date)),
    );
  }

  /** Return the baby, the Peak or count mark, and a sign for notes. */
  static #marks(day: ChartDay): string {
    const baby = day.stamp?.endsWith("_baby") === true ? "👶" : "";
    return `${baby}${day.peak}${day.notes === "" ? "" : "✎"}`;
  }
}
