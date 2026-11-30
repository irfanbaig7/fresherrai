import { useEffect, useRef, useState } from 'react'
import { FiTerminal, FiX } from 'react-icons/fi'
import Editor from '@monaco-editor/react'
import { runJavaScript } from './runJavaScript'

const LANG_OPTIONS = ["javascript", "python", "java", "cpp"];

const DEFAULT_CODE = {
  javascript: `// Write your solution here
function solution() {
  // your code
}`,
  python: `# Write your solution here
def solution():
    pass`,
  java: `// Write your solution here
public class Solution {
    public static void main(String[] args) {
        // your code
    }
}`,
  cpp: `// Write your solution here
#include <iostream>
using namespace std;

int main() {
    // your code
    return 0;
}`,
};

function loadCodeDrafts(storageKey, initialCode) {
  const drafts = initialCode ? { ...DEFAULT_CODE, [initialCode.language]: initialCode.source } : DEFAULT_CODE
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey))
    return Object.fromEntries(LANG_OPTIONS.map(language => [
      language, typeof stored?.[language] === 'string' ? stored[language].slice(0, 16000) : drafts[language],
    ]))
  } catch {
    return drafts
  }
}

export default function CodeEditor({ onClose, onSubmitCode, initialCode, storageKey }) {
  const dialogRef = useRef(null)
  const [language, setLanguage] = useState(initialCode?.language ?? 'javascript')
  const [drafts, setDrafts] = useState(() => loadCodeDrafts(storageKey, initialCode))
  const [plainText, setPlainText] = useState(false)
  const code = drafts[language]
  const runner = useRef(null)
  const [output, setOutput] = useState(null)
  const [running, setRunning] = useState(false)

  useEffect(() => () => runner.current?.(), [])

  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(drafts)) } catch { /* Drafts remain usable without storage. */ }
  }, [drafts, storageKey])

  function run() {
    if (runner.current || language !== "javascript" || !code.trim() || code.length > 16000) return
    setOutput(null)
    setRunning(true)
    runner.current = runJavaScript(code, result => {
      runner.current = null
      setOutput(result)
      setRunning(false)
    })
  }

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function updateCode(value) {
    setDrafts(current => ({ ...current, [language]: value ?? '' }))
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="code-editor-title"
      onCancel={event => { event.preventDefault(); onClose() }}
      className="m-auto h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden interview-studio backdrop:bg-[var(--fai-backdrop)]">
      <div className="flex h-full flex-col">
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[var(--fai-line)] p-3">
          <h2 id="code-editor-title" className="mr-auto inline-flex items-center gap-2 text-sm font-semibold">
            <FiTerminal aria-hidden /> Code editor
          </h2>
          <button type="button" onClick={onClose} aria-label="Close code editor"
            className="grid size-11 place-items-center rounded-lg hover:bg-[var(--fai-field)]">
            <FiX size={18} aria-hidden />
          </button>
          <div className="flex w-full flex-wrap items-center gap-2">
            <select value={language} disabled={running} onChange={event => { setLanguage(event.target.value); setOutput(null) }} aria-label="Code language"
              className="min-h-11 rounded-lg border border-[var(--fai-field-border)] field-surface px-3 text-sm capitalize">
              {LANG_OPTIONS.map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
            <button type="button" aria-pressed={plainText} onClick={() => setPlainText(value => !value)}
              className="min-h-11 rounded-lg border border-[var(--fai-field-border)] px-3 text-sm hover:bg-[var(--fai-field)] aria-pressed:bg-[var(--fai-accent-soft)]">
              Plain text
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1">
          {plainText
            ? <textarea aria-label="Code" value={code} onChange={event => updateCode(event.target.value)}
                spellCheck={false} maxLength={16000} className="h-full w-full resize-none field-surface p-4 font-mono text-sm" />
            : <Editor height="100%" path={language} language={language} value={code} onChange={updateCode} theme="vs-dark"
                options={{ ariaLabel: 'Code', fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false, wordWrap: 'on' }} />}
        </div>
        <section className="border-t border-[var(--fai-line)] p-3">
          <h3 className="text-sm font-semibold">Output</h3>
          <p className="text-xs text-[var(--fai-muted)]">{language === "javascript" ? "Runs in your browser. Use console.log to inspect values." : "Browser execution is available for JavaScript. This language supports static code review."}</p>
          {code.length > 16000 && <p role="alert" className="text-sm text-[var(--fai-danger)]">Use 16,000 characters or fewer.</p>}
          {running && <p role="status">Running JavaScript...</p>}
          {output && <pre role={output.error ? "alert" : "status"} className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-words font-mono text-sm">
            {output.lines.join("\n")}{output.error && <span className="block text-[var(--fai-danger)]">{output.error}</span>}
            {!output.error && !output.lines.length && "Finished with no output."}
          </pre>}
        </section>
        <footer className="flex flex-wrap justify-end gap-2 border-t border-[var(--fai-line)] p-3">
          <button type="button" onClick={run} disabled={running || language !== "javascript" || !code.trim() || code.length > 16000}
            className="min-h-11 border border-[var(--fai-line)] px-4 text-sm font-semibold disabled:opacity-50">Run code</button>
          <button type="button" onClick={() => onSubmitCode({ language, source: code })} disabled={running || !code.trim() || code.length > 16000}
            className="min-h-11 rounded-xl bg-[var(--fai-action)] hover:bg-[var(--fai-action-hover)] px-4 text-sm font-semibold text-[var(--fai-on-action)] disabled:opacity-50">
            Add to answer
          </button>
        </footer>
      </div>
    </dialog>
  )
}
