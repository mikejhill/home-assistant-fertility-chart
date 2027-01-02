/** @file Turns recorded codes into words. */

import { CodeText } from "./code-text.ts";
import { FIELDS } from "./fields.ts";
import type { CodeField } from "./fields.ts";
import type { FieldName } from "./models.ts";

/** Says in words what a day holds. */
export class Fields {
  /** Return every field that is filled in, in chart order, in words. */
  static words(
    observation: Readonly<Record<FieldName, string>>,
  ): readonly string[] {
    const codes = FIELDS.filter((field) => observation[field.key] !== "").map(
      (field) =>
        `${field.label}: ${Fields.#terms(field, observation[field.key])}`,
    );
    return observation.notes === ""
      ? codes
      : [...codes, `Notes: ${observation.notes}`];
  }

  /** Return a field's label, or its name when it is unknown. */
  static label(name: string): string {
    return FIELDS.find((field) => field.key === name)?.label ?? name;
  }

  /** Return a field's text in words, or as typed when it is not a known code. */
  static #terms(field: CodeField, value: string): string {
    const text = CodeText.split(field, value);
    const terms = [
      ...field.codes.filter(({ code }) => code === text.base),
      ...field.parts.filter(({ code }) => text.parts.has(code)),
    ].map(({ term }) => term);
    return terms.length === 0 ? `“${value}”` : terms.join(", ");
  }
}
