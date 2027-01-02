# Charting Rules

What the chart calculates from your records, where each rule comes from, and what it leaves to you and your practitioner.

> [!WARNING]
> **A practitioner has not checked this implementation.** The rules below were read from public documents and written in our own words. They are not a substitute for instruction, and where your practitioner says something else, follow your practitioner.

## Stamps

Every recorded day gets a stamp. The baby marks days that the published instructions treat as fertile: mucus days, and dry days inside a count.

| Stamp | Given to |
| --- | --- |
| Red | A day with bleeding (`H`, `M`, `L`, `VL`, or `B` in Bleeding) |
| Green | A dry day outside every count |
| Green Baby | A dry day inside a count |
| White Baby | A day with mucus, or marked `P` |
| Yellow | A day that you marked `Y` |
| Yellow Baby | A day that you marked `Y`, inside a count or with peak-type mucus |
| None | Nothing recorded, or a code that the chart cannot read |

On the Chart card, a day's label names its stamp and the rule behind it.

## Counts

A count is the three full days after one of these events. The latest event decides. A new cycle starts without a count.

| Starts a count | Published rule[^app] | Option |
| --- | --- | --- |
| A day marked `P` | From the start of mucus until three full days after Peak | Always on |
| Each day of peak-type mucus | A single day of peak-type mucus, plus three | **Count After Peak-Type Mucus** |
| The last of three or more mucus days in a row, before Peak | Three or more days of other mucus, plus three | **Count After Three Days of Other Mucus** |
| Bleeding after the flow that begins the cycle | Unusual bleeding, plus three | **Count After Unusual Bleeding** |

One or two days of other mucus before Peak start no count. **Days in a Count** can make every count longer, never shorter than three.

A day that you marked `1`, `2`, or `3` is shown inside a count even when no rule above starts one.

**Peak-type mucus** is clear, stretchy, or lubricative: `10`, `10DL`, `10SL`, `10WL`, `K`, or `L`. Sticky (`6`) and tacky (`8`) mucus is not. **Count 6 and 8 as Peak-Type Mucus** changes that for charts that have always done so.

## When a Record Can Be Read Two Ways

The chart takes the reading that keeps a count:

- An unrecorded day between mucus days counts as mucus.
- Peak-type mucus starts a count even on a day marked `Y`.
- A color or consistency letter beside a dry code counts as mucus.

## What the Chart Does Not Decide

| Subject | What to do |
| --- | --- |
| Which day is Peak | Mark `P` yourself. It is the last day of peak-type mucus, so it is known only afterwards. |
| Yellow stamps | Mark `Y` only as your practitioner taught you. The chart never suggests it. |
| End-of-day rule | A stamp describes the day so far. The instructions judge a dry day at its end, after the last observation. |
| A second Peak in one cycle | Every `P` starts a count. Whether to expect a second one is a question for your practitioner. |
| Essential sameness, seminal fluid, and similar questions | Not asked and not stored. Use Notes. |
| Breastfeeding, coming off contraception, menopause, continuous mucus | Special instructions exist and are not implemented. |
| Pregnancy | Not detected, and nothing is counted from Peak to a due date. |

## Records to Check

With **Check Records Against the Rules** on, **Check These Entries** also lists:

- Light, very light, or brown bleeding without a mucus record. The instructions ask for both.
- A `P` on a day without peak-type mucus.

Nothing is changed for you.

## Day Types

Day types color a day by its codes alone. Choose them under **Chart Colors**. The first matching rule wins.

| Order | Rule | Day type |
| --- | --- | --- |
| 1 | Peak has `P` | Peak |
| 2 | Bleeding has `H`, `M`, `L`, or `B` | Menses |
| 3 | Peak has `Y1`, `Y2`, or `Y3` | Yellow+ |
| 4 | Peak has `1`, `2`, or `3` | Peak+ |
| 5 | Peak has `Y` | Yellow |
| 6 | Mucus has `10`, `K`, or `L` | Peak Type |
| 7 | Mucus has `6` or `8` | Other Mucus, or Peak Type with the option on |
| 8 | Mucus has a digit from `0` to `4` | Normal |

## Intercourse Codes

`I` is intercourse, `(I)` protected, `[I]` withdrawal, and `[(I)]` both. The published sources do not define the bracketed codes. They change no stamp and no count.

## Sources

- **Counts, Peak, peak-type mucus, and mucus on light days:** the instructions reproduced in Saint Paul VI Institute's app document.[^app]
- **Stamp colors:** public teaching material.[^stamps] The Institute's own app leaves the choice of stamp to the user.[^client]

The Creighton Model FertilityCare™ System and its texts belong to their owners, who do not endorse this project.

[^app]: Saint Paul VI Institute, [CrMS App (PDF)](https://saintpaulvi.com/PDF/CrMS_App_Copyright.pdf).
[^stamps]: [Creighton Model FertilityCare System presentation (PDF)](https://healthvista.net/wp-content/uploads/2015/04/CreightonModelFertilityCareSystem3.pdf), and Groesbeck Fertility, [Yellow Stamps](https://www.groesbeckfertility.com/post/yellow-stamps-the-answer-to-all-your-problems-maybe).
[^client]: Saint Paul VI Institute, [Client App Information (PDF)](https://saintpaulvi.com/PDF/Client_App_Information_Prior_to_Registering.pdf).
