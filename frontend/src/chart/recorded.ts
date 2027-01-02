/** @file Lists what a day holds, in codes. */

import { FIELDS } from "./fields.ts";
import type { FieldName } from "./models.ts";

/** Names the fields that are filled in. */
export class Fields {
  /** Return every field that is filled in, in chart order, as recorded. */
  static filled(
    observation: Readonly<Record<FieldName, string>>,
  ): readonly string[] {
    const codes = FIELDS.filter(({ key }) => observation[key] !== "").map(
      ({ key, label }) => `${label} ${observation[key]}`,
    );
    return observation.notes === ""
      ? codes
      : [...codes, `Notes ${observation.notes}`];
  }

  /** Return a field's label, or its name when it is unknown. */
  static label(name: string): string {
    return FIELDS.find((field) => field.key === name)?.label ?? name;
  }
}
