import fs from "node:fs";

/* Bundles the split CSS sources into one cached file. Order matters. */
const parts = ["fonts", "tokens", "base", "layout", "components", "scene", "motion"];

export default class {
  data() {
    return { permalink: "/assets/css/site.css", eleventyExcludeFromCollections: true };
  }
  render() {
    return parts
      .map((p) => fs.readFileSync(new URL(`./assets/css/${p}.css`, import.meta.url), "utf8"))
      .join("\n")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s*\n\s*/g, "\n")
      .replace(/\s*([{};])\s*/g, "$1")
      .replace(/;}/g, "}")
      .trim();
  }
}
