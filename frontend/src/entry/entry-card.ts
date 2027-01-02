/** @file The Daily Entry card: record a day and start cycles. */

import { ChartCard, Failure } from "../card/index.ts";
import type { Cycle, CycleSummary, Overview } from "../chart/index.ts";
import { DayEditor } from "../editor/index.ts";
import { Dates } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";
import { DayStrip } from "./day-strip.ts";
import { OutlookPanel } from "./outlook-panel.ts";

/** Two cycles cover the two weeks that the strip shows. */
const RECENT_CYCLES = 2;

/** What the card shows: the chart, the chosen day, and that day's cycle. */
interface View {
  readonly overview: Overview;
  readonly date: string;
  readonly cycle: CycleSummary | undefined;
  readonly recent: readonly Cycle[];
}

/** Shows one day at a time, starting with today. */
export class EntryCard extends ChartCard {
  protected readonly defaultTitle = "Daily Entry";
  readonly #editor = new DayEditor(this);
  #view: View | undefined;
  #isConfirming = false;
  #warning = "";

  /** Follow today, unless another day is open or has unsaved changes. */
  protected override async load(): Promise<void> {
    const [overview, page] = await Promise.all([
      this.client.overview(),
      this.client.newestCycles(RECENT_CYCLES),
    ]);
    const before = this.#view;
    const followsToday =
      before?.date === before?.overview.today && !this.#editor.isDirty;
    const date =
      before === undefined
        ? EntryCard.#firstDay(overview.today)
        : followsToday
          ? overview.today
          : before.date;
    this.#show(overview, page.cycles, date);
    if (this.#editor.date === date) await this.#editor.refresh();
    else await this.#editor.open(date);
    this.#render();
  }

  /** Return the day in the address, such as `?day=2024-01-20`, or today where the user is. */
  static #firstDay(today: string): string {
    const asked = new URLSearchParams(window.location.search).get("day") ?? "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(asked) && asked <= today) return asked;
    // West of home, the home's date can be one day ahead of the user's
    const yesterday = Dates.add(today, -1);
    return Dates.local(new Date()) === yesterday ? yesterday : today;
  }

  /** What is shown now. */
  get #current(): View {
    if (this.#view === undefined) throw new Error("The chart is not loaded");
    return this.#view;
  }

  /** Choose a day and find its cycle. */
  #show(overview: Overview, recent: readonly Cycle[], date: string): void {
    const cycle = overview.cycles.find((item) => item.start <= date);
    this.#view = { overview, recent, date, cycle };
  }

  /** Open another day, unless there are unsaved changes. */
  async #go(date: string): Promise<void> {
    if (this.#editor.isDirty) {
      this.#warning = "Save or undo your changes first.";
    } else {
      this.#isConfirming = false;
      const { overview, recent } = this.#current;
      this.#show(overview, recent, date);
      await this.#editor.open(date);
    }
    this.#render();
  }

  /** Make the shown day the first of a cycle. */
  async #startCycle(): Promise<void> {
    this.#isConfirming = false;
    try {
      await this.client.startCycle(this.#current.date);
      await this.load();
    } catch (error) {
      this.#warning = Failure.message(error);
      this.#render();
    }
  }

  /** Draw the card. A warning shows once. */
  #render(): void {
    const { cycle, overview } = this.#current;
    this.body.replaceChildren(
      this.heading(),
      ...this.#strip(),
      ...OutlookPanel.render(overview.outlook, this.dates),
      this.#dayRow(),
      this.#dateRow(),
      ...(this.#warning === "" ? [] : [Failure.element(this.#warning)]),
      cycle === undefined
        ? Elements.html("p", {}, "Start a cycle to record this day.")
        : Elements.styled("div", "form", this.#editor.root),
      ...this.#startCycleControls(),
    );
    this.#warning = "";
  }

  /** Return the recent days, and how many of this cycle are missing. */
  #strip(): readonly HTMLElement[] {
    const { overview, recent, date } = this.#current;
    if (recent.length === 0) return [];
    const missing = overview.outlook.missing_days;
    const next = missing.findLast((day) => day !== date);
    const count = String(missing.length);
    return [
      DayStrip.render({
        cycles: recent,
        today: overview.today,
        selected: date,
        dates: this.dates,
        select: (day) => void this.#go(day),
      }),
      Elements.styled(
        "div",
        "row between small",
        missing.length === 0
          ? "Every earlier day of this cycle is recorded."
          : `Days missing in this cycle: ${count}`,
        next === undefined
          ? null
          : Elements.button("Open Missing Day", () => void this.#go(next)),
      ),
    ];
  }

  /** Return the day with its neighbors on both sides. */
  #dayRow(): HTMLElement {
    const { date, cycle, overview } = this.#current;
    const label = this.dates.long(date);
    const cycleDay =
      cycle === undefined
        ? "Before the first cycle"
        : `Cycle day ${String(Dates.between(cycle.start, date) + 1)}`;
    const step = (symbol: string, name: string, days: number): HTMLElement =>
      Elements.button(symbol, () => void this.#go(Dates.add(date, days)), {
        attributes: { "aria-label": name },
        properties: { disabled: days > 0 && date >= overview.today },
      });
    return Elements.styled(
      "div",
      "row between",
      step("‹", "Previous Day", -1),
      Elements.styled(
        "div",
        "centered",
        Elements.html(
          "div",
          {},
          date === overview.today ? `Today, ${label}` : label,
        ),
        Elements.styled("div", "muted small", cycleDay),
      ),
      step("›", "Next Day", 1),
    );
  }

  /** Return the date box and the way back to today. */
  #dateRow(): HTMLElement {
    const { date, overview } = this.#current;
    const input = Elements.html("input", {
      properties: { type: "date", value: date, max: overview.today },
      attributes: { "aria-label": "Date" },
      on: {
        change: () => {
          if (input.value !== "") void this.#go(input.value);
        },
      },
    });
    return Elements.styled(
      "div",
      "row date",
      input,
      date === overview.today
        ? null
        : Elements.button("Go to Today", () => void this.#go(overview.today)),
    );
  }

  /** Return the button that starts a cycle, or its confirmation. */
  #startCycleControls(): readonly HTMLElement[] {
    const { date, cycle } = this.#current;
    if (cycle?.start === date) return [];
    const confirm = (isConfirming: boolean): void => {
      this.#isConfirming = isConfirming;
      this.#render();
    };
    if (!this.#isConfirming) {
      const start = Elements.button("Start New Cycle…", () => {
        confirm(true);
      });
      return [Elements.styled("div", "actions", start)];
    }
    return [
      Elements.styled(
        "div",
        "actions editor",
        Elements.html(
          "p",
          {},
          `Make ${this.dates.long(date)} day 1 of a new cycle?`,
        ),
        Elements.styled(
          "div",
          "row",
          Elements.button("Cancel", () => {
            confirm(false);
          }),
          Elements.button("Start Cycle", () => void this.#startCycle(), {
            properties: { className: "primary" },
          }),
        ),
      ),
    ];
  }
}
