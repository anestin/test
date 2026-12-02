// Analytics stub: pushes to dataLayer / Meta pixel when present. No tracking IDs are bundled.
export function track(event, props = {}) {
  try {
    if (typeof window === 'undefined') return
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event, ...props })
    if (typeof window.fbq === 'function') window.fbq('trackCustom', event, props)
  } catch { /* never break the UI for analytics */ }
}
