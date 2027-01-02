/** @file The recorded fields and day types: their order, names, and codes. */

import type { DayType, FieldName, Stamp, StampReason } from "./models.ts";

/** A code and what it stands for. */
export interface Code {
  readonly code: string;
  readonly term: string;
}

/** A field that is filled in with codes. */
export interface CodeField {
  readonly key: Exclude<FieldName, "notes">;
  readonly label: string;
  /** Codes that replace each other. */
  readonly codes: readonly Code[];
  /** Letters that can be added after a code. */
  readonly parts: readonly Code[];
  /** The codes that the letters usually follow; every code when left out. */
  readonly partsFollow?: readonly string[];
}

/** The code fields in chart order. The form shows the codes, and the guide explains them. */
export const FIELDS: readonly CodeField[] = [
  {
    key: "type",
    label: "Mucus",
    codes: [
      { code: "0", term: "Dry" },
      { code: "2", term: "Damp" },
      { code: "2W", term: "Wet" },
      { code: "4", term: "Shiny" },
      { code: "6", term: "Sticky" },
      { code: "8", term: "Tacky" },
      { code: "10", term: "Stretchy" },
      { code: "10DL", term: "Damp, Lubricative" },
      { code: "10SL", term: "Shiny, Lubricative" },
      { code: "10WL", term: "Wet, Lubricative" },
    ],
    parts: [
      { code: "B", term: "Brown" },
      { code: "G", term: "Gummy" },
      { code: "P", term: "Pasty" },
      { code: "R", term: "Red" },
      { code: "Y", term: "Yellow" },
      { code: "C", term: "Cloudy" },
      { code: "K", term: "Clear" },
      { code: "L", term: "Lubricative" },
    ],
    partsFollow: ["6", "8", "10"],
  },
  {
    key: "frequency",
    label: "Frequency",
    codes: [
      { code: "x1", term: "Once" },
      { code: "x2", term: "Twice" },
      { code: "x3", term: "Three Times" },
      { code: "AD", term: "All Day" },
    ],
    parts: [],
  },
  {
    key: "menses",
    label: "Bleeding",
    codes: [
      { code: "H", term: "Heavy" },
      { code: "M", term: "Moderate" },
      { code: "L", term: "Light" },
      { code: "VL", term: "Very Light" },
    ],
    parts: [{ code: "B", term: "Brown" }],
  },
  {
    key: "pain",
    label: "Pain",
    codes: [
      { code: "RAP", term: "Right abdominal pain" },
      { code: "LAP", term: "Left abdominal pain" },
    ],
    parts: [],
  },
  {
    key: "intercourse",
    label: "Intercourse",
    codes: [
      { code: "I", term: "Intercourse" },
      { code: "(I)", term: "Protected" },
      { code: "[I]", term: "Withdrawal" },
      { code: "[(I)]", term: "Protected and Withdrawal" },
    ],
    parts: [],
  },
  {
    key: "peak",
    label: "Peak",
    codes: [
      { code: "P", term: "Peak Day" },
      { code: "1", term: "First day after Peak" },
      { code: "2", term: "Second day after Peak" },
      { code: "3", term: "Third day after Peak" },
      { code: "Y", term: "Yellow stamp" },
      { code: "Y1", term: "Yellow stamp, count 1" },
      { code: "Y2", term: "Yellow stamp, count 2" },
      { code: "Y3", term: "Yellow stamp, count 3" },
    ],
    parts: [],
  },
];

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
