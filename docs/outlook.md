# Outlook

What the chart says about today and the days ahead, where each part comes from, and what it cannot know. Automations read it from sensors and from the `get_status` action.

> [!WARNING]
> **A practitioner has not checked this implementation.** Do not make a fertility decision from a sensor or a notification alone. Look at the chart, and follow your practitioner.

## Fertility

| State | Given when |
| --- | --- |
| Fertile | The day has bleeding or mucus, or is inside a count. Also an unrecorded day after a fertile one, because nothing shows yet that the fertile time is over |
| Infertile at End of Day | The day is dry, outside every count, and the days before it are recorded |
| Marked Yellow | You marked the day `Y`, outside a count |
| Not Enough Recorded | Anything else, such as a dry day after an unrecorded one |

The rules and their sources are in [Charting Rules](charting-rules.md). The published instructions judge a dry day at its end, after the last observation, so the state changes when you record more.

## Next Menses

The dates are an estimate from your own chart, not a rule of the Creighton Model. They assume that this cycle is like recent ones.

| | Before Peak is marked | After Peak is marked |
| --- | --- | --- |
| Based on | The shortest and longest of your last 12 cycles | The shortest and longest time from Peak to menses in those cycles |
| Needs | 3 finished cycles | 3 finished cycles with a Peak |

Cycles longer than 90 days are left out, because a pregnancy or another long break would make the range useless. **Menses Expected** turns on at the earliest date and off when you start a new cycle.

## Concerns

A concern is something to ask a practitioner or doctor about. It is not a diagnosis.

| Concern | Raised when | Source |
| --- | --- | --- |
| Long menses | The first flow lasts more than 8 days | FIGO limits[^figo] |
| Other bleeding | Bleeding is recorded after the first flow | FIGO limits[^aafp] |
| Long cycle | The cycle passes day 38 | FIGO limits[^figo] |
| Short cycle | The last finished cycle had fewer than 24 days | FIGO limits[^figo] |
| Late menses | Today is past the latest estimated date | Your own chart |

Irregular cycles are not reported: the published limit depends on age, which the chart does not know. Heavy flow is not either, because the chart has no volume.

## Use in Automations

| Need | Use |
| --- | --- |
| Menses expected | **Menses Expected**, **Menses Earliest**, and **Menses Latest** |
| Fertile time | **Fertility** |
| Something to ask about | **Concerns**: a number, with the kinds in its `items` attribute |
| Unrecorded days | **Missing Days**: a number, with the dates in its `dates` attribute |
| Everything about one day, in words | The `fertility_chart.get_status` action |

Two blueprints in `blueprints/automation/` use them:

- **Bedtime Reminder** asks for the day's entry when you go to bed, and records the answer from the notification. Away from home it asks at a set hour where you are. Until 04:00 it asks about the evening before.
- **Alerts** tells you when menses can be expected, when a fertile time begins or ends, and when there is a new concern.

A typed answer can hold codes or words: `10K x2`, `stretchy clear twice`, or `dry all day`. Any other text is refused, and nothing is saved. `2` means damp, so a day after Peak cannot be typed.

[^figo]: [Normal Menstrual Parameters](https://www.merckmanuals.com/professional/multimedia/table/normal-menstrual-parameters), Merck Manual, after Munro et al., FIGO, 2018.
[^aafp]: [Premenopausal Abnormal Uterine Bleeding](https://www.aafp.org/fpe/2026/570-menstrual-disorders/premenopausal-abnormal-uterine-bleeding), American Academy of Family Physicians.
