/** @file The Chart card: every cycle, day by day, with editing. */

import { ChartCard } from "../card/index.ts";
import { CodeGuide, DAY_TYPES, Fields, STAMPS } from "../chart/index.ts";
import type { Cycle, CyclePage, Overview } from "../chart/index.ts";
import { DayEditor } from "../editor/index.ts";
import { Dates } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";
import { CycleText } from "./cycle-text.ts";
import { CycleView } from "./cycle-view.ts";
import { StampView } from "./stamp-view.ts";

/** How the chart shows its days. */
type ViewName = "stamps" | "codes";

const VIEWS: Readonly<Record<ViewName, string>> = {
  stamps: "Stamps",
  codes: "All Codes",
};

const FIRST_CYCLES = 4;
const MORE_CYCLES = 8;

/** What to say about the entries that are not unknown codes. */
const CHECKS: Readonly<Record<string, string>> = {
  missing: "nothing recorded from this day until the next entry",
  no_mucus_record:
    "light bleeding without a mucus record; the rules ask for both",
  peak_without_mucus: "marked Peak without peak-type mucus",
};

/** Shows the newest cycles first and older ones on request. */
export class GridCard extends ChartCard {
  protected readonly defaultTitle = "Chart";
  #shown: ViewName = "stamps";
  #today = "";
  #count = FIRST_CYCLES;
  #review: Overview["review"] = [];
  #colors: Overview["colors"] = "stamps";
  #page: CyclePage = { total: 0, cycles: [] };
  #editor: DayEditor | undefined;

  /** Use the full width of the dashboard. */
  override getGridOptions(): object {
    return { columns: "full", min_columns: 6 };
  }

  /** Load the newest cycles, keeping an open editor. */
  protected override async load(): Promise<void> {
    const [overview, page] = await Promise.all([
      this.client.overview(),
      this.client.newestCycles(this.#count),
    ]);
    this.#today = overview.today;
    this.#review = overview.review;
    this.#colors = overview.colors;
    this.#page = page;
    await this.#editor?.refresh();
    this.#render();
  }

  /** Open a day, or close it when it is open already. */
  async #select(date: string): Promise<void> {
    if (this.#editor?.isDirty === true) return;
    if (this.#editor?.date === date) {
      this.#close();
      return;
    }
    this.#editor = new DayEditor(this);
    await this.#editor.open(date);
    this.#render();
  }

  /** Close the editor. */
  #close(): void {
    this.#editor = undefined;
    this.#render();
  }

  /** Draw the card without moving what the user scrolled. */
  #render(): void {
    const scrolled = new Map(
      this.#grids.map((grid) => [grid.dataset["start"], grid.scrollLeft]),
    );
    const { cycles } = this.#page;
    this.body.replaceChildren(
      Elements.styled(
        "div",
        "row between",
        this.heading(),
        this.#viewButtons(),
      ),
      ...cycles.map((cycle, index) => this.#cycle(cycle, cycles[index - 1])),
      ...this.#more(),
      ...this.#toCheck(),
      CodeGuide.render(...this.#legends()),
    );

    // Keep each cycle where it was; the current cycle opens on its last day
    for (const [index, grid] of this.#grids.entries())
      grid.scrollLeft =
        scrolled.get(grid.dataset["start"]) ??
        (index === 0 ? grid.scrollWidth : 0);
  }

  /** Return the buttons that choose the view. */
  #viewButtons(): HTMLElement {
    const names: readonly ViewName[] = ["stamps", "codes"];
    return Elements.styled(
      "div",
      "row",
      ...names.map((name) =>
        Elements.button(
          VIEWS[name],
          () => {
            this.#shown = name;
            this.#render();
          },
          { attributes: { "aria-pressed": String(name === this.#shown) } },
        ),
      ),
    );
  }

  /** Return one cycle with its heading, and the editor when one of its days is open. */
  #cycle(cycle: Cycle, next: Cycle | undefined): HTMLElement {
    const selected = this.#editor?.date;
    const last = next === undefined ? this.#today : Dates.add(next.start, -1);
    const select = (date: string): void => void this.#select(date);
    const days =
      this.#shown === "stamps"
        ? new StampView(this.dates, this.#today, select).render(
            cycle,
            last,
            selected,
          )
        : new CycleView(this.dates, this.#colors, select).render(
            cycle,
            selected,
          );
    const hasEditor =
      selected !== undefined && selected >= cycle.start && selected <= last;
    return Elements.styled(
      "section",
      "cycle",
      Elements.html("strong", {}, this.dates.long(cycle.start)),
      CycleText.stats(cycle),
      days,
      hasEditor ? this.#editorPanel() : null,
    );
  }

  /** The scrolling row of every cycle. */
  get #grids(): readonly HTMLElement[] {
    return [...this.body.querySelectorAll<HTMLElement>(".grid")];
  }

  /** Return the button for older cycles, or a hint when there are none. */
  #more(): readonly HTMLElement[] {
    const { total, cycles } = this.#page;
    if (total === 0)
      return [
        Elements.html(
          "p",
          {},
          "No cycles yet. Start one on the Daily Entry card.",
        ),
      ];
    const left = total - cycles.length;
    if (left <= 0) return [];
    return [
      Elements.button(
        `Show Older Cycles (${String(left)})`,
        () => {
          this.#count += MORE_CYCLES;
          void this.reload();
        },
        { properties: { className: "more" } },
      ),
    ];
  }

  /** Return the open editor under its date. */
  #editorPanel(): HTMLElement | null {
    if (this.#editor === undefined) return null;
    return Elements.styled(
      "div",
      "editor",
      Elements.styled(
        "div",
        "row between",
        Elements.html("strong", {}, this.dates.long(this.#editor.date)),
        Elements.button("Close", () => {
          this.#close();
        }),
      ),
      this.#editor.root,
    );
  }

  /** Return the entries that a person should check. */
  #toCheck(): readonly HTMLElement[] {
    if (this.#review.length === 0) return [];
    const count = String(this.#review.length);
    return [
      Elements.html(
        "details",
        {},
        Elements.html("summary", {}, `Check These Entries (${count})`),
        Elements.styled(
          "p",
          "muted small",
          "Unknown codes, missing days, and records that the rules do not expect. Nothing is changed for you.",
        ),
        ...this.#review.map((item) =>
          Elements.styled(
            "p",
            "small",
            `${this.dates.long(item.date)}: `,
            CHECKS[item.field] ?? `${Fields.label(item.field)} “${item.value}”`,
          ),
        ),
      ),
    ];
  }

  /** Return the meaning of the stamps, and of the day types when they color the days. */
  #legends(): readonly HTMLElement[] {
    const legend = (labels: readonly [string, string][]): HTMLElement =>
      Elements.styled(
        "div",
        "legend",
        ...labels.map(([key, label]) =>
          Elements.styled(
            "span",
            `badge ${key}`,
            key.endsWith("_baby") ? `👶 ${label}` : label,
          ),
        ),
      );
    return [
      legend(
        Object.entries(STAMPS).map(([key, { name, meaning }]) => [
          key,
          `${name}: ${meaning}`,
        ]),
      ),
      ...(this.#colors === "stamps" ? [] : [legend(Object.entries(DAY_TYPES))]),
      Elements.styled(
        "p",
        "muted small",
        "Stamps follow the published charting rules and your options. They do not replace your practitioner.",
      ),
    ];
  }
}
