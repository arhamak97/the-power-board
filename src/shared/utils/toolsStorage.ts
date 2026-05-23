export interface WorkspaceTool {
  id: string
  name: string
  url: string
  description: string
}

export const PB_TOOLS_KEY = 'pb_tools'

export const PERSONA_WIZARD_TOOL: WorkspaceTool = {
  id: 'persona-wizard',
  name: 'Persona Wizard',
  url: '', // resolved at runtime from WIZARD_URL
  description: 'Create, test, and deploy clinical personas for Hami',
}

export function loadCustomTools(): WorkspaceTool[] {
  try {
    const raw = localStorage.getItem(PB_TOOLS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as WorkspaceTool[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCustomTools(tools: WorkspaceTool[]): void {
  localStorage.setItem(PB_TOOLS_KEY, JSON.stringify(tools))
}

export function appendCustomTool(tool: Omit<WorkspaceTool, 'id'>): WorkspaceTool[] {
  const existing = loadCustomTools()
  const entry: WorkspaceTool = {
    ...tool,
    id: `tool-${Date.now()}`,
  }
  const next = [...existing, entry]
  saveCustomTools(next)
  return next
}

export function clearCustomTools(): void {
  localStorage.removeItem(PB_TOOLS_KEY)
}
