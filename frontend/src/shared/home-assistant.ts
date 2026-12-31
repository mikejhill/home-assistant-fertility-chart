/** @file The parts of Home Assistant's frontend that the cards use. */

/** The WebSocket connection of the signed-in user. */
interface Connection {
  /** Send a command and wait for its reply. */
  sendMessagePromise(message: object): Promise<unknown>;
  /** Receive events until the returned function is called. */
  subscribeMessage(
    listener: () => void,
    message: object,
  ): Promise<() => unknown>;
}

/** The user's language and clock. */
interface Locale {
  readonly language?: string;
  readonly time_format?: string;
}

/** The object that Home Assistant gives every card. */
export interface HomeAssistant {
  readonly connection: Connection;
  readonly locale?: Locale;
  readonly config?: { readonly time_zone?: string };
}
