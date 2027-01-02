/** @file The guide to the codes: closed until someone wants it. */

import { Elements } from "../shared/elements.ts";
import { FIELDS } from "./fields.ts";

/** Explains every code, field by field. */
export class CodeGuide {
  /** Return the guide, with more content after the codes when given. */
  static render(...more: readonly HTMLElement[]): HTMLElement {
    return Elements.html(
      "details",
      { properties: { className: "guide" } },
      Elements.styled("summary", "muted small", "Guide"),
      ...FIELDS.map(({ label, codes, parts }) =>
        Elements.styled(
          "div",
          "small guide-field",
          Elements.html("strong", {}, label),
          ...[...codes, ...parts].map(({ code, term }) =>
            Elements.html(
              "span",
              {},
              Elements.html("code", {}, code),
              ` ${term}`,
            ),
          ),
        ),
      ),
      ...more,
    );
  }
}
