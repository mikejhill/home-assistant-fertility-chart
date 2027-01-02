/** @file The last two weeks as a row of days, done or missing. */

import { STAMPS } from "../chart/index.ts";
import type { ChartDay, Cycle } from "../chart/index.ts";
import { Dates } from "../shared/dates.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";

const DAYS = 14;

/** What the strip shows and reports. */
interface StripView {
  readonly cycles: readonly Cycle[];
  readonly today: string;
  readonly selected: string;
  readonly dates: DateText;
  readonly select: (date: string) => void;
}

/** Shows at a glance which days are recorded. */
export class DayStrip {
  /** Return the days up to today. Days before the first cycle are left out. */
  static render(view: StripView): HTMLElement {
    const recorded = new Map(
      view.cycles.flatMap((cycle) => cycle.days).map((day) => [day.date, day]),
    );
    const first = view.cycles.at(-1)?.start ?? view.today;
    const days = Array.from({ length: DAYS }, (_, index) =>
      Dates.add(view.today, index + 1 - DAYS),
    ).filter((date) => date >= first);
    const strip = Elements.styled(
      "div",
      "strip",
      ...days.map((date) => DayStrip.#day(view, date, recorded.get(date))),
    );
    strip.role = "group";
    strip.ariaLabel = "Recent Days";
    return strip;
  }

  /** Return one day. Its mark says whether it is done, so color never stands alone. */
  static #day(
    view: StripView,
    date: string,
    day: ChartDay | undefined,
  ): HTMLElement {
    const { dates, selected, today } = view;
    const open = date === today ? "open" : "missing";
    const status = day === undefined ? open : "done";
    const stamp = day?.stamp ?? "none";
    const meaning =
      stamp === "none" ? [] : [STAMPS[stamp].meaning.toLowerCase()];
    const spoken = status === "done" ? "recorded" : "not recorded";
    return Elements.html(
      "button",
      {
        properties: { className: `strip-day ${status}` },
        attributes: {
          "aria-label": [dates.long(date), spoken, ...meaning].join(", "),
          "aria-pressed": String(date === selected),
        },
        on: {
          click: () => {
            view.select(date);
          },
        },
      },
      Elements.styled(
        "span",
        "muted",
        dates.format(date, { weekday: "narrow" }),
      ),
      Elements.styled(
        "span",
        `mark ${stamp}`,
        { done: "✓", missing: "!", open: "" }[status],
      ),
      Elements.html("span", {}, dates.format(date, { day: "numeric" })),
    );
  }
}
