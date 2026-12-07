let ready, instance, view, previous;
function loadMonaco() {
  if (!ready)
    ready = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "./vendor/monaco/min/vs/loader.js";
      script.onerror = () => reject(Error("Local Monaco loader unavailable."));
      script.onload = () => {
        window.require.config({ paths: { vs: "./vendor/monaco/min/vs" } });
        window.require(
          ["vs/editor/editor.main"],
          () => {
            const m = window.monaco;
            m.languages.register({ id: "luau" });
            m.languages.setMonarchTokensProvider("luau", {
              keywords: [
                "local",
                "function",
                "return",
                "end",
                "for",
                "while",
                "do",
                "if",
                "then",
                "else",
                "elseif",
                "in",
                "type",
                "export",
                "continue",
                "true",
                "false",
                "nil",
                "and",
                "or",
                "not",
                "repeat",
                "until",
                "break",
              ],
              tokenizer: {
                root: [
                  [/--\[\[/, "comment", "@block"],
                  [/--.*/, "comment"],
                  [/"[^"]*"|'[^']*'/, "string"],
                  [/\b\d+(\.\d+)?\b/, "number"],
                  [
                    /[a-zA-Z_]\w*/,
                    {
                      cases: {
                        "@keywords": "keyword",
                        "@default": "identifier",
                      },
                    },
                  ],
                ],
                block: [
                  [/\]\]/, "comment", "@pop"],
                  [/./, "comment"],
                ],
              },
            });
            m.languages.setLanguageConfiguration("luau", {
              comments: { lineComment: "--", blockComment: ["--[[", "]]"] },
              brackets: [
                ["(", ")"],
                ["[", "]"],
                ["{", "}"],
              ],
              folding: { offSide: true },
            });
            m.editor.defineTheme("luavex", {
              base: "vs-dark",
              inherit: true,
              rules: [
                { token: "keyword", foreground: "F0F0F0" },
                { token: "comment", foreground: "909090" },
                { token: "number", foreground: "D8AD83" },
                { token: "string", foreground: "A8D5BE" },
              ],
              colors: {
                "editor.background": "#0D0D0D",
                "editorLineNumber.foreground": "#929292",
                "editorCursor.foreground": "#F0F0F0",
                "editor.lineHighlightBackground": "#171717",
                "editor.selectionBackground": "#454545",
                "minimap.background": "#101010",
              },
            });
            resolve(m);
          },
          reject,
        );
      };
      document.head.append(script);
    });
  return ready;
}
export function dispose() {
  if (instance) {
    view = instance.saveViewState();
    const model = instance.getModel();
    instance.dispose();
    model.dispose();
    instance = null;
  }
}
export async function mount(node, data, prefs, onBuild, onDownload, {readOnly=false}={}) {
  const m = await loadMonaco();
  if (!node.isConnected) return;
  instance = m.editor.create(node, {
    value: data.source,
    readOnly,
    lineNumbers: "on",
    language: "luau",
    theme: document.documentElement.dataset.theme === "light" ? "vs" : "luavex",
    automaticLayout: true,
    fontSize: Number(prefs.size),
    tabSize: Number(prefs.tabs),
    minimap: { enabled: prefs.minimap },
    wordWrap: prefs.wrap ? "on" : "off",
    folding: true,
    showFoldingControls: "always",
    scrollBeyondLastLine: false,
    padding: { top: 12 },
    ariaLabel: readOnly ? "Read-only Luau code" : "Luau source editor",
    fontFamily: "Consolas, monospace",
  });
  if(readOnly)return;
  if (previous === data.name && view) instance.restoreViewState(view);
  previous = data.name;
  instance.onDidChangeModelContent(() => {
    data.source = instance.getValue();
  });
  instance.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Enter, onBuild);
  instance.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.KeyS, onDownload);
}
export const fold = (folded) =>
  instance?.getAction(folded ? "editor.foldAll" : "editor.unfoldAll")?.run();
