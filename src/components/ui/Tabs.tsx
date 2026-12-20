'use client'

import React, { useId, useState } from 'react'

import { cn } from '@/lib/cn'

export function Tabs({ tabs }: { tabs: Array<{ label: string; content: React.ReactNode }> }) {
  const [active, setActive] = useState(0)
  const id = useId()
  return (
    <div>
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-gray-200">
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-panel-${i}`}
            onClick={() => setActive(i)}
            className={cn(
              '-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold',
              active === i ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-600 hover:text-navy-900',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div key={tab.label} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={active !== i} className="py-6">
          {tab.content}
        </div>
      ))}
    </div>
  )
}
