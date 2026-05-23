import { Code2, Stethoscope, Users } from 'lucide-react'
import { useAppDispatch } from '../store/context'
import type { Role } from '../store/types'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  mode?: 'login' | 'switch'
}

const ROLES: { role: Role; label: string; name: string; icon: typeof Users; colorClass: string }[] =
  [
    {
      role: 'fellow',
      label: 'Fellow',
      name: 'Aisha Malik',
      icon: Users,
      colorClass: 'border-slate-200 hover:border-slate-400 hover:bg-bg-secondary',
    },
    {
      role: 'clinical',
      label: 'Clinical',
      name: 'Dr. James Osei',
      icon: Stethoscope,
      colorClass: 'border-blue-200 hover:border-blue-400 hover:bg-blue-50',
    },
    {
      role: 'dev',
      label: 'Dev',
      name: 'Reza Tehrani',
      icon: Code2,
      colorClass: 'border-purple-200 hover:border-purple-400 hover:bg-purple-50',
    },
  ]

const ICON_COLORS: Record<Role, string> = {
  fellow: 'text-slate-600 bg-slate-100',
  clinical: 'text-blue-600 bg-blue-100',
  dev: 'text-purple-600 bg-purple-100',
}

export function AuthModal({ isOpen, onClose, mode = 'login' }: AuthModalProps) {
  const dispatch = useAppDispatch()

  if (!isOpen) return null

  function handleRoleSelect(role: Role, name: string) {
    dispatch({ type: 'SET_ROLE', role, name })
    if (mode === 'login') {
      dispatch({ type: 'SET_VIEW', view: 'workspace' })
    }
    onClose()
  }

  function handleContinueAsClient() {
    dispatch({ type: 'SET_CLIENT_LOGGED_IN', loggedIn: false })
    dispatch({ type: 'SET_VIEW', view: 'portal' })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <h2 id="auth-modal-title" className="text-2xl font-semibold text-slate-900">
          {mode === 'switch' ? 'Switch Role' : 'Team Login'}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {mode === 'switch' ? 'Choose a different role for this session' : 'Select your role to continue'}
        </p>

        <div className="mt-6 space-y-3">
          {ROLES.map(({ role, label, name, icon: Icon, colorClass }) => (
            <button
              key={role}
              type="button"
              onClick={() => handleRoleSelect(role, name)}
              className={`flex w-full items-center gap-4 rounded-lg border-2 p-4 text-left transition-colors ${colorClass}`}
            >
              <span className={`rounded-lg p-2 ${ICON_COLORS[role]}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-semibold text-slate-900">{label}</span>
            </button>
          ))}
        </div>

        {mode === 'login' && (
          <button
            type="button"
            onClick={handleContinueAsClient}
            className="mt-6 w-full text-center text-sm text-navy transition-colors hover:text-navy-light hover:underline"
          >
            Continue as Client
          </button>
        )}
      </div>
    </div>
  )
}
