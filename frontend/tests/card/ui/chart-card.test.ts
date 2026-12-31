/** @file What every card does: registration, loading, errors, and live updates. */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ChartCard } from "../../../src/card/index.ts";
import "../../../src/main.ts";
import { CardPage } from "../../support/card-page.ts";
import { FakeChart } from "../../support/fake-chart.ts";

const TAGS = [
  "fertility-chart-entry",
  "fertility-chart-grid",
  "fertility-chart-trends",
];

describe("Every card", () => {
  let chart: FakeChart;

  beforeEach(() => {
    chart = new FakeChart();
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it("is offered in the card picker", () => {
    expect(window.customCards?.map((card) => card.type)).toStrictEqual(TAGS);
  });

  it("describes its settings", () => {
    const form = ChartCard.getConfigForm();

    expect(ChartCard.getStubConfig()).toStrictEqual({});
    expect(form.schema.map((field) => form.computeLabel(field))).toStrictEqual([
      "Title",
      "Chart",
    ]);
    expect(form.schema.map((field) => form.computeHelper(field))).toStrictEqual(
      [undefined, "Needed only when there is more than one chart."],
    );
  });

  it.each(TAGS)("%s explains an error and tries again", async (tag) => {
    chart.failure = new Error("No chart is available to you");
    const page = await CardPage.open(tag, chart);
    expect(page.alert).toBe("No chart is available to you");
    chart.failure = null;

    await page.press("Try Again");

    expect(page.alert).toBeNull();
  });

  it.each(TAGS)("%s reports its size", (tag) => {
    const card = CardPage.create(tag);

    expect(card.getCardSize()).toBe(8);
    expect(card.getGridOptions()).toStrictEqual({
      columns: tag === "fertility-chart-grid" ? "full" : 12,
      min_columns: 6,
    });
  });

  it("stops listening when it is removed and starts again when it returns", async () => {
    const page = await CardPage.open("fertility-chart-trends", chart);

    page.card.remove();
    await page.settle();
    expect(chart.unsubscribed).toBe(1);
    document.body.append(page.card);
    await page.settle();

    expect(chart.commands("subscribe")).toHaveLength(2);
  });

  it("reloads when the connection or the settings change", async () => {
    const page = await CardPage.open("fertility-chart-trends", chart);

    page.card.hass = chart.hass();
    await page.settle();
    page.card.setConfig({ title: "Renamed" });
    await page.settle();

    expect(chart.commands("subscribe")).toHaveLength(3);
    expect(page.texts("h2")).toStrictEqual(["Renamed"]);
  });
});
