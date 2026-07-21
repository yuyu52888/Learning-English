import { useCallback, useEffect, useState } from 'react'

export type AppPage = 'home' | 'learn' | 'review' | 'quiz' | 'progress' | 'alphabet' | 'phonics' | 'vocabulary-quiz'

const pages: AppPage[] = ['home', 'learn', 'review', 'quiz', 'progress', 'alphabet', 'phonics', 'vocabulary-quiz']

function readHash(): AppPage {
  const value = window.location.hash.replace('#/', '') as AppPage
  return pages.includes(value) ? value : 'home'
}

export function useHashNavigation() {
  const [page, setPage] = useState<AppPage>(() => readHash())
  useEffect(() => {
    const onHashChange = () => setPage(readHash())
    window.addEventListener('hashchange', onHashChange)
    if (!window.location.hash) window.history.replaceState(null, '', '#/home')
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  const navigate = useCallback((next: AppPage) => { window.location.hash = `/${next}` }, [])
  return { page, navigate }
}
