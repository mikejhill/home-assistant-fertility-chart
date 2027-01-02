/** @file The Daily Entry card, used as a person would. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
    window.history.replaceState(null, "", window.location.pathname);
    vi.useRealTimers();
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

    await page.press("0 AD");

    expect(chart.saved.get("2024-01-20")).toStrictEqual(
      ChartData.fields({ type: "0", frequency: "AD" }),
    );
    expect(page.buttons("0 AD")).toStrictEqual([]);
  });

  it("composes a code from buttons in chart order", async () => {
    const page = await open();
    const type = page.field("Mucus");

    await page.press("10", type);
    await page.press("L", type);
    await page.press("C", type);
    await page.press("K", type);

    expect(page.input("Mucus Code").value).toBe("10CKL");
    expect(page.button("K", type).getAttribute("aria-pressed")).toBe("true");
    expect(page.button("8", type).getAttribute("aria-pressed")).toBe("false");
  });

  it("removes a code that is pressed again", async () => {
    const page = await open();
    const type = page.field("Mucus");

    for (const code of ["10", "K", "K", "10"]) await page.press(code, type);

    expect(page.input("Mucus Code").value).toBe("");
  });

  it("starts a new code when the typed text is unknown", async () => {
    const page = await open();
    page.type("Mucus Code", "7Q");

    await page.press("8", page.field("Mucus"));

    expect(page.input("Mucus Code").value).toBe("8");
  });

  it("saves only the fields that changed", async () => {
    chart.saved.set("2024-01-20", ChartData.fields({ type: "0", peak: "1" }));
    const page = await open();
    page.type("Notes", "<b>note</b>");
    page.type("Bleeding Code", "VL");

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
    page.type("Mucus Code", "8");

    await page.press("Undo Changes");

    expect(page.input("Mucus Code").value).toBe("0");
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
    expect(page.text).toContain("13:05: Mucus 0 · Peak P");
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

  it("shows codes only, and mucus letters only for mucus", async () => {
    const page = await open();
    const type = page.field("Mucus");
    const letters = type.querySelector<HTMLElement>(".parts");
    expect(page.button("10", type).title).toBe("Stretchy");
    expect(letters?.hidden).toBe(true);

    await page.press("10", type);

    expect(letters?.hidden).toBe(false);
  });

  it("explains every code in a guide that starts closed", async () => {
    const page = await open();

    const guide = page.element("details.guide");
    expect(guide.hasAttribute("open")).toBe(false);
    expect(guide.textContent).toContain("10 Stretchy");
    expect(guide.textContent).toContain("(I) Protected[I] Withdrawal");
  });

  it("asks before clearing a day, and can bring it back", async () => {
    chart.saved.set("2024-01-20", ChartData.fields({ type: "0", notes: "n" }));
    const page = await open();

    await page.press("Clear Day…");
    expect(page.text).toContain("Clear everything recorded for Sat, Jan 20");
    await page.press("Cancel");
    expect(chart.commands("save_day")).toStrictEqual([]);
    await page.press("Clear Day…");
    await page.press("Clear Day");

    expect(chart.commands("save_day").at(-1)?.["changes"]).toStrictEqual(
      ChartData.fields(),
    );
    expect(chart.saved.has("2024-01-20")).toBe(false);
    expect(page.buttons("Clear Day…")).toStrictEqual([]);
  });

  it("puts an earlier version in the form without saving it", async () => {
    chart.saved.set("2024-01-20", ChartData.fields({ type: "0" }));
    chart.earlier = ChartData.fields({ type: "8", frequency: "x1" });
    const page = await open();

    await page.press("Use the Version of Jan 20, 2024, 12:00 PM");

    expect(page.input("Mucus Code").value).toBe("8");
    expect(chart.commands("save_day")).toStrictEqual([]);
    await page.press("Save");
    expect(chart.saved.get("2024-01-20")?.frequency).toBe("x1");
  });

  it("shows which recent days are done and opens a missing one", async () => {
    chart.cycles = [
      ChartData.cycle("2024-01-18", { days: [ChartData.day("2024-01-18")] }),
    ];
    chart.outlook = { ...chart.outlook, missing_days: ["2024-01-19"] };
    const page = await open();

    expect(page.texts(".strip-day")).toStrictEqual(["T✓18", "F!19", "S20"]);
    expect(page.buttons("Thu, Jan 18, 2024, recorded, dry")).toHaveLength(1);
    expect(page.text).toContain("Days missing in this cycle: 1");
    await page.press("Open Missing Day");
    expect(page.input("Date").value).toBe("2024-01-19");
    expect(page.buttons("Open Missing Day")).toStrictEqual([]);
    await page.press("Sat, Jan 20, 2024, not recorded");
    expect(page.input("Date").value).toBe("2024-01-20");
  });

  it("says what the chart means for today", async () => {
    chart.outlook = {
      fertility: "fertile",
      fertility_text: "Fertile",
      missing_days: [],
      menses: {
        earliest: "2024-02-05",
        latest: "2024-02-08",
        from_peak: false,
        cycles: 12,
      },
      concerns: [{ key: "long_cycle", text: "This cycle is long." }],
    };
    const page = await open();

    expect(page.texts(".outlook > div")).toStrictEqual([
      "Today: Fertile",
      "Next Menses: Mon, Feb 5 to Thu, Feb 8 (estimate from the length of 12 recent cycles)",
      "Ask About: This cycle is long.",
    ]);
  });

  it("names one date and its basis when recent cycles agree", async () => {
    chart.outlook = {
      ...chart.outlook,
      menses: {
        earliest: "2024-02-05",
        latest: "2024-02-05",
        from_peak: true,
        cycles: 3,
      },
    };

    expect((await open()).text).toContain(
      "Next Menses: Mon, Feb 5 (estimate from the time after Peak of 3 recent cycles)",
    );
  });

  it("opens the day in the address, unless it is in the future", async () => {
    window.history.replaceState(null, "", "?day=2024-01-12");
    expect((await open()).input("Date").value).toBe("2024-01-12");
    document.body.replaceChildren();
    window.history.replaceState(null, "", "?day=2024-01-21");
    expect((await open()).input("Date").value).toBe("2024-01-20");
  });

  it("opens the user's own date when home is a day ahead", async () => {
    vi.useFakeTimers({ now: new Date(2024, 0, 19, 22), toFake: ["Date"] });

    expect((await open()).input("Date").value).toBe("2024-01-19");
  });

  it("explains a day that cannot be read", async () => {
    const page = await open();
    chart.failure = new Error("damaged");

    await page.press("Previous Day");

    expect(page.alert).toBe("damaged");
  });
});
