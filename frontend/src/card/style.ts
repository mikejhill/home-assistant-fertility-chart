/** @file The style sheet shared by every card. It uses the Home Assistant theme. */

/** Styles for the content of a card. */
export const STYLE = `
  :host { display: block; }
  ha-card { padding: 16px; }
  h2 { font-size: 1.15rem; font-weight: 500; margin: 0 0 12px; }
  button, input, textarea { font: inherit; color: var(--primary-text-color); }
  button {
    min-height: 40px; min-width: 40px; padding: 0 12px; border-radius: 10px; cursor: pointer;
    border: 1px solid var(--divider-color); background: var(--card-background-color);
  }
  button:focus-visible, input:focus-visible, textarea:focus-visible, .day:focus-visible {
    outline: 2px solid var(--primary-color); outline-offset: 1px;
  }
  button[aria-pressed="true"], button.primary {
    background: var(--primary-color); border-color: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  [hidden] { display: none !important; }
  button:disabled { opacity: .5; cursor: default; }
  input, textarea {
    box-sizing: border-box; border: 1px solid var(--divider-color); border-radius: 10px;
    background: var(--card-background-color); padding: 8px 10px;
  }
  textarea { width: 100%; min-height: 60px; resize: vertical; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .between { justify-content: space-between; }
  .muted { color: var(--secondary-text-color); }
  .small { font-size: .85rem; }
  .error { color: var(--error-color); margin: 8px 0 0; }
  .field { margin-top: 14px; }
  .field-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
  .field-head input { width: 96px; min-height: 0; padding: 4px 10px; text-align: right; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .parts { margin-top: 8px; padding-left: 10px; border-left: 2px solid var(--divider-color); }
  .actions { margin-top: 16px; }
  .quick { width: 100%; }
  .guide-field { display: flex; flex-wrap: wrap; gap: 2px 14px; margin-top: 8px; }
  .guide-field strong { flex-basis: 100%; font-weight: 500; }
  .version { margin: 8px 0; flex-wrap: nowrap; }
  .strip { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-bottom: 8px; }
  .strip-day, .tile {
    display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 0;
    min-width: 0; font-size: .75rem; white-space: nowrap;
  }
  .strip-day[aria-pressed="true"], .tile[aria-pressed="true"] {
    background: none; color: inherit; box-shadow: 0 0 0 2px var(--primary-color);
  }
  .mark, .stamp {
    display: grid; place-items: center; color: #000; font-weight: 600;
    border-radius: 6px; box-shadow: inset 0 0 0 1px var(--divider-color);
  }
  .mark { width: 26px; height: 26px; }
  .stamp { width: 100%; height: 34px; font-size: .9rem; }
  .mark.none, .stamp.none { color: var(--primary-text-color); }
  .missing, .tile.empty { border-style: dashed; }
  .missing .mark, .tile.empty .stamp { color: var(--error-color); box-shadow: none; }
  .stamps { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 6px; }
  .tile { padding: 4px; }
  .outlook { display: grid; gap: 4px; margin: 12px 0; padding: 10px 12px; border-radius: 10px; background: var(--secondary-background-color); }
  .save {
    position: sticky; bottom: 0; padding: 10px 0; z-index: 2;
    background: var(--ha-card-background, var(--card-background-color));
  }
  .plot { display: flex; }
  .plot { margin-top: 12px; }
  .wide { min-width: 100%; padding: 0 12px; box-sizing: border-box; }
  details { margin-top: 14px; }
  summary { cursor: pointer; min-height: 32px; line-height: 32px; }
  .badge { border-radius: 8px; padding: 2px 10px; color: #000; font-size: .85rem; }
  .red { background: #e06666; }
  .green, .green_baby { background: #34a853; }
  .white_baby { background: #ffffff; }
  .badge.white_baby { box-shadow: inset 0 0 0 1px var(--divider-color); }
  .peak { background: #00ffff; }
  .menses { background: #e06666; }
  .yellow, .yellow_baby, .yellow_plus { background: #ffff00; }
  .peak_plus { background: #b6d7a8; }
  .peak_type { background: #cdffff; }
  .other_mucus { background: #ffffff; }
  .badge.other_mucus { box-shadow: inset 0 0 0 1px var(--divider-color); }
  .normal { background: #34a853; }
  .none { background: transparent; color: var(--primary-text-color); }
  .cycle { margin-top: 18px; }
  .stats { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 2px 0 6px; }
  .grid { display: flex; overflow-x: auto; padding-bottom: 6px; }
  .labels, .day { display: grid; grid-template-rows: repeat(10, 22px); font-size: .75rem; }
  .labels {
    position: sticky; left: 0; z-index: 1; padding-right: 8px;
    background: var(--ha-card-background, var(--card-background-color));
    color: var(--secondary-text-color); align-items: center; white-space: nowrap;
  }
  .day {
    min-width: 42px; min-height: 0; padding: 0; border-radius: 0; border: 0;
    border-right: 1px solid var(--divider-color); align-items: center; justify-items: center;
  }
  .day > span { white-space: nowrap; }
  .day .code { color: #000; width: 100%; height: 100%; line-height: 22px; }
  .day .code.none { color: var(--primary-text-color); }
  .day[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--primary-color); background: none; color: inherit; }
  .editor { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px; margin-top: 8px; }
  .legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }
  table { border-collapse: collapse; width: 100%; font-size: .85rem; }
  th, td { text-align: right; padding: 4px 8px; border-bottom: 1px solid var(--divider-color); }
  th:first-child, td:first-child { text-align: left; }
  .scroll { overflow-x: auto; }
  svg text { fill: var(--secondary-text-color); font-size: 11px; }
  .length { --series: light-dark(#257de0, #3987e5); }
  .menses_days { --series: light-dark(#ec4647, #e34948); }
  .intercourse_count { --series: light-dark(#f2a600, #c98500); }
  .peak_days { --series: light-dark(#008a17, #008300); }
  .final_peak_day { --series: light-dark(#6a4ce2, #9085e9); }
  .days_post_peak { --series: light-dark(#00b894, #199e70); }
  .series { display: flex; align-items: center; gap: 6px; min-height: 40px; }
  button.series[aria-pressed="true"] {
    background: var(--card-background-color); border-color: var(--series);
    color: var(--primary-text-color);
  }
  button.series[aria-pressed="false"] { opacity: .5; }
  .swatch { width: 14px; height: 4px; border-radius: 2px; background: var(--series); }
  .lines { flex: 1; height: 260px; overflow: visible; }
  .lines:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .lines polyline { fill: none; stroke: var(--series); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .lines circle { fill: var(--series); }
  .cursor { stroke: var(--secondary-text-color); stroke-dasharray: 3 3; }
  .form { margin-top: 12px; }
  .centered { text-align: center; }
  .date { justify-content: center; margin-top: 8px; }
  .more { margin-top: 16px; }
  .editor > p:first-child { margin-top: 0; }
  .tip { min-height: 2.8em; }
`;
