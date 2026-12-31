/** @file Registers the cards with the browser and with Home Assistant's card picker. */

import { EntryCard } from "./entry/index.ts";
import { GridCard } from "./grid/index.ts";
import { TrendsCard } from "./trends/index.ts";

/** A card as the card picker lists it. */
interface PickerEntry {
  readonly type: string;
  readonly name: string;
  readonly description: string;
  readonly preview: boolean;
}

declare global {
  /** Home Assistant reads custom cards from the window. */
  interface Window {
    customCards?: PickerEntry[];
  }
}

const CARDS = [
  {
    type: "fertility-chart-entry",
    element: EntryCard,
    name: "Fertility Chart: Daily Entry",
    description: "Record a day and start cycles.",
  },
  {
    type: "fertility-chart-grid",
    element: GridCard,
    name: "Fertility Chart: Chart",
    description: "Every cycle, day by day, with editing.",
  },
  {
    type: "fertility-chart-trends",
    element: TrendsCard,
    name: "Fertility Chart: Trends",
    description: "Cycle length and days post peak over time.",
  },
] as const;

/** Makes the cards available. */
export class CardRegistry {
  /** Register every card that is not registered yet. */
  static register(): void {
    const picker = (window.customCards ??= []);
    for (const { type, element, name, description } of CARDS) {
      if (customElements.get(type) !== undefined) continue;
      customElements.define(type, element);
      picker.push({ type, name, description, preview: false });
    }
  }
}
