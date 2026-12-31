/** @file Creates DOM elements. Strings become text nodes, so chart text is never read as HTML. */

/** Handlers by event name. */
type Listeners = Readonly<Record<string, (event: Event) => void>>;

/** What an element may hold; null leaves nothing. */
export type Child = Node | string | null;

/** How to set up a new element. */
export interface ElementOptions<E extends Element> {
  /** Attributes, such as `aria-label`. */
  readonly attributes?: Readonly<Record<string, string>>;
  /** Properties, such as `disabled`. */
  readonly properties?: Partial<E>;
  readonly on?: Listeners;
}

const SVG = "http://www.w3.org/2000/svg";

/** Builds elements with attributes, handlers, and children in one call. */
export class Elements {
  /** Create an HTML element. */
  static html<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    options: ElementOptions<HTMLElementTagNameMap[K]> = {},
    ...children: readonly Child[]
  ): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    Object.assign(element, options.properties);
    Elements.#finish(element, options, children);
    return element;
  }

  /** Create an HTML element that has only a class. */
  static styled<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className: string,
    ...children: readonly Child[]
  ): HTMLElementTagNameMap[K] {
    const element = Elements.html(tag, {}, ...children);
    element.className = className;
    return element;
  }

  /** Create a button that runs an action. */
  static button(
    label: string,
    action: () => void,
    options: ElementOptions<HTMLButtonElement> = {},
  ): HTMLButtonElement {
    return Elements.html(
      "button",
      { ...options, on: { ...options.on, click: action } },
      label,
    );
  }

  /** Create an SVG element. */
  static svg<K extends keyof SVGElementTagNameMap>(
    tag: K,
    attributes: Readonly<Record<string, string | number>> = {},
    ...children: readonly Child[]
  ): SVGElementTagNameMap[K] {
    const element = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes))
      element.setAttribute(name, String(value));
    Elements.#fill(element, children);
    return element;
  }

  /** Add attributes, handlers, and children. */
  static #finish<E extends Element>(
    element: E,
    options: ElementOptions<E>,
    children: readonly Child[],
  ): void {
    for (const [name, value] of Object.entries(options.attributes ?? {}))
      element.setAttribute(name, value);
    for (const [event, handler] of Object.entries(options.on ?? {}))
      element.addEventListener(event, handler);
    Elements.#fill(element, children);
  }

  /** Add the children that exist. */
  static #fill(element: Element, children: readonly Child[]): void {
    element.append(...children.filter((child) => child !== null));
  }
}
