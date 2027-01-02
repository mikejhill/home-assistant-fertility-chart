/** @file Says in words what a cycle and its days show. */

import { Fields, STAMP_REASONS, STAMPS } from "../chart/index.ts";
import type { ChartDay, Cycle } from "../chart/index.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";

/** The words that both views of a cycle share. */
export class CycleText {
  /** Return the cycle's calculated numbers. */
  static stats(cycle: Cycle): HTMLElement {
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

  /** Return a day's date, stamp, and entries. */
  static day(
    day: ChartDay,
    dates: DateText,
    extra: readonly string[] = [],
  ): readonly string[] {
    return [
      dates.long(day.date),
      CycleText.stamp(day),
      ...extra,
      ...Fields.words(day),
    ];
  }

  /** Return a day's stamp and the rule behind it. */
  static stamp({ stamp, stamp_reason: reason }: ChartDay): string {
    if (stamp === null || reason === null) return "No stamp";
    return `${STAMPS[stamp].name} stamp (${STAMP_REASONS[reason]})`;
  }
}
