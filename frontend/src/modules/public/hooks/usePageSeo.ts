import { useEffect } from 'react'

export interface PageSeoOptions {
  title: string
  description: string
}

/**
 * Updates document title and meta description per route for SEO.
 */
export function usePageSeo({ title, description }: PageSeoOptions) {
  useEffect(() => {
    document.title = `${title} | ABCX Banquets & Estates`

    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'description')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', description)
  }, [title, description])
}
