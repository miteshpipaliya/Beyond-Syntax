import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { linter, lintGutter } from "@codemirror/lint";
import { diagnose } from "./diagnostics";
import { useMemo } from "react";

export default function Editor({
  lang,
  value,
  change,
  onJump,
}: {
  lang: string;
  value: string;
  change: (t: string) => void;
  onJump: (jump: (index: number) => void) => void;
}) {
  const extensions = useMemo(
    () =>
      ["json", "js"].includes(lang)
        ? [
            lang === "json" ? json() : javascript(),
            lintGutter(),
            linter(
              (view) => {
                const problem = diagnose(lang, view.state.doc.toString());
                return problem
                  ? [
                      {
                        from: problem.index,
                        to: Math.min(view.state.doc.length, problem.index + 1),
                        severity: "error",
                        message: problem.text,
                      },
                    ]
                  : [];
              },
              { delay: 250 },
            ),
          ]
        : [],
    [lang],
  );
  return (
    <CodeMirror
      value={value}
      onChange={change}
      theme="dark"
      height="245px"
      extensions={extensions}
      onCreateEditor={(view) =>
        onJump((index) => {
          view.dispatch({
            selection: { anchor: Math.min(index, view.state.doc.length) },
            scrollIntoView: true,
          });
          view.focus();
        })
      }
    />
  );
}
