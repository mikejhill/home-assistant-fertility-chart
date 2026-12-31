/** @file Turns a failed request into text for the user. */

import * as z from "zod/mini";

/** Explains failures. */
export class Failure {
  static readonly #schema = z.object({ message: z.string() });

  /** Return the reason in an error, which Home Assistant sends as a plain object. */
  static message(error: unknown): string {
    const parsed = Failure.#schema.safeParse(error);
    return parsed.success ? parsed.data.message : "The chart cannot be loaded";
  }

  /** Return the element that shows a failure. */
  static element(message: string): HTMLElement {
    const element = document.createElement("p");
    element.className = "error";
    element.setAttribute("role", "alert");
    element.textContent = message;
    return element;
  }
}
