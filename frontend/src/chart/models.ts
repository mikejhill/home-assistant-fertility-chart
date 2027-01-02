/** @file The chart data that the integration sends, checked when it arrives. */

import * as z from "zod/mini";

/** What the integration sends, by kind. */
export class ChartSchema {
  static readonly dayType = z.enum([
    "peak",
    "menses",
    "yellow_plus",
    "peak_plus",
    "yellow",
    "peak_type",
    "other_mucus",
    "normal",
  ]);

  static readonly stamp = z.enum([
    "red",
    "green",
    "green_baby",
    "white_baby",
    "yellow",
    "yellow_baby",
  ]);

  static readonly reason = z.enum([
    "flow",
    "other_bleeding",
    "dry",
    "peak_day",
    "peak_type_mucus",
    "other_mucus",
    "marked_yellow",
    "count_peak",
    "count_peak_type",
    "count_mucus",
    "count_bleeding",
    "count_marked",
  ]);

  static readonly observation = z.object({
    type: z.string(),
    frequency: z.string(),
    menses: z.string(),
    pain: z.string(),
    intercourse: z.string(),
    peak: z.string(),
    notes: z.string(),
  });

  static readonly day = z.extend(ChartSchema.observation, {
    date: z.string(),
    cycle_day: z.number(),
    day_type: z.nullable(ChartSchema.dayType),
    stamp: z.nullable(ChartSchema.stamp),
    stamp_reason: z.nullable(ChartSchema.reason),
  });

  static readonly summary = z.object({
    start: z.string(),
    length: z.number(),
    menses_days: z.number(),
    intercourse_count: z.number(),
    peak_days: z.number(),
    final_peak_day: z.nullable(z.number()),
    days_post_peak: z.nullable(z.number()),
  });

  static readonly cycle = z.extend(ChartSchema.summary, {
    days: z.array(ChartSchema.day),
  });

  static readonly revision = z.object({
    recorded_at: z.string(),
    observation: z.nullable(ChartSchema.observation),
  });

  static readonly outlook = z.object({
    fertility: z.nullable(
      z.enum([
        "fertile",
        "infertile_at_end_of_day",
        "marked_yellow",
        "unclear",
      ]),
    ),
    fertility_text: z.nullable(z.string()),
    missing_days: z.array(z.string()),
    menses: z.nullable(
      z.object({
        earliest: z.string(),
        latest: z.string(),
        from_peak: z.boolean(),
        cycles: z.number(),
      }),
    ),
    concerns: z.array(z.object({ key: z.string(), text: z.string() })),
  });

  static readonly overview = z.object({
    today: z.string(),
    outlook: ChartSchema.outlook,
    colors: z.enum(["stamps", "day_types"]),
    cycles: z.array(ChartSchema.summary),
    review: z.array(
      z.object({ date: z.string(), field: z.string(), value: z.string() }),
    ),
  });

  static readonly cyclePage = z.object({
    total: z.number(),
    cycles: z.array(ChartSchema.cycle),
  });

  static readonly dayRecord = z.object({
    observation: ChartSchema.observation,
    history: z.array(ChartSchema.revision),
  });
}

/** What a day's entries add up to. */
export type DayType = z.infer<typeof ChartSchema.dayType>;

/** The stamp of a day. */
export type Stamp = z.infer<typeof ChartSchema.stamp>;

/** The rule that led to a stamp. */
export type StampReason = z.infer<typeof ChartSchema.reason>;

/** The seven fields recorded for one day, exactly as entered. */
export type Observation = Readonly<z.infer<typeof ChartSchema.observation>>;

/** The name of a recorded field. */
export type FieldName = keyof Observation;

/** One recorded day in its cycle. */
export type ChartDay = Readonly<z.infer<typeof ChartSchema.day>>;

/** A cycle with its days. */
export type Cycle = Readonly<z.infer<typeof ChartSchema.cycle>>;

/** A saved version of a day; no observation means that the day was cleared. */
export type Revision = Readonly<z.infer<typeof ChartSchema.revision>>;

/** Today, every cycle's summary, and the entries to check. */
export type Overview = Readonly<z.infer<typeof ChartSchema.overview>>;

/** What the chart says about today. */
export type Outlook = Readonly<z.infer<typeof ChartSchema.outlook>>;

/** A cycle's calculated numbers. */
export type CycleSummary = Readonly<z.infer<typeof ChartSchema.summary>>;

/** Some cycles with their days, newest first. */
export type CyclePage = Readonly<z.infer<typeof ChartSchema.cyclePage>>;

/** A day's record and its saved versions. */
export type DayRecord = Readonly<z.infer<typeof ChartSchema.dayRecord>>;
