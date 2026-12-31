/** @file The Daily Entry card, used as a person would. */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import "../../../src/main.ts";
import { CardPage } from "../../support/card-page.ts";
import { ChartData, FakeChart } from "../../support/fake-chart.ts";

describe("Daily Entry card", () => {
  let chart: FakeChart;

  beforeEach(() => {
    chart = new FakeChart();
    chart.cycles = [ChartData.cycle("2024-01-10", { length: 10 })];
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  const open = async (config: object = {}): Promise<CardPage> =>
    CardPage.open("fertility-chart-entry", chart, config);

  it("opens on today with its cycle day", async () => {
    const page = await open();

    expect(page.text).toContain("Daily Entry");
    expect(page.text).toContain("Today, Sat, Jan 20, 2024");
    expect(page.text).toContain("Cycle day 11");
    expect(page.button("Next Day").disabled).toBe(true);
  });

  it("shows the configured title", async () => {
    const page = await open({ title: "My Day" });

    expect(page.texts("h2")).toStrictEqual(["My Day"]);
  });

  it("names the configured chart in every request", async () => {
    await open({ entry_id: "second" });

    expect(chart.sent.length).toBeGreaterThan(0);
    expect(new Set(chart.sent.map((m) => m["entry_id"]))).toStrictEqual(
      new Set(["second"]),
    );
  });

  it("records a dry day with one tap, and only on an empty day", async () => {
    const page = await open();

    await page.press("Save 0, All Day");

    expect(chart.saved.get("2024-01-20")).toStrictEqual(
      ChartData.fields({ type: "0", frequency: "AD" }),
    );
    expect(page.buttons("Save 0, All Day")).toStrictEqual([]);
  });

  it("composes a code from buttons in chart order", async () => {
    const page = await open();
    const type = page.field("Type");

    await page.press("10", type);
    await page.press("+L", type);
    await page.press("+C", type);
    await page.press("+K", type);

    expect(page.input("Type Code").value).toBe("10CKL");
    expect(page.button("+K", type).getAttribute("aria-pressed")).toBe("true");
    expect(page.button("8", type).getAttribute("aria-pressed")).toBe("false");
  });

  it("removes a code that is pressed again", async () => {
    const page = await open();
    const type = page.field("Type");

    for (const code of ["10", "+K", "+K", "10"]) await page.press(code, type);

    expect(page.input("Type Code").value).toBe("");
  });

  it("starts a new code when the typed text is unknown", async () => {
    const page = await open();
    page.type("Type Code", "7Q");

    await page.press("8", page.field("Type"));

    expect(page.input("Type Code").value).toBe("8");
  });

  it("saves only the fields that changed", async () => {
    chart.saved.set("2024-01-20", ChartData.fields({ type: "0", peak: "1" }));
    const page = await open();
    page.type("Notes", "<b>note</b>");
    page.type("Menses Code", "VL");

    await page.press("Save");

    expect(chart.commands("save_day").at(-1)).toMatchObject({
      date: "2024-01-20",
      changes: { menses: "VL", notes: "<b>note</b>" },
    });
    expect(page.root.querySelector("b")).toBeNull();
  });

  it("restores the saved values on undo", async () => {
    chart.saved.set("2024-01-20", ChartData.fields({ type: "0" }));
    const page = await open();
    expect(page.button("Undo Changes").disabled).toBe(true);
    page.type("Type Code", "8");

    await page.press("Undo Changes");

    expect(page.input("Type Code").value).toBe("0");
    expect(page.button("Save").disabled).toBe(true);
  });

  it("keeps the day open while it has unsaved changes", async () => {
    const page = await open();
    page.type("Notes", "draft");

    await page.press("Previous Day");

    expect(page.alert).toBe("Save or undo your changes first.");
    expect(page.input("Notes").value).toBe("draft");
  });

  it("keeps a draft when the chart changes elsewhere", async () => {
    const page = await open();
    page.type("Notes", "draft");
    chart.today = "2024-01-21";

    chart.announce();
    await page.settle();

    expect(page.input("Notes").value).toBe("draft");
    expect(page.input("Date").value).toBe("2024-01-20");
  });

  it("follows today past midnight", async () => {
    const page = await open();
    chart.today = "2024-01-21";

    chart.announce();
    await page.settle();

    expect(page.input("Date").value).toBe("2024-01-21");
  });

  it("moves between days and back to today", async () => {
    const page = await open();

    await page.press("Previous Day");
    expect(page.input("Date").value).toBe("2024-01-19");
    await page.press("Next Day");
    expect(page.input("Date").value).toBe("2024-01-20");
    const date = page.input("Date");
    date.value = "2024-01-12";
    date.dispatchEvent(new Event("change"));
    await page.settle();
    expect(page.text).toContain("Cycle day 3");
    await page.press("Go to Today");
    expect(page.text).toContain("Today, ");
  });

  it("lists saved versions with a 24-hour clock when that is the setting", async () => {
    chart.saved.set("2024-01-20", ChartData.fields({ type: "0", peak: "P" }));
    const page = await open();
    page.card.hass = {
      ...chart.hass({ language: "en-US", time_format: "24" }),
    };
    await page.settle();

    expect(page.text).toContain("Saved Versions (2)");
    expect(page.text).toContain("13:05: Type 0, Peak P");
    expect(page.text).toContain("Cleared");
  });

  it("asks before starting a cycle", async () => {
    const page = await open();

    await page.press("Start New Cycle…");
    await page.press("Cancel");
    expect(chart.commands("start_cycle")).toStrictEqual([]);
    await page.press("Start New Cycle…");
    expect(page.text).toContain("Make Sat, Jan 20, 2024 day 1 of a new cycle?");
    await page.press("Start Cycle");

    expect(chart.commands("start_cycle")).toHaveLength(1);
    expect(page.text).toContain("Cycle day 1");
    expect(page.buttons("Start New Cycle…")).toStrictEqual([]);
  });

  it("offers a cycle start when a day is before every cycle", async () => {
    chart.cycles = [];
    const page = await open();

    expect(page.text).toContain("Before the first cycle");
    expect(page.text).toContain("Start a cycle to record this day.");
    expect(page.buttons("Save")).toStrictEqual([]);
  });

  it("explains a cycle that cannot be started", async () => {
    const page = await open();
    await page.press("Start New Cycle…");
    chart.failure = new Error("The date is in the future");

    await page.press("Start Cycle");

    expect(page.alert).toBe("The date is in the future");
  });

  it("keeps the draft when a save fails", async () => {
    const page = await open();
    page.type("Notes", "draft");
    chart.failure = new Error("disk full");

    await page.press("Save");

    expect(page.alert).toBe("disk full");
    expect(page.input("Notes").value).toBe("draft");
    expect(page.button("Save").disabled).toBe(false);
  });

  it("explains a day that cannot be read", async () => {
    const page = await open();
    chart.failure = new Error("damaged");

    await page.press("Previous Day");

    expect(page.alert).toBe("damaged");
  });
});
