/**
 * Plain text of an HTML string, e.g. a route subtitle.
 */
export const htmlToText = (html) =>
    new DOMParser().parseFromString(html, 'text/html').body.textContent

/**
 * Whether the visitor asked the system for less animation.
 */
export const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
