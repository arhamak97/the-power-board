import { GitBranch, LayoutDashboard, Target, Wrench } from 'lucide-react'
import { resetDemo } from '../../../shared/utils/resetDemo'
import { useAppDispatch, useAppState } from '../../../store/context'
import type { AppState } from '../../../store/types'

type Tab = AppState['activeWorkspaceTab']

const NAV_ITEMS: { tab: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { tab: 'board', label: 'Board', icon: LayoutDashboard },
  { tab: 'focus', label: 'My Focus', icon: Target },
  { tab: 'hierarchy', label: 'Hierarchy', icon: GitBranch },
  { tab: 'tools', label: 'Tools', icon: Wrench },
]

export function LeftRail() {
  const { activeWorkspaceTab } = useAppState()
  const dispatch = useAppDispatch()

  return (
    <nav className="flex h-full w-16 shrink-0 flex-col bg-navy-dark py-3">
      <div className="flex flex-1 flex-col items-center gap-1">
        {NAV_ITEMS.map(({ tab, label, icon: Icon }) => {
          const active = activeWorkspaceTab === tab
          return (
            <button
              key={tab}
              type="button"
              title={label}
              onClick={() => dispatch({ type: 'SET_WORKSPACE_TAB', tab })}
              className={`flex w-12 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-medium transition-colors ${
                active
                  ? 'bg-white/15 text-white'
                  : 'text-white/50 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="sr-only">{label}</span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => resetDemo(dispatch)}
        className="mt-auto px-1 text-[10px] text-white/30 hover:text-white/60 hover:underline"
        title="Reset demo data and reload"
      >
        Reset Demo
      </button>
    </nav>
  )
}
