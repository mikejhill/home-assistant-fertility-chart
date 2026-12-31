/** @file Mounts a card and finds things in it the way a person would. */

import { vi } from "vitest";

import { ChartCard } from "../../src/card/index.ts";
import type { FakeChart } from "./fake-chart.ts";

/** One mounted card. */
export class CardPage {
  readonly card: ChartCard;

  private constructor(card: ChartCard) {
    this.card = card;
  }

  /** Mount a card connected to a fake chart, and wait until it has loaded. */
  static async open(
    tag: string,
    chart: FakeChart,
    config: object = {},
  ): Promise<CardPage> {
    const card = CardPage.create(tag);
    card.setConfig(config);
    card.hass = chart.hass();
    document.body.append(card);
    const page = new CardPage(card);
    await page.settle();
    return page;
  }

  /** Create a card by its tag. */
  static create(tag: string): ChartCard {
    const card = document.createElement(tag);
    if (!(card instanceof ChartCard)) throw new TypeError(`No card "${tag}"`);
    return card;
  }

  /** Wait until pending requests have been answered and drawn. */
  async settle(): Promise<void> {
    await vi.waitFor(() => {
      if (this.root.querySelector("h2") === null) throw new Error("not drawn");
    });
    for (let turn = 0; turn < 20; turn += 1) await Promise.resolve();
  }

  /** The card's content. */
  get root(): ShadowRoot {
    const { shadowRoot } = this.card;
    if (shadowRoot === null) throw new Error("The card has no content");
    return shadowRoot;
  }

  /** All text in the card, without the style sheet. */
  get text(): string {
    return this.root.querySelector("ha-card")?.textContent ?? "";
  }

  /** The message shown as an error, if any. */
  get alert(): string | null {
    return this.root.querySelector("[role=alert]")?.textContent ?? null;
  }

  /** Return the shown buttons with this exact label. */
  buttons(label: string, within: ParentNode = this.root): HTMLButtonElement[] {
    return [...within.querySelectorAll("button")].filter(
      (button) =>
        button.hidden === false &&
        (button.getAttribute("aria-label") ?? button.textContent) === label,
    );
  }

  /** Return the one shown button with this label. */
  button(label: string, within: ParentNode = this.root): HTMLButtonElement {
    const [found] = this.buttons(label, within);
    if (found === undefined) throw new Error(`No button "${label}"`);
    return found;
  }

  /** Press a button and wait for the result. */
  async press(label: string, within: ParentNode = this.root): Promise<void> {
    this.button(label, within).click();
    await this.settle();
  }

  /** Return the group of controls for one field. */
  field(label: string): Element {
    return this.element(`[role=group][aria-label="${label}"]`);
  }

  /** Return the text box or date box with this label. */
  input(label: string): HTMLInputElement | HTMLTextAreaElement {
    const found = this.element(
      `input[aria-label="${label}"], textarea[aria-label="${label}"]`,
    );
    if (
      found instanceof HTMLInputElement ||
      found instanceof HTMLTextAreaElement
    )
      return found;
    throw new TypeError(`"${label}" is not a text box`);
  }

  /** Type into a box, replacing its text. */
  type(label: string, value: string): void {
    const input = this.input(label);
    input.value = value;
    input.dispatchEvent(new Event("input"));
  }

  /** Return the one element that matches a selector. */
  element(selector: string): Element {
    const found = this.root.querySelector(selector);
    if (found === null) throw new Error(`Nothing matches ${selector}`);
    return found;
  }

  /** Return the text of every element that matches a selector. */
  texts(selector: string): string[] {
    return [...this.root.querySelectorAll(selector)].map(
      (element) => element.textContent,
    );
  }
}
