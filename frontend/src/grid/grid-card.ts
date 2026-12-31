/** @file The Chart card: every cycle, day by day, with editing. */

import { ChartCard } from "../card/index.ts";
import { DAY_TYPES, Fields, STAMPS } from "../chart/index.ts";
import type { CyclePage, Overview } from "../chart/index.ts";
import { DayEditor } from "../editor/index.ts";
import { Elements } from "../shared/elements.ts";
import { CycleView } from "./cycle-view.ts";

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
    const view = new CycleView(
      this.dates,
      this.#colors,
      (date) => void this.#select(date),
    );
    const editor = this.#editorPanel();
    this.body.replaceChildren(
      this.heading(),
      ...cycles.map((cycle) => view.render(cycle, this.#editor?.date, editor)),
      ...this.#more(),
      ...this.#toCheck(),
      ...this.#legends(),
    );

    // Keep each cycle where it was; the current cycle opens on its last day
    for (const [index, grid] of this.#grids.entries())
      grid.scrollLeft =
        scrolled.get(grid.dataset["start"]) ??
        (index === 0 ? grid.scrollWidth : 0);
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
