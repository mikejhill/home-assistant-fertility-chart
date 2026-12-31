/** @file The base card: settings, loading, live updates, and errors. */

import { ChartClient } from "../chart/index.ts";
import { DateText } from "../shared/dates.ts";
import { Elements } from "../shared/elements.ts";
import type { HomeAssistant } from "../shared/home-assistant.ts";
import { Failure } from "./failure.ts";
import { STYLE } from "./style.ts";

/** A card's settings in the dashboard. */
export interface CardConfig {
  readonly title?: string;
  readonly entry_id?: string;
}

/** One setting in Home Assistant's card editor. */
interface SettingSchema {
  readonly name: string;
  readonly selector: object;
}

/** The form that Home Assistant's card editor shows. */
interface ConfigForm {
  readonly schema: readonly SettingSchema[];
  readonly computeLabel: (schema: SettingSchema) => string;
  readonly computeHelper: (schema: SettingSchema) => string | undefined;
}

/** A card that loads chart data, draws it, and reloads after every change. */
export abstract class ChartCard extends HTMLElement {
  protected readonly body = document.createElement("ha-card");
  #config: CardConfig = {};
  #hass: HomeAssistant | undefined;
  #started = false;
  #subscription: Promise<() => unknown> | undefined;

  constructor() {
    super();
    const style = Elements.html("style", {}, STYLE);
    this.attachShadow({ mode: "open" }).append(style, this.body);
  }

  /** Return the settings form. */
  static getConfigForm(): ConfigForm {
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        {
          name: "entry_id",
          selector: { config_entry: { integration: "fertility_chart" } },
        },
      ],
      computeLabel: (schema) => (schema.name === "title" ? "Title" : "Chart"),
      computeHelper: (schema) =>
        schema.name === "entry_id"
          ? "Needed only when there is more than one chart."
          : undefined,
    };
  }

  /** Return the settings of a new card. */
  static getStubConfig(): CardConfig {
    return {};
  }

  /** The heading when the user set none. */
  protected abstract readonly defaultTitle: string;

  /** Fetch the data and draw it. */
  protected abstract load(): Promise<void>;

  /** Receive the settings. */
  setConfig(config: CardConfig): void {
    this.#config = config;
    if (this.#started) this.#start();
  }

  /* eslint-disable @typescript-eslint/class-methods-use-this -- Home Assistant defines both as instance methods */

  /** Return the height for the masonry layout. */
  getCardSize(): number {
    return 8;
  }

  /** Return the width for the sections layout. */
  getGridOptions(): object {
    return { columns: 12, min_columns: 6 };
  }

  /* eslint-enable @typescript-eslint/class-methods-use-this -- Everything below uses the card */

  /** Receive Home Assistant's state, which arrives again after every change in the home. */
  set hass(hass: HomeAssistant) {
    const reconnected =
      this.#hass !== undefined && this.#hass.connection !== hass.connection;
    this.#hass = hass;
    if ((!this.#started || reconnected) && this.isConnected) this.#start();
  }

  /** Home Assistant's state. */
  get hass(): HomeAssistant {
    if (this.#hass === undefined)
      throw new Error("The card is not connected to Home Assistant");
    return this.#hass;
  }

  /** The chart that the settings name. */
  get client(): ChartClient {
    return new ChartClient(this.hass, this.#config.entry_id);
  }

  /** Dates in the user's language. */
  get dates(): DateText {
    return new DateText(this.hass);
  }

  /** Start when the card is shown. */
  connectedCallback(): void {
    if (this.#hass !== undefined && !this.#started) this.#start();
  }

  /** Stop when the card is removed. */
  disconnectedCallback(): void {
    this.#stop();
  }

  /** Load again, and show an error instead of old data when that fails. */
  protected async reload(): Promise<void> {
    try {
      await this.load();
    } catch (error) {
      this.body.replaceChildren(
        this.heading(),
        Failure.element(Failure.message(error)),
        Elements.button("Try Again", () => {
          this.#start();
        }),
      );
    }
  }

  /** Return the card's heading. */
  protected heading(): HTMLElement {
    return Elements.html("h2", {}, this.#config.title ?? this.defaultTitle);
  }

  /** Listen for changes and load the chart. */
  #start(): void {
    this.#stop();
    this.#started = true;
    this.#subscription = this.client.subscribe(() => void this.reload());
    // A refused subscription shows as an error when the data loads
    this.#subscription.catch(() => undefined);
    void this.reload();
  }

  /** Stop listening for changes. */
  #stop(): void {
    this.#started = false;
    this.#subscription
      ?.then((unsubscribe) => unsubscribe())
      .catch(() => undefined);
    this.#subscription = undefined;
  }
}
