'use client'

import { useEffect, useState } from 'react'
import { Clock3 } from 'lucide-react'

export function LiveClock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const timer = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  const date = now?.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const time = now?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
  const zone = now ? Intl.DateTimeFormat().resolvedOptions().timeZone : ''
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#d1f05a]" aria-label="Current local date and time">
      <span className="uppercase tracking-[0.18em]">C2R-30</span>
      <span>{date ?? 'Loading local date…'}</span>
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d1f05a]/20 bg-[#d1f05a]/7 px-2 py-1 tabular-nums" title={zone}>
        <Clock3 size={14} />
        <time dateTime={now?.toISOString()}>{time ?? '--:--:--'}</time>
        <span className="text-[9px] uppercase text-[#a9b5a4]">Local</span>
      </span>
    </div>
  )
}
