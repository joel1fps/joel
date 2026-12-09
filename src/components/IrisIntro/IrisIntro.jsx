import { useEffect, useState } from 'react'
import { motion as Motion } from 'motion/react'
import './IrisIntro.css'

export default function IrisIntro({ ready }) {
  const [expired, setExpired] = useState(false)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), 1200)
    return () => clearTimeout(timer)
  }, [])
  if (done) return null
  const open = ready || expired
  return (
    <svg className="iris-intro" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <mask id="iris-opening">
          <rect width="100" height="100" fill="white" />
          <Motion.circle
            cx="50"
            cy="50"
            fill="black"
            initial={{ r: 0 }}
            animate={{ r: open ? 74 : 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={() => { if (open) setDone(true) }}
          />
        </mask>
      </defs>
      <rect width="100" height="100" fill="#202224" mask="url(#iris-opening)" />
    </svg>
  )
}
