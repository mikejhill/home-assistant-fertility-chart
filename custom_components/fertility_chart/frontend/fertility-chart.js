/**
 * Cards for the Fertility Chart integration: daily entry, the chart, and cycle trends.
 *
 * Plain web components without a build step. All chart text is set with textContent, never as HTML.
 */

const DOMAIN = "fertility_chart";
const PAGE_SIZE = 4;

const DAY_TYPES = {
  peak: "Peak",
  menses: "Menses",
  yellow_plus: "Yellow+",
  peak_plus: "Peak+",
  yellow: "Yellow",
  peak_type: "Peak Type",
  other_mucus: "Other Mucus",
  normal: "Normal",
};

/** Fields in chart order. `parts` are codes that combine; `codes` replace each other. */
const FIELDS = [
  {
    key: "type",
    label: "Type",
    codes: ["0", "2", "2W", "4", "6", "8", "10", "10DL", "10SL", "10WL"],
    parts: ["B", "G", "P", "R", "Y", "C", "K", "L"],
  },
  { key: "frequency", label: "Frequency", codes: ["x1", "x2", "x3", "AD"] },
  { key: "menses", label: "Menses", codes: ["H", "M", "L", "VL"], parts: ["B"] },
  { key: "pain", label: "Abdominal Pain", codes: ["RAP", "LAP"] },
  { key: "intercourse", label: "Intercourse", codes: ["I", "(I)", "[I]", "[(I)]"] },
  { key: "peak", label: "Peak", codes: ["P", "1", "2", "3", "Y", "Y1", "Y2", "Y3"] },
];
const FIELD_LABELS = Object.fromEntries([
  ...FIELDS.map((field) => [field.key, field.label]),
  ["notes", "Notes"],
]);

const STYLE = `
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
  .before { fill: #2a78d6; } .after { fill: #eb6834; } .whole { fill: #8a8984; }
  .key { width: 12px; height: 12px; border-radius: 3px; display: inline-block; margin-right: 6px; }
  .tip { min-height: 1.4em; }
`;

/** Create an element with properties and children. Strings become text nodes. */
function make(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name === "on") {
      for (const [event, handler] of Object.entries(value)) element.addEventListener(event, handler);
    } else if (name in element && name !== "list") {
      element[name] = value;
    } else if (value !== undefined && value !== null) {
      element.setAttribute(name, value);
    }
  }
  element.append(...children.filter((child) => child !== null && child !== undefined));
  return element;
}

function makeSvg(tag, attributes = {}, ...children) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

