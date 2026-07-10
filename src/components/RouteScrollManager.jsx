import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function RouteScrollManager() {
  const { hash, pathname, search } = useLocation()

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    const frame = window.requestAnimationFrame(() => {
      if (hash) {
        const target = document.getElementById(hash.slice(1))

        if (target) {
          target.scrollIntoView({ block: 'start' })
          return
        }
      }

      const previousScrollBehavior = document.documentElement.style.scrollBehavior

      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo({ left: 0, top: 0, behavior: 'auto' })
      document.documentElement.style.scrollBehavior = previousScrollBehavior
    })

    return () => window.cancelAnimationFrame(frame)
  }, [hash, pathname, search])

  return null
}
