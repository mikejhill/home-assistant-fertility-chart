/** @file Talks to the integration over Home Assistant's WebSocket connection. */

import type { HomeAssistant } from "../shared/home-assistant.ts";
import { ChartSchema } from "./models.ts";
import type { CyclePage, DayRecord, Observation, Overview } from "./models.ts";

/** The most cycles that one request may ask for. */
const REQUEST_LIMIT = 50;

/** Reads and changes one chart. */
export class ChartClient {
  readonly #hass: HomeAssistant;
  readonly #entryId: string | undefined;

  constructor(hass: HomeAssistant, entryId: string | undefined) {
    this.#hass = hass;
    this.#entryId = entryId;
  }

  /** Return today, every cycle's summary, and the entries to check. */
  async overview(): Promise<Overview> {
    return ChartSchema.overview.parse(await this.#ask("overview"));
  }

  /** Return the newest cycles with their days, in as many requests as that takes. */
  async newestCycles(count: number): Promise<CyclePage> {
    const cycles: CyclePage["cycles"] = [];
    let total = Infinity;
    while (cycles.length < Math.min(count, total)) {
      const limit = Math.min(REQUEST_LIMIT, count - cycles.length);
      const page = ChartSchema.cyclePage.parse(
        await this.#ask("cycles", { offset: cycles.length, limit }),
      );
      total = page.total;
      cycles.push(...page.cycles);
      if (page.cycles.length === 0) break;
    }
    return { total, cycles };
  }

  /** Return a day's record and its saved versions. */
  async day(date: string): Promise<DayRecord> {
    return ChartSchema.dayRecord.parse(await this.#ask("day", { date }));
  }

  /** Save the given fields of a day. */
  async saveDay(date: string, changes: Partial<Observation>): Promise<void> {
    await this.#ask("save_day", { date, changes });
  }

  /** Begin a cycle. */
  async startCycle(date: string): Promise<void> {
    await this.#ask("start_cycle", { date });
  }

  /** Call the listener after every change to the chart. */
  async subscribe(listener: () => void): Promise<() => unknown> {
    return this.#hass.connection.subscribeMessage(
      listener,
      this.#message("subscribe"),
    );
  }

  /** Send a command and wait for its reply. */
  async #ask(command: string, data: object = {}): Promise<unknown> {
    return this.#hass.connection.sendMessagePromise(
      this.#message(command, data),
    );
  }

  /** Return a command for the chosen chart. */
  #message(command: string, data: object = {}): object {
    return {
      type: `fertility_chart/${command}`,
      ...(this.#entryId === undefined ? {} : { entry_id: this.#entryId }),
      ...data,
    };
  }
}
