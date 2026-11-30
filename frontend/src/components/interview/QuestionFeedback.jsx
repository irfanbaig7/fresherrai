const tokens = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|return|def|class|function|public|private|static|void|int|if|else|for|while|import|include|new|async|await|try|catch|throw|true|false|null|None|True|False)\b|\b\d+(?:\.\d+)?\b)/g

export function CodeBlock({ source, language }) {
    return <div className="my-2 min-w-0">
        {language && <p className="mb-1 text-xs text-[var(--fai-muted)]">{language}</p>}
        <pre className="interview-code max-w-full overflow-x-auto field-surface p-3 text-sm"><code>
            {source.split(tokens).map((part, index) => index % 2
                ? <span className="font-semibold text-[var(--fai-accent)]" key={index}>{part}</span>
                : part)}
        </code></pre>
    </div>
}

function FeedbackList({ title, items }) {
    if (!items?.length) return null
    return <section>
        <h4 className="font-semibold">{title}</h4>
        <ul className="list-disc space-y-1 pl-5">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </section>
}

export default function QuestionFeedback({ feedback, language }) {
    if (!feedback) return null
    if (!feedback.breakdown?.length) {
        return <div className="space-y-2">
            <p className="font-semibold">Recorded score {feedback.score ?? 0} / 100</p>
            {feedback.feedback && <p>{feedback.feedback}</p>}
            <FeedbackList title="Suggested improvements" items={feedback.improvements} />
        </div>
    }

    return <div className="min-w-0 space-y-3 break-words text-sm">
        <p className="font-semibold">Score {feedback.score} / 100</p>
        <dl className="grid gap-2 sm:grid-cols-2">
            {feedback.breakdown.map(({ criterion, score, weight, reason }) => <div key={criterion} className="field-surface p-3">
                <dt className="font-semibold">{criterion} <span className="font-normal">{score} / {weight}</span></dt>
                <dd>{reason}</dd>
            </div>)}
        </dl>
        <FeedbackList title="What was correct" items={feedback.strengths} />
        <FeedbackList title="Mistakes and missing concepts" items={feedback.gaps} />
        <section>
            <h4 className="font-semibold">Model answer</h4>
            <p className="whitespace-pre-wrap">{feedback.modelAnswer}</p>
            {feedback.modelCode && <CodeBlock source={feedback.modelCode} language={language} />}
        </section>
        {feedback.followUp && <section><h4 className="font-semibold">Follow-up question</h4><p>{feedback.followUp}</p></section>}
    </div>
}
