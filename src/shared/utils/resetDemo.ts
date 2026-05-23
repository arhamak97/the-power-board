import type { Dispatch } from 'react'
import type { AppAction } from '../../store/reducer'
import { PB_TOOLS_KEY } from './toolsStorage'

export const PB_STATE_KEY = 'pb_state'

export function resetDemo(dispatch: Dispatch<AppAction>): void {
  dispatch({ type: 'RESET_STATE' })
  localStorage.removeItem(PB_STATE_KEY)
  localStorage.removeItem(PB_TOOLS_KEY)
  window.location.reload()
}
