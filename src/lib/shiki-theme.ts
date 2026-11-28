import type { ThemeRegistrationRaw } from "shiki";

/** A restrained syntax theme drawn from the blueprint palette: ink, cyan and one warm accent for literals. */
export const blueprintTheme: ThemeRegistrationRaw = {
  name: "blueprint",
  type: "dark",
  colors: {
    "editor.background": "#071a33",
    "editor.foreground": "#dbe7f7",
  },
  settings: [
    { settings: { background: "#071a33", foreground: "#dbe7f7" } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#6684aa", fontStyle: "italic" } },
    { scope: ["keyword", "storage", "storage.type", "storage.modifier", "keyword.operator.new"], settings: { foreground: "#7cc4ff" } },
    { scope: ["string", "string.quoted", "string.template", "markup.inline.raw"], settings: { foreground: "#f2d28b" } },
    { scope: ["constant.numeric", "constant.language", "constant.character", "support.constant"], settings: { foreground: "#ffab91" } },
    { scope: ["entity.name.function", "support.function", "meta.function-call entity.name.function"], settings: { foreground: "#ffffff" } },
    { scope: ["entity.name.type", "entity.name.class", "support.type", "support.class"], settings: { foreground: "#a8e1ff" } },
    { scope: ["variable.parameter", "meta.parameter"], settings: { foreground: "#c9d8ee" } },
    { scope: ["entity.name.tag", "meta.tag"], settings: { foreground: "#7cc4ff" } },
    { scope: ["entity.other.attribute-name"], settings: { foreground: "#a8e1ff" } },
    { scope: ["punctuation", "meta.brace", "keyword.operator"], settings: { foreground: "#8aa5c8" } },
    { scope: ["variable.other.property", "meta.object-literal.key", "support.type.property-name"], settings: { foreground: "#c9e4ff" } },
  ],
};
