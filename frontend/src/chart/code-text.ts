/** @file Combines and splits codes such as 10 + C + K. */

import type { CodeField } from "./fields.ts";

/** A field's text as the buttons show it. Text that is not a code has no base and no parts. */
export class CodeText {
  readonly base: string;
  readonly parts: ReadonlySet<string>;
  readonly #field: CodeField;

  private constructor(
    field: CodeField,
    base: string,
    parts: ReadonlySet<string>,
  ) {
    this.#field = field;
    this.base = base;
    this.parts = parts;
  }

  /** Split text into a base code and added letters. */
  static split(field: CodeField, value: string): CodeText {
    const longestFirst = field.codes
      .map(({ code }) => code)
      .toSorted((a, b) => b.length - a.length);
    const letters = new Set(field.parts.map(({ code }) => code));
    for (const base of [...longestFirst, ""]) {
      const rest = Array.from(value.slice(base.length));
      if (value.startsWith(base) && rest.every((letter) => letters.has(letter)))
        return new CodeText(field, base, new Set(rest));
    }
    return new CodeText(field, "", new Set());
  }

  /** Return the text after a base code is chosen, or removed when it was chosen already. */
  withBase(code: string): string {
    return this.#join(this.base === code ? "" : code, this.parts);
  }

  /** Return the text after a letter is added, or removed when it was there already. */
  withPart(part: string): string {
    const parts = new Set(this.parts);
    if (!parts.delete(part)) parts.add(part);
    return this.#join(this.base, parts);
  }

  /** Return the text for a base and letters, with the letters in chart order. */
  #join(base: string, parts: ReadonlySet<string>): string {
    const letters = this.#field.parts.map(({ code }) => code);
    return base + letters.filter((letter) => parts.has(letter)).join("");
  }
}
