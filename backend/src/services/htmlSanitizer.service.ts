import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "section",
  "div",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "button",
  "a",
  "ul",
  "li",
  "img",
  "span"
];

const allowedAttributes: Record<string, string[]> = {
  section: ["class", "id", "style"],
  div: ["class", "id", "style"],
  h1: ["class", "id", "style"],
  h2: ["class", "id", "style"],
  h3: ["class", "id", "style"],
  h4: ["class", "id", "style"],
  h5: ["class", "id", "style"],
  h6: ["class", "id", "style"],
  p: ["class", "id", "style"],
  button: ["class", "id", "style", "type"],
  a: ["class", "id", "style", "href", "target", "rel"],
  ul: ["class", "id", "style"],
  li: ["class", "id", "style"],
  img: ["class", "id", "style", "src", "alt", "width", "height"],
  span: ["class", "id", "style"]
};

const allowedSchemes = ["http", "https", "mailto"];

export function sanitizeGeneratedHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes,
    allowedSchemes,
    allowProtocolRelative: false,
    allowedSchemesAppliedToAttributes: ["href", "src"],
    disallowedTagsMode: "discard",
    parser: {
      lowerCaseAttributeNames: true
    }
  }).trim();
}
