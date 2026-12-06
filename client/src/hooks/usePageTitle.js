import { useEffect } from 'react'

/**
 * Sets the document title whenever the component mounts or `title` changes.
 * @param {string} title - Page-specific title segment
 */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} — AI Codebase Archeologist`
      : 'AI Codebase Archeologist'
  }, [title])
}
