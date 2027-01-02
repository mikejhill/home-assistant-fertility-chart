/** @file What the chart says about today: fertility, menses, and concerns. */

import type { Outlook } from "../chart/index.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";

/** Shows the outlook in words, with where each part comes from. */
export class OutlookPanel {
  /** Return the panel, or nothing before the first cycle. */
  static render(outlook: Outlook, dates: DateText): readonly HTMLElement[] {
    if (outlook.fertility_text === null) return [];
    return [
      Elements.styled(
        "div",
        "outlook",
        OutlookPanel.#line("Today", outlook.fertility_text),
        OutlookPanel.#line("Next Menses", OutlookPanel.#menses(outlook, dates)),
        ...outlook.concerns.map(({ text }) =>
          OutlookPanel.#line("Ask About", text),
        ),
      ),
    ];
  }

  /** Return a label with its text. */
  static #line(label: string, text: string): HTMLElement {
    return Elements.html(
      "div",
      {},
      Elements.styled("span", "muted", `${label}: `),
      text,
    );
  }

  /** Return the estimate and what it rests on. */
  static #menses({ menses }: Outlook, dates: DateText): string {
    if (menses === null) return "no estimate before three finished cycles";
    const day = (iso: string): string =>
      dates.format(iso, { weekday: "short", month: "short", day: "numeric" });
    const range =
      menses.earliest === menses.latest
        ? day(menses.earliest)
        : `${day(menses.earliest)} to ${day(menses.latest)}`;
    const basis = menses.from_peak ? "time after Peak" : "length";
    return `${range} (estimate from the ${basis} of ${String(menses.cycles)} recent cycles)`;
  }
}
