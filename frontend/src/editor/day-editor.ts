/** @file The form for one day. Unsaved changes survive updates from elsewhere. */

import { Failure } from "../card/index.ts";
import { FIELDS, Fields } from "../chart/index.ts";
import type { ChartClient, Observation, Revision } from "../chart/index.ts";
import type { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";
import { CodeControl } from "./code-control.ts";
import { Draft } from "./draft.ts";

/** What the form needs from the card that shows it. */
interface EditorHost {
  readonly client: ChartClient;
  readonly dates: DateText;
}

/** Shows, changes, and saves one day. */
export class DayEditor {
  readonly root = document.createElement("div");
  readonly #host: EditorHost;
  #date = "";
  #draft: Draft | undefined;
  #history: readonly Revision[] = [];
  #error = "";
  #busy = false;
  #isClearing = false;

  constructor(host: EditorHost) {
    this.#host = host;
  }

  /** The day in the form. */
  get date(): string {
    return this.#date;
  }

  /** Whether there are unsaved changes. */
  get isDirty(): boolean {
    return this.#draft?.isDirty ?? false;
  }

  /** Show a day, dropping what the form held. */
  async open(date: string): Promise<void> {
    this.#date = date;
    this.#error = "";
    this.#isClearing = false;
    try {
      const record = await this.#host.client.day(date);
      if (this.#date !== date) return;
      this.#draft = new Draft(record.observation);
      this.#history = record.history;
    } catch (error) {
      if (this.#date !== date) return;
      this.#draft = undefined;
      this.#error = Failure.message(error);
    }
    this.#render();
  }

  /** Read the day again, unless that would drop changes. */
  async refresh(): Promise<void> {
    if (!this.isDirty && !this.#busy) await this.open(this.#date);
  }

  /** Save fields, keeping the changes in the form when that fails. */
  async #save(changes: Partial<Observation>): Promise<void> {
    this.#busy = true;
    this.#error = "";
    this.#render();
    try {
      await this.#host.client.saveDay(this.#date, changes);
      this.#busy = false;
      await this.open(this.#date);
    } catch (error) {
      this.#busy = false;
      this.#error = Failure.message(error);
      this.#render();
    }
  }

  /** Draw the form, or the reason why there is none. */
  #render(): void {
    const draft = this.#draft;
    const error = this.#error === "" ? [] : [Failure.element(this.#error)];
    if (draft === undefined) {
      this.root.replaceChildren(...error);
      return;
    }

    // Buttons that depend on whether there are changes
    const quick = this.#quickSave();
    const summary = Elements.styled("p", "summary small muted");
    const save = Elements.button(
      this.#busy ? "Saving…" : "Save",
      () => void this.#save(draft.changes),
      { properties: { className: "primary" } },
    );
    const undo = Elements.button("Undo Changes", () => {
      draft.undo();
      this.#render();
    });
    const clear = Elements.button(
      "Clear Day…",
      () => {
        this.#isClearing = true;
        this.#render();
      },
      { properties: { disabled: this.#busy } },
    );
    const update = (): void => {
      save.disabled = undo.disabled = !draft.isDirty || this.#busy;
      quick.hidden = !draft.isNew || draft.isDirty;
      clear.hidden = draft.isNew || draft.isDirty || this.#isClearing;
      const words = Fields.words(draft.current);
      summary.textContent =
        words.length === 0 ? "Nothing recorded yet." : words.join(" · ");
    };
    update();

    this.root.replaceChildren(
      quick,
      ...DayEditor.#controls(draft, update),
      Elements.styled(
        "div",
        "save",
        summary,
        Elements.styled("div", "row", save, undo, clear),
      ),
      ...(this.#isClearing ? [this.#clearConfirmation()] : []),
      ...error,
      ...this.#versions(),
    );
  }

  /** Return the button that records a dry day with one tap. */
  #quickSave(): HTMLButtonElement {
    const changes = { type: "0", frequency: "AD" };
    return Elements.button("Dry, All Day", () => void this.#save(changes), {
      properties: { className: "primary quick", disabled: this.#busy },
    });
  }

  /** Ask before emptying the day. */
  #clearConfirmation(): HTMLElement {
    const empty = { type: "", frequency: "", menses: "", pain: "" };
    const changes = { ...empty, intercourse: "", peak: "", notes: "" };
    return Elements.styled(
      "div",
      "actions editor",
      Elements.html(
        "p",
        {},
        `Clear everything recorded for ${this.#host.dates.long(this.#date)}? You can bring it back from Saved Versions.`,
      ),
      Elements.styled(
        "div",
        "row",
        Elements.button("Cancel", () => {
          this.#isClearing = false;
          this.#render();
        }),
        Elements.button("Clear Day", () => void this.#save(changes), {
          properties: { className: "primary", disabled: this.#busy },
        }),
      ),
    );
  }

  /** Put an earlier version in the form, where it can be checked and saved. */
  #use(observation: Observation): void {
    this.#draft?.replace(observation);
    this.#isClearing = false;
    this.#render();
  }

  /** Return the controls for every field. */
  static #controls(draft: Draft, update: () => void): readonly HTMLElement[] {
    const notes = Elements.html("textarea", {
      properties: { value: draft.current.notes, maxLength: 4000 },
      attributes: { "aria-label": "Notes" },
      on: {
        input: () => {
          draft.set("notes", notes.value);
          update();
        },
      },
    });
    return [
      ...FIELDS.map(
        (field) =>
          new CodeControl(field, draft.current[field.key], (value) => {
            draft.set(field.key, value);
            update();
          }).root,
      ),
      Elements.styled(
        "div",
        "field",
        Elements.styled("div", "field-head", "Notes"),
        notes,
      ),
    ];
  }

  /** Return the list of saved versions, if there are any. */
  #versions(): readonly HTMLElement[] {
    if (this.#history.length === 0) return [];
    const count = String(this.#history.length);
    return [
      Elements.html(
        "details",
        {},
        Elements.styled("summary", "muted small", `Saved Versions (${count})`),
        ...this.#history.map((version, index) =>
          this.#version(version, index === 0),
        ),
      ),
    ];
  }

  /** Return one saved version in words, with a way back to an earlier one. */
  #version(
    { recorded_at: moment, observation }: Revision,
    isCurrent: boolean,
  ): HTMLElement {
    const when = this.#host.dates.moment(moment);
    const text = Elements.html(
      "span",
      {},
      Elements.styled("span", "muted", `${when}: `),
      observation === null ? "Cleared" : Fields.words(observation).join(" · "),
    );
    const use =
      observation === null || isCurrent
        ? null
        : Elements.button(
            "Use This Version",
            () => {
              this.#use(observation);
            },
            { attributes: { "aria-label": `Use the Version of ${when}` } },
          );
    return Elements.styled("div", "row between small version", text, use);
  }
}
