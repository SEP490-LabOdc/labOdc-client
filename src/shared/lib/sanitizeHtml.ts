import DOMPurify from 'dompurify'

/** Cleans user-supplied HTML before it is passed to dangerouslySetInnerHTML. */
export const sanitizeHtml = (html: string) =>
  DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'],
  })
