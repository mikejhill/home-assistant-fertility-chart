/** @file One field of the form: a text box and a button for every code. */

import { CodeText } from "../chart/index.ts";
import type { Code, CodeField } from "../chart/index.ts";
import { Elements } from "../shared/elements.ts";

/** A code button and whether the field's text includes its code. */
interface CodeButton {
  readonly element: HTMLButtonElement;
  readonly isChosen: (text: CodeText) => boolean;
}

/** Updates in place while typing: rebuilding on blur would swallow the click that caused it. */
export class CodeControl {
  readonly root: HTMLElement;
  readonly #field: CodeField;
  readonly #input: HTMLInputElement;
  readonly #codes: readonly CodeButton[];
  readonly #parts: readonly CodeButton[];
  readonly #partsRow: HTMLElement;
  readonly #changed: (value: string) => void;

  constructor(
    field: CodeField,
    value: string,
    changed: (value: string) => void,
  ) {
    this.#field = field;
    this.#changed = changed;
    this.#input = Elements.html("input", {
      properties: {
        value,
        maxLength: 100,
        autocomplete: "off",
        autocapitalize: "off",
      },
      attributes: { "aria-label": `${field.label} Code` },
      on: {
        input: () => {
          this.#update();
        },
      },
    });
    this.#codes = field.codes.map((code) => this.#codeButton(code));
    this.#parts = field.parts.map((part) => this.#partButton(part));
    this.#partsRow = CodeControl.#row(
      "chips parts",
      this.#hasOwnRow ? this.#parts : [],
    );
    this.root = this.#layOut();
    this.#mark();
  }

  /** Whether the letters belong to some codes only. */
  get #hasOwnRow(): boolean {
    return this.#field.partsFollow !== undefined;
  }

  /** Return the button for a base code. */
  #codeButton({ code, term }: Code): CodeButton {
    return {
      element: this.#button(term, code, (text) => text.withBase(code)),
      isChosen: (text) => text.base === code,
    };
  }

  /** Return the button for an added letter. */
  #partButton({ code: part, term }: Code): CodeButton {
    return {
      element: this.#button(term, part, (text) => text.withPart(part)),
      isChosen: (text) => text.parts.has(part),
    };
  }

  /** Return a button that shows a code, explains it on hover, and rewrites the text. */
  #button(
    term: string,
    code: string,
    press: (text: CodeText) => string,
  ): HTMLButtonElement {
    return Elements.html(
      "button",
      {
        properties: { type: "button", title: term },
        on: {
          click: () => {
            this.#input.value = press(this.#text);
            this.#update();
          },
        },
      },
      code,
    );
  }

  /** Return a row of buttons. */
  static #row(className: string, buttons: readonly CodeButton[]): HTMLElement {
    return Elements.styled(
      "div",
      className,
      ...buttons.map((button) => button.element),
    );
  }

  /** The typed text, split into its codes. */
  get #text(): CodeText {
    return CodeText.split(this.#field, this.#input.value);
  }

  /** Report the new text. */
  #update(): void {
    this.#mark();
    this.#changed(this.#input.value);
  }

  /** Show which buttons the text includes, and the letters only where they belong. */
  #mark(): void {
    const text = this.#text;
    for (const { element, isChosen } of [...this.#codes, ...this.#parts])
      element.setAttribute("aria-pressed", String(isChosen(text)));
    const { partsFollow } = this.#field;
    this.#partsRow.hidden =
      partsFollow === undefined ||
      (text.parts.size === 0 && !partsFollow.includes(text.base));
  }

  /** Arrange the box and the buttons. */
  #layOut(): HTMLElement {
    const { label } = this.#field;
    const root = Elements.styled(
      "div",
      "field",
      Elements.styled(
        "div",
        "field-head",
        Elements.html("span", {}, label),
        this.#input,
      ),
      CodeControl.#row(
        "chips",
        // Letters that fit every code need no row of their own
        this.#hasOwnRow ? this.#codes : [...this.#codes, ...this.#parts],
      ),
      this.#partsRow,
    );
    root.role = "group";
    root.ariaLabel = label;
    return root;
  }
}
