import { useEffect, useState } from 'react'

export type ViewportTier = 'mobile' | 'tablet' | 'desktop'

export interface EnvironmentState {
  width: number
  height: number
  tier: ViewportTier
  prefersReducedMotion: boolean
}

function getTier(width: number): ViewportTier {
  if (width < 640) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

export function useViewportAndMotion(): EnvironmentState {
  const [state, setState] = useState<EnvironmentState>(() => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1280
    const height = typeof window !== 'undefined' ? window.innerHeight : 800
    const prefersReducedMotion =
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false

    return {
      width,
      height,
      tier: getTier(width),
      prefersReducedMotion,
    }
  })

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const update = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      setState({
        width,
        height,
        tier: getTier(width),
        prefersReducedMotion: motionQuery.matches,
      })
    }

    update()
    window.addEventListener('resize', update, { passive: true })
    motionQuery.addEventListener('change', update)

    return () => {
      window.removeEventListener('resize', update)
      motionQuery.removeEventListener('change', update)
    }
  }, [])

  return state
}
