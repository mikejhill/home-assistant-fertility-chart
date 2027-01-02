/** @file Calendar dates as ISO text, and how to show them. */

import type { HomeAssistant } from "./home-assistant.ts";

const DAY = 86_400_000;

/** Date arithmetic in UTC, so that time zones cannot shift a day. */
export class Dates {
  /** Return the date a number of days later. */
  static add(iso: string, days: number): string {
    return new Date(Date.parse(iso) + days * DAY).toISOString().slice(0, 10);
  }

  /** Return the date of a moment where the user is. */
  static local(moment: Date): string {
    const zone = moment.getTimezoneOffset() * 60_000;
    return new Date(moment.getTime() - zone).toISOString().slice(0, 10);
  }

  /** Return how many days lie between two dates. */
  static between(from: string, to: string): number {
    return (Date.parse(to) - Date.parse(from)) / DAY;
  }
}

/** Shows dates in the user's language and time zone. */
export class DateText {
  readonly #language: string;
  readonly #hass: HomeAssistant;
  readonly #formats = new Map<string, Intl.DateTimeFormat>();

  constructor(hass: HomeAssistant) {
    this.#hass = hass;
    this.#language = hass.locale?.language ?? "en";
  }

  /** Return a calendar date with the given parts. */
  format(iso: string, options: Intl.DateTimeFormatOptions): string {
    // Creating a format is slow, and a chart shows thousands of dates
    const key = JSON.stringify(options);
    const format =
      this.#formats.get(key) ??
      new Intl.DateTimeFormat(this.#language, { timeZone: "UTC", ...options });
    this.#formats.set(key, format);
    return format.format(new Date(iso));
  }

  /** Return a date with its weekday and year. */
  long(iso: string): string {
    return this.format(iso, {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  /** Return a date's month and day as numbers. */
  short(iso: string): string {
    return this.format(iso, { month: "numeric", day: "numeric" });
  }

  /** Return a moment in the home's time zone, on the user's 12 or 24-hour clock. */
  moment(iso: string): string {
    const clock = this.#hass.locale?.time_format;
    const zone = this.#hass.config?.time_zone;
    return new Intl.DateTimeFormat(this.#language, {
      dateStyle: "medium",
      timeStyle: "short",
      ...(clock === "12" || clock === "24" ? { hour12: clock === "12" } : {}),
      ...(zone === undefined ? {} : { timeZone: zone }),
    }).format(new Date(iso));
  }
}
