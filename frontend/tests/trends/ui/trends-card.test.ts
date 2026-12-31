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
  const names = [
    "Cycle Length",
    "Menses Days",
    "Intercourse",
    "Peak Days",
    "Final Peak Day",
    "Days Post Peak",
  ];
  const dots = (page: CardPage, line = "length"): number =>
    page.root.querySelectorAll(`circle.${line}`).length;
  const key = (page: CardPage, name: string): void => {
    page
      .element(".lines")
      .dispatchEvent(new KeyboardEvent("keydown", { key: name }));
  };

  it("starts with the last 12 cycles and shows more on request", async () => {
    const page = await open();

    expect(dots(page)).toBe(12);
    await page.press("Last 24");
    expect(dots(page)).toBe(24);
    await page.press("All");
    expect(dots(page)).toBe(30);
    expect(page.button("All").getAttribute("aria-pressed")).toBe("true");
  });

  it("draws the six numbers of each cycle as lines", async () => {
    const page = await open();

    expect(page.texts("button.series")).toStrictEqual(names);
    expect(page.root.querySelectorAll("polyline")).toHaveLength(6);
  });

  it("places cycles by date, not at equal distances", async () => {
    chart.cycles = ["2024-04-10", "2024-01-31", "2024-01-01"].map((start) =>
      ChartData.cycle(start),
    );

    const page = await open();

    const at = [...page.root.querySelectorAll("circle.length")].map((dot) =>
      Number.parseFloat(dot.getAttribute("cx") ?? ""),
    );
    expect(at.map(Math.round)).toStrictEqual([4, 32, 96]);
  });

  it("breaks a line where a cycle has no Peak", async () => {
    const none = { final_peak_day: null, days_post_peak: null };
    chart.cycles = [
      ChartData.cycle("2024-05-01"),
      ChartData.cycle("2024-04-01"),
      ChartData.cycle("2024-03-01", none),
      ChartData.cycle("2024-02-01"),
      ChartData.cycle("2024-01-01"),
    ];

    const page = await open();

    expect(page.root.querySelectorAll("polyline.final_peak_day")).toHaveLength(
      2,
    );
    expect(page.root.querySelectorAll("polyline.length")).toHaveLength(1);
    expect(dots(page, "final_peak_day")).toBe(4);
  });

  it("hides and shows a line", async () => {
    const page = await open();

    await page.press("Cycle Length");
    expect(dots(page)).toBe(0);
    expect(page.button("Cycle Length").getAttribute("aria-pressed")).toBe(
      "false",
    );

    await page.press("Cycle Length");
    expect(dots(page)).toBe(12);
  });

  it("describes a cycle with the arrow keys", async () => {
    const page = await open();

    key(page, "ArrowLeft");
    expect(page.texts(".tip")).toStrictEqual([
      "Tue, Feb 1, 2050: Cycle Length 28, Menses Days 5, Intercourse 2, Peak Days 1, Final Peak Day 15, Days Post Peak 13, still in progress",
    ]);

    key(page, "ArrowLeft");
    key(page, "Enter");
    expect(page.texts(".tip")[0]).toMatch(/^Mon, Feb 1, 2049: .* Peak 13$/);
  });

  it("describes the cycle nearest to the pointer", async () => {
    const page = await open();
    const lines = page.element(".lines");
    lines.getBoundingClientRect = (): DOMRect => new DOMRect(0, 0, 100, 100);

    lines.dispatchEvent(new MouseEvent("pointermove", { clientX: 0 }));
    expect(page.texts(".tip")[0]).toContain("Feb 1, 2039");

    lines.dispatchEvent(new MouseEvent("pointerdown", { clientX: 95 }));
    expect(page.texts(".tip")[0]).toContain("Feb 1, 2050");
  });

  it("shows a single cycle, with a scale that fits a long one", async () => {
    chart.cycles = [ChartData.cycle("2024-01-01", { length: 73 })];

    const page = await open();

    expect(dots(page)).toBe(1);
    expect(page.texts(".lines text")).toStrictEqual([
      "0",
      "20",
      "40",
      "60",
      "80",
      "1/24",
    ]);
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
