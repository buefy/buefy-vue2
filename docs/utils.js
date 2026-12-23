/**
 * Plain text of an HTML string, e.g. a route subtitle.
 */
export const htmlToText = (html) =>
    new DOMParser().parseFromString(html, 'text/html').body.textContent
