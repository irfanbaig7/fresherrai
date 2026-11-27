const key = 'fresherai-theme'
const signal = 'fresherai:theme'
const system = window.matchMedia('(prefers-color-scheme: dark)')

function storedTheme() {
    try {
        const value = localStorage.getItem(key)
        return value === 'dark' || value === 'light' ? value : null
    } catch {
        return null
    }
}

let preference = storedTheme()

function applyTheme() {
    document.documentElement.dataset.theme = preference ?? (system.matches ? 'dark' : 'light')
    window.dispatchEvent(new Event(signal))
}

applyTheme()
system.addEventListener('change', applyTheme)
window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
        preference = storedTheme()
        applyTheme()
    }
})

export function subscribeToTheme(callback) {
    window.addEventListener(signal, callback)
    return () => window.removeEventListener(signal, callback)
}

export function getTheme() {
    return document.documentElement.dataset.theme
}

export function setTheme(theme) {
    preference = theme
    try { localStorage.setItem(key, theme) } catch { /* Keep the theme for this session. */ }
    applyTheme()
}
