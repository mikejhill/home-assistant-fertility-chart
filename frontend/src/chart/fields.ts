/** @file The recorded fields and day types: their order, names, and codes. */

import type { DayType, FieldName, Stamp, StampReason } from "./models.ts";

/** A field that is filled in with codes. */
export interface CodeField {
  readonly key: Exclude<FieldName, "notes">;
  readonly label: string;
  /** Codes that replace each other. */
  readonly codes: readonly string[];
  /** Letters that can be added after a code. */
  readonly parts: readonly string[];
}

/** The code fields in chart order. */
export const FIELDS: readonly CodeField[] = [
  {
    key: "type",
    label: "Type",
    codes: ["0", "2", "2W", "4", "6", "8", "10", "10DL", "10SL", "10WL"],
    parts: ["B", "G", "P", "R", "Y", "C", "K", "L"],
  },
  {
    key: "frequency",
    label: "Frequency",
    codes: ["x1", "x2", "x3", "AD"],
    parts: [],
  },
  {
    key: "menses",
    label: "Menses",
    codes: ["H", "M", "L", "VL"],
    parts: ["B"],
  },
  { key: "pain", label: "Abdominal Pain", codes: ["RAP", "LAP"], parts: [] },
  {
    key: "intercourse",
    label: "Intercourse",
    codes: ["I", "(I)", "[I]", "[(I)]"],
    parts: [],
  },
  {
    key: "peak",
    label: "Peak",
    codes: ["P", "1", "2", "3", "Y", "Y1", "Y2", "Y3"],
    parts: [],
  },
];

/** Every field's name, in chart order. */
const FIELD_LABELS: Readonly<Record<FieldName, string>> = {
  type: "Type",
  frequency: "Frequency",
  menses: "Menses",
  pain: "Abdominal Pain",
  intercourse: "Intercourse",
  peak: "Peak",
  notes: "Notes",
};

/** Every day type's name, in the order of the rules. */
export const DAY_TYPES: Readonly<Record<DayType, string>> = {
  peak: "Peak",
  menses: "Menses",
  yellow_plus: "Yellow+",
  peak_plus: "Peak+",
  yellow: "Yellow",
  peak_type: "Peak Type",
  other_mucus: "Other Mucus",
  normal: "Normal",
};

/** Every stamp's name and what it stands for. */
export const STAMPS: Readonly<
  Record<Stamp, { readonly name: string; readonly meaning: string }>
> = {
  red: { name: "Red", meaning: "Bleeding" },
  green: { name: "Green", meaning: "Dry" },
  green_baby: { name: "Green Baby", meaning: "Dry, in a Count" },
  white_baby: { name: "White Baby", meaning: "Mucus" },
  yellow: { name: "Yellow", meaning: "Marked Y" },
  yellow_baby: { name: "Yellow Baby", meaning: "Marked Y, in a Count" },
};

/** The rule behind a stamp, in words. */
export const STAMP_REASONS: Readonly<Record<StampReason, string>> = {
  flow: "flow that begins the cycle",
  other_bleeding: "bleeding outside the flow, which starts a count",
  dry: "dry",
  peak_day: "marked Peak, which starts a count",
  peak_type_mucus: "peak-type mucus",
  other_mucus: "other mucus",
  marked_yellow: "marked yellow",
  count_peak: "in the count after Peak",
  count_peak_type: "in a count after peak-type mucus",
  count_mucus: "in a count after three or more mucus days",
  count_bleeding: "in a count after unusual bleeding",
  count_marked: "in the count that you marked",
};

/** Lists what a day holds. */
export class Fields {
  /** Return the name and text of every field that is filled in, in chart order. */
  static filled(
    observation: Readonly<Record<FieldName, string>>,
  ): readonly string[] {
    return [...FIELDS.map((field) => field.key), "notes" as const]
      .filter((key) => observation[key] !== "")
      .map((key) => `${FIELD_LABELS[key]} ${observation[key]}`);
  }

  /** Return a field's label, or its name when it is unknown. */
  static label(name: string): string {
    return new Map(Object.entries(FIELD_LABELS)).get(name) ?? name;
  }
}
