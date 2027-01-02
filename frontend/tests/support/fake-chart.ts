/** @file An in-memory chart behind a fake Home Assistant connection. */

import * as z from "zod/mini";

import { ChartSchema } from "../../src/chart/models.ts";
import type {
  ChartDay,
  Cycle,
  Observation,
  Outlook,
  Overview,
} from "../../src/chart/models.ts";
import type { HomeAssistant } from "../../src/shared/home-assistant.ts";

/** A message a card sent. */
export type SentMessage = Readonly<Record<string, unknown>>;

/** Builds invented chart data. */
export class ChartData {
  /** Return the seven fields, empty unless given. */
  static fields(values: Partial<Observation> = {}): Observation {
    return {
      type: "",
      frequency: "",
      menses: "",
      pain: "",
      intercourse: "",
      peak: "",
      notes: "",
      ...values,
    };
  }

  /** Return an ordinary cycle, except for the given values. */
  static cycle(start: string, values: Partial<Cycle> = {}): Cycle {
    return {
      start,
      length: 28,
      menses_days: 5,
      intercourse_count: 2,
      peak_days: 1,
      final_peak_day: 15,
      days_post_peak: 13,
      days: [],
      ...values,
    };
  }

  /** Return an ordinary day, except for the given values. */
  static day(date: string, values: Partial<ChartDay> = {}): ChartDay {
    return {
      date,
      cycle_day: 1,
      day_type: "normal",
      stamp: "green",
      stamp_reason: "dry",
      ...ChartData.fields(),
      ...values,
    };
  }
}

/** Answers card commands from memory and records what was sent. */
export class FakeChart {
  readonly sent: SentMessage[] = [];
  readonly saved = new Map<string, Observation>();
  today = "2024-01-20";
  cycles: Cycle[] = [];
  review: Overview["review"] = [];
  colors: Overview["colors"] = "stamps";
  earlier: Observation | null = null;
  outlook: Outlook = {
    fertility: "unclear",
    fertility_text: "Not enough recorded to say",
    missing_days: [],
    menses: null,
    concerns: [],
  };
  failure: Error | null = null;
  unsubscribed = 0;
  #listener: (() => void) | null = null;

  /** Return the messages sent for one command. */
  commands(name: string): SentMessage[] {
    return this.sent.filter(
      (message) => message["type"] === `fertility_chart/${name}`,
    );
  }

  /** Tell subscribed cards that the chart changed. */
  announce(): void {
    this.#listener?.();
  }

  /** Return a `hass` object that talks to this chart. */
  hass(
    locale: Readonly<Record<string, string>> = { language: "en-US" },
  ): HomeAssistant {
    return {
      locale,
      config: { time_zone: "UTC" },
      connection: {
        sendMessagePromise: async (message: object): Promise<unknown> =>
          Promise.resolve(this.#answer({ ...message })),
        subscribeMessage: async (
          listener: () => void,
          message: object,
        ): Promise<() => void> => {
          this.sent.push({ ...message });
          this.#listener = listener;
          return Promise.resolve(() => {
            this.unsubscribed += 1;
          });
        },
      },
    };
  }

  /** Reply as the integration does. */
  #answer(message: SentMessage): unknown {
    this.sent.push(message);
    if (this.failure !== null) throw this.failure;
    switch (message["type"]) {
      case "fertility_chart/overview":
        return {
          entry_id: "entry",
          title: "Test Chart",
          today: this.today,
          outlook: this.outlook,
          colors: this.colors,
          cycles: this.cycles,
          review: this.review,
        };
      case "fertility_chart/cycles":
        return this.#page(Number(message["offset"]), Number(message["limit"]));
      case "fertility_chart/day":
        return this.#day(String(message["date"]));
      case "fertility_chart/save_day":
        this.#save(String(message["date"]), message["changes"]);
        return null;
      case "fertility_chart/start_cycle":
        this.cycles = [
          ChartData.cycle(String(message["date"]), { length: 0 }),
          ...this.cycles,
        ];
        return null;
      default:
        throw new Error(`Unknown command ${String(message["type"])}`);
    }
  }

  /** Return some cycles. */
  #page(offset: number, limit: number): object {
    return {
      total: this.cycles.length,
      cycles: this.cycles.slice(offset, offset + limit),
    };
  }

  /** Return a day with two versions once it is saved. */
  #day(date: string): object {
    const observation = this.saved.get(date);
    return {
      observation: observation ?? ChartData.fields(),
      history:
        observation === undefined
          ? []
          : [
              {
                recorded_at: "2024-01-20T13:05:00+00:00",
                source: "card",
                observation,
              },
              {
                recorded_at: "2024-01-20T12:00:00+00:00",
                source: "card",
                observation: this.earlier,
              },
            ],
    };
  }

  /** Merge changes into a day. */
  #save(date: string, changes: unknown): void {
    const before = this.saved.get(date) ?? ChartData.fields();
    const text = z.record(z.string(), z.string()).parse(changes);
    const after = ChartSchema.observation.parse({ ...before, ...text });
    if (Object.values(after).every((value) => value === ""))
      this.saved.delete(date);
    else this.saved.set(date, after);
  }
}
