import { useEffect, useRef, useState } from 'react'
import { FiTerminal, FiX } from 'react-icons/fi'
import Editor from '@monaco-editor/react'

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

export default function CodeEditor({ onClose, onSubmitCode }) {
  const dialogRef = useRef(null)
  const [language, setLanguage] = useState('javascript')
  const [drafts, setDrafts] = useState(DEFAULT_CODE)
  const [plainText, setPlainText] = useState(false)
  const code = drafts[language]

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
      className="m-auto h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0E1016] text-white backdrop:bg-black/70">
      <div className="flex h-full flex-col">
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/15 p-3">
          <h2 id="code-editor-title" className="mr-auto inline-flex items-center gap-2 text-sm font-semibold">
            <FiTerminal aria-hidden /> Code editor
          </h2>
          <button type="button" onClick={onClose} aria-label="Close code editor"
            className="grid size-11 place-items-center rounded-lg hover:bg-white/10">
            <FiX size={18} aria-hidden />
          </button>
          <div className="flex w-full flex-wrap items-center gap-2">
            <select value={language} onChange={event => setLanguage(event.target.value)} aria-label="Code language"
              className="min-h-11 rounded-lg border border-white/25 bg-[#17181E] px-3 text-sm capitalize">
              {LANG_OPTIONS.map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
            <button type="button" aria-pressed={plainText} onClick={() => setPlainText(value => !value)}
              className="min-h-11 rounded-lg border border-white/25 px-3 text-sm hover:bg-white/10 aria-pressed:bg-white/20">
              Plain text
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1">
          {plainText
            ? <textarea aria-label="Code" value={code} onChange={event => updateCode(event.target.value)}
                spellCheck={false} className="h-full w-full resize-none bg-[#17181E] p-4 font-mono text-sm" />
            : <Editor height="100%" path={language} language={language} value={code} onChange={updateCode} theme="vs-dark"
                options={{ ariaLabel: 'Code', fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false, wordWrap: 'on' }} />}
        </div>
        <footer className="flex justify-end border-t border-white/15 p-3">
          <button type="button" onClick={() => onSubmitCode(code)} disabled={!code.trim()}
            className="min-h-11 rounded-lg bg-white px-4 text-sm font-semibold text-[#0A0A0A] disabled:opacity-50">
            Add to answer
          </button>
        </footer>
      </div>
    </dialog>
  )
}
