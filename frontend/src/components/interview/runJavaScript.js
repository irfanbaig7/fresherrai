function runWorker() {
    const send = self.postMessage.bind(self)
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
    for (const name of ['Worker', 'SharedWorker', 'BroadcastChannel', 'importScripts']) {
        Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false })
    }

    function format(value) {
        if (typeof value === 'string') return value.slice(0, 500)
        try { return (JSON.stringify(value) ?? String(value)).slice(0, 500) }
        catch { return String(value).slice(0, 500) }
    }

    self.onmessage = async ({ data }) => {
        const lines = []
        for (const level of ['log', 'info', 'warn', 'error']) {
            console[level] = (...values) => {
                if (lines.length < 40) lines.push(values.slice(0, 12).map(format).join(' ').slice(0, 500))
            }
        }
        try {
            const returned = await new AsyncFunction(data)()
            if (returned !== undefined && lines.length < 40) lines.push(format(returned))
            send({ lines, error: '' })
        } catch (error) {
            send({ lines, error: format(error instanceof Error ? error.name + ': ' + error.message : error) })
        }
    }
}

function relayCode(workerSource) {
    addEventListener('message', event => {
        if (event.source !== parent || typeof event.data !== 'string') return
        const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }))
        let worker
        function reply(result) {
            worker?.terminate()
            URL.revokeObjectURL(url)
            parent.postMessage(result, '*')
        }
        try {
            worker = new Worker(url)
            worker.onmessage = ({ data }) => {
                if (!Array.isArray(data?.lines) || typeof data.error !== 'string') return
                reply({ lines: data.lines.slice(0, 40).filter(value => typeof value === 'string').map(value => value.slice(0, 500)), error: data.error.slice(0, 500) })
            }
            worker.onerror = () => reply({ lines: [], error: 'The browser could not start the JavaScript runner.' })
            worker.postMessage(event.data)
        } catch {
            reply({ lines: [], error: 'The browser could not start the JavaScript runner.' })
        }
    }, { once: true })
}

export function runJavaScript(source, onResult) {
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.setAttribute('sandbox', 'allow-scripts')
    const policy = "default-src 'none'; script-src 'nonce-prepok-runner' 'unsafe-eval'; worker-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'"
    const worker = '(' + runWorker.toString() + ')()'
    frame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
        '<script nonce="prepok-runner">(' + relayCode.toString() + ')(' + JSON.stringify(worker) + ')</script>'

    function finish(result) {
        dispose()
        onResult(result)
    }
    function message(event) {
        if (event.source === frame.contentWindow && event.origin === 'null') finish(event.data)
    }
    function dispose() {
        window.clearTimeout(timeout)
        window.removeEventListener('message', message)
        frame.remove()
    }

    const timeout = window.setTimeout(() => finish({ lines: [], error: 'Execution timed out after 3 seconds.' }), 3000)
    window.addEventListener('message', message)
    frame.onload = () => frame.contentWindow?.postMessage(source, '*')
    document.body.append(frame)
    return dispose
}
