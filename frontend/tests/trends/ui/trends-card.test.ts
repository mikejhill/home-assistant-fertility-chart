/** @file The Cycle Trends card, used as a person would. */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import "../../../src/main.ts";
import { CardPage } from "../../support/card-page.ts";
import { ChartData, FakeChart } from "../../support/fake-chart.ts";

describe("Cycle Trends card", () => {
  let chart: FakeChart;

  beforeEach(() => {
    chart = new FakeChart();
    chart.cycles = Array.from({ length: 30 }, (_, index) =>
      ChartData.cycle(`20${String(50 - index)}-02-01`, {
        length: 28 + (index % 3),
      }),
    );
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  const open = async (): Promise<CardPage> =>
    CardPage.open("fertility-chart-trends", chart);
  const bars = "[role=img]";

  it("starts with the last 12 cycles and shows more on request", async () => {
    const page = await open();

    expect(page.texts(bars)).toHaveLength(12);
    await page.press("Last 24");
    expect(page.texts(bars)).toHaveLength(24);
    await page.press("All");
    expect(page.texts(bars)).toHaveLength(30);
    expect(page.button("All").getAttribute("aria-pressed")).toBe("true");
  });

  it("describes a cycle on focus", async () => {
    const page = await open();
    const last = [...page.root.querySelectorAll(bars)].at(-1);

    last?.dispatchEvent(new Event("focus"));

    expect(page.texts(".tip")).toStrictEqual([
      "Tue, Feb 1, 2050: 28 days, final peak day 15, 13 days post peak, still in progress",
    ]);
  });

  it("draws a cycle without a peak as one bar", async () => {
    chart.cycles = [
      ChartData.cycle("2024-01-01", {
        length: 61,
        final_peak_day: null,
        days_post_peak: null,
      }),
    ];

    const page = await open();

    expect(page.root.querySelectorAll("svg .whole")).toHaveLength(1);
    expect(page.root.querySelectorAll("svg .before, svg .after")).toHaveLength(
      0,
    );
  });

  it("offers the same numbers as a table", async () => {
    chart.cycles = [
      ChartData.cycle("2024-01-01"),
      ChartData.cycle("2023-12-01", { length: 0 }),
    ];

    const page = await open();

    expect(page.texts("tr:nth-child(2) td")).toStrictEqual([
      "Jan 1, 2024",
      "28",
      "5",
      "2",
      "1",
      "15",
      "13",
    ]);
    expect(page.texts("tr")).toHaveLength(2);
  });

  it("explains an empty chart", async () => {
    chart.cycles = [];

    expect((await open()).text).toContain("No cycles yet");
  });
});
