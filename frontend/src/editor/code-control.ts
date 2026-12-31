/** @file One field of the form: a text box and a button for every code. */

import { CodeText } from "../chart/index.ts";
import type { CodeField } from "../chart/index.ts";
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
  readonly #buttons: readonly CodeButton[];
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
    this.#buttons = [
      ...field.codes.map((code) => this.#codeButton(code)),
      ...field.parts.map((part) => this.#partButton(part)),
    ];
    this.root = this.#layOut();
    this.#mark();
  }

  /** Return the button for a base code. */
  #codeButton(code: string): CodeButton {
    return {
      element: this.#button(code, (text) => text.withBase(code)),
      isChosen: (text) => text.base === code,
    };
  }

  /** Return the button for an added letter. */
  #partButton(part: string): CodeButton {
    return {
      element: this.#button(`+${part}`, (text) => text.withPart(part)),
      isChosen: (text) => text.parts.has(part),
    };
  }

  /** Return a button that rewrites the text. */
  #button(label: string, press: (text: CodeText) => string): HTMLButtonElement {
    return Elements.button(
      label,
      () => {
        this.#input.value = press(this.#text);
        this.#update();
      },
      { properties: { type: "button" } },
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

  /** Show which buttons the text includes. */
  #mark(): void {
    for (const { element, isChosen } of this.#buttons)
      element.setAttribute("aria-pressed", String(isChosen(this.#text)));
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
      Elements.styled(
        "div",
        "chips",
        ...this.#buttons.map((button) => button.element),
      ),
    );
    root.role = "group";
    root.ariaLabel = label;
    return root;
  }
}
