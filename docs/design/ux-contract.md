# UX Contract

Each row is a promise to the user and the test that proves it. Change the row, the test, and the behavior in the same pull request. The principles are in [philosophy.md](philosophy.md).

Card tests are in `frontend/tests/`, the outlook's are in `tests/chart/`, and the others in `tests/ha/`.

| ID | Promise | Principle | Evidence |
| --- | --- | --- | --- |
| UX-01 | A dry day takes one tap, and the button is offered only on an empty day. | P5 | `entry-card.test.ts`: records a dry day with one tap, and only on an empty day |
| UX-02 | Codes are built from buttons, always in chart order, and any typed text is accepted. | P2, P5 | `entry-card.test.ts`: composes a code from buttons in chart order |
| UX-03 | Unsaved changes survive a failed save, a change elsewhere, and an attempt to leave the day. | P1 | `entry-card.test.ts`: keeps the draft when a save fails |
| UX-04 | Every earlier version of a day can be read. | P1 | `entry-card.test.ts`: lists saved versions with a 24-hour clock when that is the setting |
| UX-05 | Starting a cycle asks first. | P1 | `entry-card.test.ts`: asks before starting a cycle |
| UX-06 | The chart shows every cycle whole, with its summary, at any length. | P1 | `grid-card.test.ts`: shows a cycle's summary and colored days |
| UX-07 | Entries that the chart does not understand are listed, not changed. | P2, P3 | `grid-card.test.ts`: lists entries to check |
| UX-08 | Every number in the trends chart is also in a table. | P5 | `trends-card.test.ts`: offers the same numbers as a table |
| UX-09 | An empty chart says how to begin. | P5 | `grid-card.test.ts`: explains an empty chart |
| UX-10 | A lost database stops the chart with an error instead of an empty chart. | P1 | `test_init.py`: test_lost_database_stops_setup |
| UX-11 | Removing the integration keeps the data, and adding it again opens the same chart. | P1 | `test_init.py`: test_removing_and_adding_the_chart_keeps_the_data |
| UX-12 | Diagnostics contain no chart contents. | P4 | `test_init.py`: test_diagnostics_have_no_chart_contents |
| UX-13 | People who were not given access cannot open the chart. | P4 | `test_services.py`: test_other_users_are_refused |
| UX-14 | Every stamp names the rule behind it, and a record that cannot be read gets none. | P3 | `grid-card.test.ts`: shows a cycle's summary and colored days; shows no stamp for a code it cannot read |
| UX-15 | The trends chart shows six numbers of each cycle over time, and any line can be hidden. | P5 | `trends-card.test.ts`: draws the six numbers of each cycle as lines; hides and shows a line |
| UX-16 | A changed rule recalculates the chart and keeps every record. | P2 | `test_config_flow.py`: test_options_change_the_rules |
| UX-17 | The last two weeks show which days are recorded, and a missing day is one tap away. | P5 | `entry-card.test.ts`: shows which recent days are done and opens a missing one |
| UX-18 | Buttons and entries show codes only, and a guide explains every code. | P7 | `entry-card.test.ts`: shows codes only, and mucus letters only for mucus; explains every code in a guide that starts closed |
| UX-19 | Clearing a day asks first, and an earlier version can be brought back. | P1 | `entry-card.test.ts`: asks before clearing a day, and can bring it back; puts an earlier version in the form without saving it |
| UX-20 | The chart opens as stamps that fit the screen, and every code is one tap away. | P5, P7 | `grid-card.test.ts`: shows every day as a stamp, and the days that are missing |
| UX-21 | The menses estimate names its basis, and fertility is never called infertile when a missing day could matter. | P3 | `entry-card.test.ts`: says what the chart means for today; `test_outlook.py`: test_rules |
| UX-22 | The bedtime reminder can be answered from the notification, and never overwrites an entry. | P2, P5 | `test_blueprints.py`: test_dry_button_keeps_an_entry_made_elsewhere |
| UX-23 | When traveling, the reminder comes in the evening where the user is, about that day. | P5 | `test_blueprints.py`: test_travel_uses_the_local_evening |

## Visual Design

- **Theme:** Home Assistant's own colors and controls, in its light and dark themes.
- **Day colors:** a color never stands alone. The day's label and the legend name it.
- **Trend lines:** the six colors were checked for color-blind readers in both themes; the buttons and the table name every line.
- **Text:** Title Case for labels and buttons, sentence case for messages.
- **Dates and times:** the format, language, and 12- or 24-hour clock from the user's Home Assistant profile.
- **Touch:** every control works on a phone without hovering.
