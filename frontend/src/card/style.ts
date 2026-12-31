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
  [hidden] { display: none; }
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
  .field-head input { width: 96px; text-align: right; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .actions { margin-top: 16px; }
  .save {
    position: sticky; bottom: 0; padding: 10px 0; z-index: 2;
    background: var(--ha-card-background, var(--card-background-color));
  }
  .plot { display: flex; }
  .plot svg { display: block; flex: none; }
  details { margin-top: 14px; }
  summary { cursor: pointer; min-height: 32px; line-height: 32px; }
  .badge { border-radius: 8px; padding: 2px 10px; color: #000; font-size: .85rem; }
  .peak { background: #00ffff; }
  .menses { background: #e06666; }
  .yellow, .yellow_plus { background: #ffff00; }
  .peak_plus { background: #b6d7a8; }
  .peak_type { background: #cdffff; }
  .other_mucus { background: #ffffff; }
  .badge.other_mucus { box-shadow: inset 0 0 0 1px var(--divider-color); }
  .normal { background: #34a853; }
  .none { background: transparent; color: var(--primary-text-color); }
  .cycle { margin-top: 18px; }
  .stats { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 2px 0 6px; }
  .grid { display: flex; overflow-x: auto; padding-bottom: 6px; }
  .labels, .day { display: grid; grid-template-rows: repeat(9, 22px); font-size: .75rem; }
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
  .before { fill: #2a78d6; background: #2a78d6; }
  .after { fill: #eb6834; background: #eb6834; }
  .whole { fill: #8a8984; background: #8a8984; }
  .key { width: 12px; height: 12px; border-radius: 3px; display: inline-block; margin-right: 6px; }
  .keys { gap: 16px; }
  .form { margin-top: 12px; }
  .centered { text-align: center; }
  .date { justify-content: center; margin-top: 8px; }
  .more { margin-top: 16px; }
  .editor > p:first-child { margin-top: 0; }
  .tip { min-height: 1.4em; }
`;