/** Calendar dates are ISO text; arithmetic is done in UTC so time zones cannot shift a day. */
const Dates = {
  add(iso, days) {
    const date = new Date(`${iso}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  },
  format(iso, hass, options) {
    return new Intl.DateTimeFormat(hass.locale?.language ?? "en", {
      timeZone: "UTC",
      ...options,
    }).format(new Date(`${iso}T00:00:00Z`));
  },
  long(iso, hass) {
    return this.format(iso, hass, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  },
  short(iso, hass) {
    return this.format(iso, hass, { month: "numeric", day: "numeric" });
  },
  moment(iso, hass) {
    const setting = hass.locale?.time_format;
    const hour12 = setting === "12" ? true : setting === "24" ? false : undefined;
    return new Intl.DateTimeFormat(hass.locale?.language ?? "en", {
      dateStyle: "medium",
      timeStyle: "short",
      hour12,
      timeZone: hass.config?.time_zone,
    }).format(new Date(iso));
  },
};

/** Combine and split codes such as 10 + C + K. Text that does not fit stays as typed. */
const Codes = {
  split(field, value) {
    const codes = [...field.codes].sort((a, b) => b.length - a.length);
    const parts = field.parts ?? [];
    for (const base of [...codes, ""]) {
      const rest = value.slice(base.length);
      if (value.startsWith(base) && [...rest].every((letter) => parts.includes(letter))) {
        return { base, parts: new Set(rest) };
      }
    }
    return { base: "", parts: new Set(), other: true };
  },
  toggle(field, value, code, isPart) {
    const current = this.split(field, value);
    let { base } = current;
    const chosen = current.parts;
    if (isPart) {
      if (!chosen.delete(code)) chosen.add(code);
    } else {
      base = base === code ? "" : code;
    }
    return base + (field.parts ?? []).filter((part) => chosen.has(part)).join("");
  },
};

/** The form for one day. Unsaved changes survive updates from elsewhere. */
class DayEditor {
  constructor(card, onSaved) {
    this.card = card;
    this.onSaved = onSaved;
    this.root = make("div");
  }

  async open(date) {
    this.date = date;
    this.error = "";
    const request = (this.request = Symbol("request"));
    try {
      const day = await this.card.ask("day", { date });
      if (request !== this.request) return;
      this.saved = day.observation;
      this.draft = { ...day.observation };
      this.history = day.history;
    } catch (error) {
      if (request !== this.request) return;
      this.error = error.message;
      this.draft = null;
    }
    this.render();
  }

  get dirty() {
    return Boolean(this.draft) && Object.keys(this.draft).some((key) => this.draft[key] !== this.saved[key]);
  }

  async refresh() {
    if (this.date && !this.dirty && !this.busy) await this.open(this.date);
  }

  async save(changes) {
    this.busy = true;
    this.error = "";
    this.render();
    try {
      await this.card.ask("save_day", { date: this.date, changes });
      this.busy = false;
      await this.open(this.date);
      this.onSaved?.();
    } catch (error) {
      this.busy = false;
      this.error = error.message;
      this.render();
    }
  }

  changes() {
    return Object.fromEntries(
      Object.entries(this.draft).filter(([key, value]) => value !== this.saved[key]),
    );
  }

  render() {
    if (!this.draft) {
      this.root.replaceChildren(make("p", { className: "error", role: "alert" }, this.error));
      return;
    }
    const empty = Object.values(this.saved).every((value) => value === "");
    const saveButton = make(
      "button",
      { className: "primary", on: { click: () => this.save(this.changes()) } },
      this.busy ? "Saving…" : "Save",
    );
    const undoButton = make(
      "button",
      {
        on: {
          click: () => {
            this.draft = { ...this.saved };
            this.render();
          },
        },
      },
      "Undo Changes",
    );
    const quickButton = make(
      "button",
      {
        className: "primary",
        disabled: this.busy,
        on: { click: () => this.save({ type: "0", frequency: "AD" }) },
      },
      "Save 0, All Day",
    );
    this.updateSave = () => {
      saveButton.disabled = undoButton.disabled = !this.dirty || this.busy;
      quickButton.hidden = !empty || this.dirty;
    };
    this.updateSave();
    this.root.replaceChildren(
      quickButton,
      ...FIELDS.map((field) => this.renderField(field)),
      this.renderNotes(),
      make(
        "div",
        { className: "row actions save" },
        saveButton,
        undoButton,
      ),
      ...(this.error ? [make("p", { className: "error", role: "alert" }, this.error)] : []),
      this.renderHistory(),
    );
  }

  renderField(field) {
    // Update in place while typing. Rebuilding on blur would swallow the click that caused it.
    const chips = [];
    const mark = () => {
      const { base, parts } = Codes.split(field, this.draft[field.key]);
      for (const [button, code, isPart] of chips) {
        button.setAttribute("aria-pressed", String(isPart ? parts.has(code) : base === code));
      }
    };
    const changed = () => {
      this.draft[field.key] = input.value;
      mark();
      this.updateSave();
    };
    const input = make("input", {
      value: this.draft[field.key],
      maxLength: 100,
      autocomplete: "off",
      autocapitalize: "off",
      "aria-label": `${field.label} Code`,
      on: { input: changed },
    });
    const chip = (code, isPart) => {
      const button = make(
        "button",
        {
          type: "button",
          on: {
            click: () => {
              input.value = Codes.toggle(field, this.draft[field.key], code, isPart);
              changed();
            },
          },
        },
        isPart ? `+${code}` : code,
      );
      chips.push([button, code, isPart]);
      return button;
    };
    const root = make(
      "div",
      { className: "field", role: "group", "aria-label": field.label },
      make(
        "div",
        { className: "field-head" },
        make("span", {}, field.label),
        input,
      ),
      make(
        "div",
        { className: "chips" },
        ...field.codes.map((code) => chip(code, false)),
        ...(field.parts ?? []).map((code) => chip(code, true)),
      ),
    );
    mark();
    return root;
  }

  renderNotes() {
    return make(
      "div",
      { className: "field" },
      make("div", { className: "field-head" }, "Notes"),
      make("textarea", {
        value: this.draft.notes,
        maxLength: 4000,
        "aria-label": "Notes",
        on: {
          input: (event) => {
            this.draft.notes = event.target.value;
            this.updateSave();
          },
        },
      }),
    );
  }

  renderHistory() {
    if (!this.history.length) return null;
    const describe = (observation) =>
      observation
        ? Object.entries(observation)
            .filter(([, value]) => value)
            .map(([key, value]) => `${FIELD_LABELS[key]} ${value}`)
            .join(", ")
        : "Cleared";
    return make(
      "details",
      {},
      make("summary", { className: "muted small" }, `Saved Versions (${this.history.length})`),
      ...this.history.map((version) =>
        make(
          "p",
          { className: "small" },
          make("span", { className: "muted" }, `${Dates.moment(version.recorded_at, this.card.hass)}: `),
          describe(version.observation),
        ),
      ),
    );
  }
}

/** Shared loading, live updates, and error display. */
class ChartCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.body = make("ha-card");
    this.shadowRoot.append(make("style", {}, STYLE), this.body);
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        { name: "entry_id", selector: { config_entry: { integration: DOMAIN } } },
      ],
      computeLabel: (schema) => (schema.name === "title" ? "Title" : "Chart"),
      computeHelper: (schema) =>
        schema.name === "entry_id" ? "Needed only when there is more than one chart." : undefined,
    };
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config) {
    this.config = config;
    if (this.started) this.start();
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  set hass(hass) {
    const reconnected = this._hass && this._hass.connection !== hass.connection;
    this._hass = hass;
    if ((!this.started || reconnected) && this.isConnected) this.start();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    if (this._hass && !this.started) this.start();
  }

  disconnectedCallback() {
    this.stop();
  }

  stop() {
    this.started = false;
    this.unsubscribe?.then((off) => off()).catch(() => undefined);
    this.unsubscribe = undefined;
  }

  async start() {
    this.stop();
    this.started = true;
    this.unsubscribe = this._hass.connection.subscribeMessage(() => this.reload(), this.message("subscribe"));
    this.unsubscribe.catch(() => undefined);
    await this.reload();
  }

  message(command, data = {}) {
    return {
      type: `${DOMAIN}/${command}`,
      ...(this.config?.entry_id ? { entry_id: this.config.entry_id } : {}),
      ...data,
    };
  }

  ask(command, data) {
    return this._hass.connection.sendMessagePromise(this.message(command, data));
  }

  async reload() {
    try {
      await this.load();
    } catch (error) {
      this.body.replaceChildren(
        this.heading(),
        make("p", { className: "error", role: "alert" }, error.message ?? "The chart cannot be loaded"),
        make("button", { on: { click: () => this.start() } }, "Try Again"),
      );
    }
  }

  heading() {
    return make("h2", {}, this.config?.title ?? this.constructor.title);
  }
}

class EntryCard extends ChartCard {
  static title = "Daily Entry";

  async load() {
    const previousToday = this.overview?.today;
    this.overview = await this.ask("overview");
    const { today } = this.overview;
    this.editor ??= new DayEditor(this);
    if (!this.date || (this.date === previousToday && !this.editor.dirty)) this.date = today;
    if (this.editor.date === this.date) await this.editor.refresh();
    else await this.editor.open(this.date);
    this.render();
  }

  async go(date) {
    this.date = date;
    this.confirming = false;
    await this.editor.open(date);
    this.render();
  }

  render() {
    const { today, cycles } = this.overview;
    const cycle = cycles.find((item) => item.start <= this.date);
    const cycleDay = cycle ? (Date.parse(this.date) - Date.parse(cycle.start)) / 86400000 + 1 : null;
    const blocked = this.editor.dirty;
    this.body.replaceChildren(
      this.heading(),
      make(
        "div",
        { className: "row between" },
        make("button", { "aria-label": "Previous Day", on: { click: () => this.leave(Dates.add(this.date, -1)) } }, "‹"),
        make(
          "div",
          { style: "text-align: center" },
          make("div", {}, this.date === today ? `Today, ${Dates.long(today, this.hass)}` : Dates.long(this.date, this.hass)),
          make("div", { className: "muted small" }, cycleDay ? `Cycle day ${cycleDay}` : "Before the first cycle"),
        ),
        make(
          "button",
          { "aria-label": "Next Day", disabled: this.date >= today, on: { click: () => this.leave(Dates.add(this.date, 1)) } },
          "›",
        ),
      ),
      make(
        "div",
        { className: "row", style: "justify-content: center; margin-top: 8px" },
        make("input", {
          type: "date",
          value: this.date,
          max: today,
          "aria-label": "Date",
          on: { change: (event) => event.target.value && this.leave(event.target.value) },
        }),
        this.date === today ? null : make("button", { on: { click: () => this.leave(today) } }, "Go to Today"),
      ),
      ...(this.warning ? [make("p", { className: "error", role: "alert" }, this.warning)] : []),
      ...(cycle
        ? [make("div", { style: "margin-top: 12px" }, this.editor.root)]
        : [make("p", {}, "Start a cycle to record this day.")]),
      this.renderStart(cycle, blocked),
    );
    this.warning = "";
  }

  leave(date) {
    if (this.editor.dirty) {
      this.warning = "Save or undo your changes first.";
      this.render();
      return;
    }
    this.go(date);
  }

  renderStart(cycle) {
    if (cycle?.start === this.date) return null;
    const label = Dates.long(this.date, this.hass);
    if (!this.confirming) {
      return make(
        "div",
        { className: "actions" },
        make(
          "button",
          {
            on: {
              click: () => {
                this.confirming = true;
                this.render();
              },
            },
          },
          "Start New Cycle…",
        ),
      );
    }
    return make(
      "div",
      { className: "actions editor" },
      make("p", { style: "margin-top: 0" }, `Make ${label} day 1 of a new cycle?`),
      make(
        "div",
        { className: "row" },
        make(
          "button",
          {
            on: {
              click: () => {
                this.confirming = false;
                this.render();
              },
            },
          },
          "Cancel",
        ),
        make("button", { className: "primary", on: { click: () => this.startCycle() } }, "Start Cycle"),
      ),
    );
  }

  async startCycle() {
    this.confirming = false;
    try {
      await this.ask("start_cycle", { date: this.date });
      await this.load();
    } catch (error) {
      this.warning = error.message;
      this.render();
    }
  }
}

class GridCard extends ChartCard {
  static title = "Chart";

  constructor() {
    super();
    this.limit = PAGE_SIZE;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6 };
  }

  async load() {
    const [overview, page] = await Promise.all([this.ask("overview"), this.loadCycles()]);
    this.overview = overview;
    this.page = page;
    await this.editor?.refresh();
    this.render();
  }

  /** The server sends at most 50 cycles at a time. */
  async loadCycles() {
    const cycles = [];
    let total = Infinity;
    while (cycles.length < Math.min(this.limit, total)) {
      const limit = Math.min(50, this.limit - cycles.length);
      const page = await this.ask("cycles", { offset: cycles.length, limit });
      total = page.total;
      cycles.push(...page.cycles);
      if (!page.cycles.length) break;
    }
    return { total, cycles };
  }

  render() {
    const scroll = Object.fromEntries(
      [...this.body.querySelectorAll(".grid")].map((grid) => [grid.dataset.start, grid.scrollLeft]),
    );
    const { cycles, total } = this.page;
    this.body.replaceChildren(
      this.heading(),
      ...(cycles.length ? [] : [make("p", {}, "No cycles yet. Start one on the Daily Entry card.")]),
      ...cycles.map((cycle) => this.renderCycle(cycle)),
      cycles.length < total
        ? make(
            "button",
            {
              style: "margin-top: 16px",
              on: {
                click: () => {
                  this.limit += PAGE_SIZE * 2;
                  this.reload();
                },
              },
            },
            `Show Older Cycles (${total - cycles.length})`,
          )
        : null,
      this.renderReview(),
      make(
        "div",
        { className: "legend" },
        ...Object.entries(DAY_TYPES).map(([key, label]) => make("span", { className: `badge ${key}` }, label)),
      ),
    );
    for (const grid of this.body.querySelectorAll(".grid")) {
      const isCurrent = grid.dataset.start === cycles[0].start;
      grid.scrollLeft = scroll[grid.dataset.start] ?? (isCurrent ? grid.scrollWidth : 0);
    }
  }

  renderCycle(cycle) {
    const stats = [
      ["Days", cycle.length],
      ["Menses Days", cycle.menses_days],
      ["Intercourse", cycle.intercourse_count],
      ["Peak Days", cycle.peak_days],
      ["Final Peak Day", cycle.final_peak_day ?? "–"],
      ["Days Post Peak", cycle.days_post_peak ?? "–"],
    ];
    const selected = cycle.days.some((day) => day.date === this.selected);
    const grid = make(
      "div",
      { className: "grid" },
      make(
        "div",
        { className: "labels" },
        ...["Day", "Date", "Type", "Frequency", "Menses", "Pain", "Intercourse", "Peak", "Notes"].map((text) =>
          make("span", {}, text),
        ),
      ),
      ...cycle.days.map((day) => this.renderDay(day)),
    );
    grid.dataset.start = cycle.start;
    return make(
      "section",
      { className: "cycle" },
      make("strong", {}, Dates.long(cycle.start, this.hass)),
      make(
        "div",
        { className: "stats small muted" },
        ...stats.map(([label, value]) => make("span", {}, `${label}: ${value}`)),
      ),
      grid,
      selected ? this.renderEditor() : null,
    );
  }

  renderDay(day) {
    const type = day.day_type ?? "none";
    const cell = (text) => make("span", { className: `code ${type}` }, text);
    const label = [Dates.long(day.date, this.hass), DAY_TYPES[type] ?? "No day type"];
    for (const [key, name] of Object.entries(FIELD_LABELS)) if (day[key]) label.push(`${name} ${day[key]}`);
    return make(
      "button",
      {
        className: "day",
        title: label.join("\n"),
        "aria-label": label.join(", "),
        "aria-pressed": String(day.date === this.selected),
        on: { click: () => this.select(day.date) },
      },
      make("span", { className: "muted" }, String(day.cycle_day)),
      make("span", {}, Dates.short(day.date, this.hass)),
      cell(day.type),
      cell(day.frequency),
      cell(day.menses),
      cell(day.pain),
      cell(day.intercourse),
      cell(day.peak),
      make("span", {}, day.notes ? "✎" : ""),
    );
  }

  async select(date) {
    if (this.editor?.dirty) return;
    this.selected = this.selected === date ? null : date;
    this.editor = this.selected ? new DayEditor(this) : null;
    await this.editor?.open(date);
    this.render();
  }

  renderEditor() {
    return make(
      "div",
      { className: "editor" },
      make(
        "div",
        { className: "row between" },
        make("strong", {}, Dates.long(this.selected, this.hass)),
        make(
          "button",
          {
            on: {
              click: () => {
                this.selected = null;
                this.editor = null;
                this.render();
              },
            },
          },
          "Close",
        ),
      ),
      this.editor.root,
    );
  }

  renderReview() {
    const { review } = this.overview;
    if (!review.length) return null;
    return make(
      "details",
      {},
      make("summary", {}, `Check These Entries (${review.length})`),
      make("p", { className: "muted small" }, "Unknown codes and missing days. Nothing is changed for you."),
      ...review.map((item) =>
        make(
          "p",
          { className: "small" },
          `${Dates.long(item.date, this.hass)}: `,
          item.field === "missing"
            ? "nothing recorded from this day until the next entry"
            : `${FIELD_LABELS[item.field]} “${item.value}”`,
        ),
      ),
    );
  }
}

class TrendsCard extends ChartCard {
  static title = "Cycle Trends";

  constructor() {
    super();
    this.count = 12;
  }

  async load() {
    this.overview = await this.ask("overview");
    this.render();
  }

  render() {
    const cycles = this.overview.cycles.filter((cycle) => cycle.length > 0);
    const shown = cycles.slice(0, this.count);
    const range = (count, label) =>
      make(
        "button",
        {
          "aria-pressed": String(this.count === count),
          on: {
            click: () => {
              this.count = count;
              this.render();
            },
          },
        },
        label,
      );
    this.tip = make("p", { className: "tip small", "aria-live": "polite" }, "Select a bar for details");
    this.body.replaceChildren(
      this.heading(),
      make("div", { className: "row" }, range(12, "Last 12"), range(24, "Last 24"), range(Infinity, "All")),
      ...(shown.length ? [this.tip, this.renderBars([...shown].reverse())] : [make("p", {}, "No cycles yet")]),
      make(
        "div",
        { className: "row small", style: "gap: 16px" },
        ...[
          ["#2a78d6", "Through Final Peak Day"],
          ["#eb6834", "Days Post Peak"],
          ["#8a8984", "No Peak Recorded"],
        ].map(([color, label]) =>
          make("span", {}, make("span", { className: "key", style: `background: ${color}` }), label),
        ),
      ),
      this.renderTable(shown),
    );
    const scroll = this.body.querySelector(".scroll");
    if (scroll) scroll.scrollLeft = scroll.scrollWidth;
  }

  describe(cycle) {
    const parts = [`${Dates.long(cycle.start, this.hass)}: ${cycle.length} days`];
    if (cycle.final_peak_day !== null) {
      parts.push(`final peak day ${cycle.final_peak_day}`, `${cycle.days_post_peak} days post peak`);
    }
    if (cycle === this.overview.cycles[0]) parts.push("still in progress");
    return parts.join(", ");
  }

  renderBars(cycles) {
    const height = 200;
    const step = 26;
    const width = cycles.length * step + 4;
    const top = Math.ceil(Math.max(...cycles.map((cycle) => cycle.length)) / 10) * 10;
    const y = (days) => 10 + height * (1 - days / top);
    const svg = makeSvg("svg", { width, height: height + 34, role: "group", "aria-label": "Days per cycle" });
    const axis = makeSvg("svg", { width: 26, height: height + 34, "aria-hidden": "true" });
    const interval = top > 50 ? 20 : 10;
    for (let tick = 0; tick <= top; tick += interval) {
      svg.append(
        makeSvg("line", { x1: 0, x2: width, y1: y(tick), y2: y(tick), stroke: "var(--divider-color)" }),
      );
      axis.append(makeSvg("text", { x: 20, y: y(tick) + 4, "text-anchor": "end" }, String(tick)));
    }
    cycles.forEach((cycle, index) => {
      const x = index * step + 5;
      const bar = (from, to, name) =>
        makeSvg("rect", { x, width: 16, y: y(to), height: Math.max(y(from) - y(to) - 1, 0), rx: 2, class: name });
      const peak = cycle.final_peak_day;
      const show = () => {
        this.tip.textContent = this.describe(cycle);
      };
      const group = makeSvg(
        "g",
        { tabindex: 0, role: "img", "aria-label": this.describe(cycle) },
        makeSvg("rect", { x: x - 5, width: step, y: 0, height: height + 10, fill: "transparent" }),
        ...(peak === null
          ? [bar(0, cycle.length, "whole")]
          : [bar(0, peak, "before"), bar(peak, cycle.length, "after")]),
      );
      for (const event of ["pointerenter", "click", "focus"]) group.addEventListener(event, show);
      svg.append(group);
      if (index % 2 === 0) {
        svg.append(
          makeSvg(
            "text",
            { x: x + 8, y: height + 26, "text-anchor": "middle" },
            Dates.format(cycle.start, this.hass, { month: "numeric", year: "2-digit" }),
          ),
        );
      }
    });
    return make("div", { className: "plot" }, axis, make("div", { className: "scroll" }, svg));
  }

  renderTable(cycles) {
    if (!cycles.length) return null;
    const head = ["Start", "Days", "Menses Days", "Intercourse", "Peak Days", "Final Peak Day", "Days Post Peak"];
    return make(
      "details",
      {},
      make("summary", {}, "Show Table"),
      make(
        "div",
        { className: "scroll" },
        make(
          "table",
          {},
          make("tr", {}, ...head.map((text) => make("th", {}, text))),
          ...cycles.map((cycle) =>
            make(
              "tr",
              {},
              ...[
                Dates.format(cycle.start, this.hass, { year: "numeric", month: "short", day: "numeric" }),
                cycle.length,
                cycle.menses_days,
                cycle.intercourse_count,
                cycle.peak_days,
                cycle.final_peak_day ?? "–",
                cycle.days_post_peak ?? "–",
              ].map((value) => make("td", {}, String(value))),
            ),
          ),
        ),
      ),
    );
  }
}

const CARDS = [
  ["fertility-chart-entry", EntryCard, "Fertility Chart: Daily Entry", "Record a day and start cycles."],
  ["fertility-chart-grid", GridCard, "Fertility Chart: Chart", "Every cycle, day by day, with editing."],
  ["fertility-chart-trends", TrendsCard, "Fertility Chart: Trends", "Cycle length and days post peak over time."],
];
window.customCards ??= [];
for (const [type, card, name, description] of CARDS) {
  if (customElements.get(type)) continue;
  customElements.define(type, card);
  window.customCards.push({ type, name, description, preview: false });
}
