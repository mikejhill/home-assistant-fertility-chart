/** @file One day's unsaved changes. */

import type { Observation } from "../chart/index.ts";

/** The text in the form beside the text that is saved. */
export class Draft {
  readonly #saved: Observation;
  #current: Observation;

  constructor(saved: Observation) {
    this.#saved = saved;
    this.#current = saved;
  }

  /** The text in the form. */
  get current(): Observation {
    return this.#current;
  }

  /** The fields that differ from what is saved. */
  get changes(): Partial<Observation> {
    const saved = new Map(Object.entries(this.#saved));
    return Object.fromEntries(
      Object.entries(this.#current).filter(
        ([key, value]) => value !== saved.get(key),
      ),
    );
  }

  /** Whether anything differs from what is saved. */
  get isDirty(): boolean {
    return Object.keys(this.changes).length > 0;
  }

  /** Whether nothing is saved for the day. */
  get isNew(): boolean {
    return Object.values(this.#saved).every((value) => value === "");
  }

  /** Change one field. */
  set(key: keyof Observation, value: string): void {
    this.#current = { ...this.#current, [key]: value };
  }

  /** Change every field. */
  replace(observation: Observation): void {
    this.#current = observation;
  }

  /** Return to what is saved. */
  undo(): void {
    this.#current = this.#saved;
  }
}
