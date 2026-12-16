import { parse } from "acorn";

export function diagnose(lang: string, source: string) {
  try {
    if (lang === "json") JSON.parse(source);
    if (lang === "js") parse(source, { ecmaVersion: "latest" });
  } catch (err) {
    const error = err as SyntaxError & { pos?: number };
    const index =
      error.pos ??
      Number(
        error.message.match(/position (\d+)/)?.[1] ??
          (error.message.includes("end") ? source.length : 0),
      );
    const lines = source.slice(0, index).split("\n");
    return {
      index,
      text:
        "Line " +
        lines.length +
        ", column " +
        (lines.at(-1)!.length + 1) +
        " · " +
        error.message,
    };
  }
}
