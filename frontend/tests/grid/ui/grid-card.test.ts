/** @file The Chart card, used as a person would. */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import "../../../src/main.ts";
import { Dates } from "../../../src/shared/dates.ts";
import { CardPage } from "../../support/card-page.ts";
import { ChartData, FakeChart } from "../../support/fake-chart.ts";

describe("Chart card", () => {
  let chart: FakeChart;

  beforeEach(() => {
    chart = new FakeChart();
    chart.cycles = [
      ChartData.cycle("2024-01-10", {
        length: 2,
        final_peak_day: null,
        days_post_peak: null,
        days: [
          ChartData.day("2024-01-10", {
            menses: "H",
            stamp: "red",
            stamp_reason: "flow",
            day_type: "menses",
          }),
          ChartData.day("2024-01-11", {
            cycle_day: 2,
            type: "10KL",
            frequency: "x1",
            day_type: "peak_type",
            stamp: "white_baby",
            stamp_reason: "peak_type_mucus",
            notes: "An invented note",
          }),
        ],
      }),
    ];
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  const open = async (): Promise<CardPage> =>
    CardPage.open("fertility-chart-grid", chart);
  const secondDay =
    "Thu, Jan 11, 2024, White Baby stamp (peak-type mucus), Mucus: Stretchy, Clear, Lubricative, How Often: Once, Notes: An invented note";

  const openCodes = async (): Promise<CardPage> => {
    const page = await open();
    await page.press("All Codes");
    return page;
  };

  it("shows every day as a stamp, and the days that are missing", async () => {
    chart.today = "2024-01-13";
    const page = await open();

    expect(page.texts(".tile")).toStrictEqual([
      "11/10",
      "2👶✎1/11",
      "3!1/12",
      "41/13",
    ]);
    await page.press("Fri, Jan 12, 2024, not recorded");
    await page.press("Dry, All Day");
    expect(chart.saved.get("2024-01-12")?.type).toBe("0");
  });

  it("ends an older cycle where the next one starts", async () => {
    chart.cycles = [ChartData.cycle("2024-01-13"), ...chart.cycles];
    chart.today = "2024-01-13";

    expect((await open()).texts(".tile")).toHaveLength(4);
  });

  it("shows a cycle's summary and colored days", async () => {
    const page = await openCodes();

    expect(page.texts(".stats span")).toStrictEqual([
      "Days: 2",
      "Menses Days: 5",
      "Intercourse: 2",
      "Peak Days: 1",
      "Final Peak Day: –",
      "Days Post Peak: –",
    ]);
    expect(page.button(secondDay).textContent).toBe("21/11👶10KLx1✎");
    expect(
      page.button(secondDay).querySelectorAll(".code.white_baby"),
    ).toHaveLength(7);
  });

  it("can color the days by day type and still shows the stamp", async () => {
    chart.colors = "day_types";

    const page = await openCodes();

    const day = page.button(
      secondDay.replace("), Mucus", "), Peak Type, Mucus"),
    );
    expect(day.querySelectorAll(".code.peak_type")).toHaveLength(6);
    expect(day.querySelectorAll(".code.white_baby")).toHaveLength(1);
    expect(page.root.querySelectorAll(".legend")).toHaveLength(2);
  });

  it("shows no stamp for a code it cannot read", async () => {
    chart.cycles = [
      ChartData.cycle("2024-01-10", {
        days: [
          ChartData.day("2024-01-10", {
            type: "00",
            stamp: null,
            stamp_reason: null,
          }),
        ],
      }),
    ];

    expect(
      (await open()).buttons("Wed, Jan 10, 2024, No stamp, Mucus: “00”"),
    ).toHaveLength(1);
  });

  it("explains an empty chart", async () => {
    chart.cycles = [];

    expect((await open()).text).toContain(
      "No cycles yet. Start one on the Daily Entry card.",
    );
  });

  it("edits a day in place and closes the editor", async () => {
    const page = await open();
    await page.press(secondDay);
    expect(page.button(secondDay).getAttribute("aria-pressed")).toBe("true");

    await page.press("Right Side", page.field("Abdominal Pain"));
    await page.press("Save");
    expect(chart.saved.get("2024-01-11")?.pain).toBe("RAP");
    await page.press("Close");

    expect(page.root.querySelector(".editor")).toBeNull();
  });

  it("closes the editor when the day is pressed again", async () => {
    const page = await open();

    await page.press(secondDay);
    await page.press(secondDay);

    expect(page.root.querySelector(".editor")).toBeNull();
  });

  it("does not leave a day with unsaved changes", async () => {
    const page = await open();
    await page.press(secondDay);
    page.type("Notes", "draft");

    await page.press(
      "Wed, Jan 10, 2024, Red stamp (flow that begins the cycle), Bleeding: Heavy",
    );

    expect(page.input("Notes").value).toBe("draft");
  });

  it("loads older cycles in pages the server accepts", async () => {
    chart.cycles = Array.from({ length: 70 }, (_, index) =>
      ChartData.cycle(Dates.add("2024-01-10", -28 * index)),
    );
    const page = await open();
    expect(page.texts(".cycle")).toHaveLength(4);

    for (const left of [66, 58, 50, 42, 34, 26, 18])
      await page.press(`Show Older Cycles (${String(left)})`);

    expect(page.texts(".cycle")).toHaveLength(60);
    expect(
      Math.max(...chart.commands("cycles").map((m) => Number(m["limit"]))),
    ).toBe(50);
  });

  it("lists entries to check", async () => {
    chart.review = [
      { date: "2024-01-12", field: "missing", value: "" },
      { date: "2024-01-11", field: "menses", value: "odd" },
      { date: "2024-01-10", field: "no_mucus_record", value: "" },
      { date: "2024-01-09", field: "peak_without_mucus", value: "" },
    ];

    const page = await open();

    expect(page.text).toContain("Check These Entries (4)");
    expect(page.text).toContain(
      "Fri, Jan 12, 2024: nothing recorded from this day until the next entry",
    );
    expect(page.text).toContain("Thu, Jan 11, 2024: Bleeding “odd”");
    expect(page.text).toContain("light bleeding without a mucus record");
    expect(page.text).toContain("marked Peak without peak-type mucus");
  });
});
