import { useEffect, useState, type FormEvent } from 'react'
import { ExternalLink, Plus, UserCircle, X } from 'lucide-react'
import { WIZARD_URL } from '../../../config'
import {
  PERSONA_WIZARD_TOOL,
  appendCustomTool,
  loadCustomTools,
  type WorkspaceTool,
} from '../../../shared/utils/toolsStorage'

function isWizardPlaceholderUrl(url: string): boolean {
  return url.includes('YOUR-WIZARD') || url.trim() === ''
}

interface OpenToolPanel {
  tool: WorkspaceTool
  url: string
}

export function ToolsView() {
  const [customTools, setCustomTools] = useState<WorkspaceTool[]>(() => loadCustomTools())
  const [openPanel, setOpenPanel] = useState<OpenToolPanel | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newUrl, setNewUrl] = useState('')

  const wizardUrl = WIZARD_URL

  useEffect(() => {
    if (!openPanel) {
      setLoadFailed(false)
      return
    }

    if (isWizardPlaceholderUrl(openPanel.url)) {
      setLoadFailed(true)
      return
    }

    setLoadFailed(false)
    const timer = window.setTimeout(() => setLoadFailed(true), 6000)
    return () => window.clearTimeout(timer)
  }, [openPanel])

  function openWizard() {
    setOpenPanel({
      tool: PERSONA_WIZARD_TOOL,
      url: wizardUrl,
    })
  }

  function openCustomTool(tool: WorkspaceTool) {
    setOpenPanel({ tool, url: tool.url })
  }

  function handleIframeLoad() {
    if (openPanel && !isWizardPlaceholderUrl(openPanel.url)) {
      setLoadFailed(false)
    }
  }

  function handleAddTool(e: FormEvent) {
    e.preventDefault()
    if (!newName.trim() || !newUrl.trim()) return
    const next = appendCustomTool({
      name: newName.trim(),
      url: newUrl.trim(),
      description: 'Custom integrated tool',
    })
    setCustomTools(next)
    setNewName('')
    setNewUrl('')
    setAddModalOpen(false)
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="mb-4 shrink-0">
        <h1 className="text-xl font-semibold text-slate-900">Integrated Tools</h1>
        <p className="mt-1 text-sm text-slate-500">
          Access clinical and operational tools directly from your workspace
        </p>
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-4">
        <article className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100">
            <UserCircle className="h-6 w-6 text-teal-600" aria-hidden />
          </div>
          <h2 className="font-semibold text-slate-900">{PERSONA_WIZARD_TOOL.name}</h2>
          <p className="mt-2 flex-1 text-sm text-slate-500">{PERSONA_WIZARD_TOOL.description}</p>
          <button
            type="button"
            onClick={openWizard}
            className="mt-4 w-full rounded-md bg-navy py-2 text-sm font-medium text-white hover:bg-navy-light"
          >
            Open
          </button>
        </article>

        {customTools.map((tool) => (
          <article
            key={tool.id}
            className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
              <ExternalLink className="h-5 w-5 text-slate-600" aria-hidden />
            </div>
            <h2 className="font-semibold text-slate-900">{tool.name}</h2>
            <p className="mt-2 flex-1 text-sm text-slate-500">{tool.description}</p>
            <button
              type="button"
              onClick={() => openCustomTool(tool)}
              className="mt-4 w-full rounded-md border border-navy py-2 text-sm font-medium text-navy hover:bg-bg-secondary"
            >
              Open
            </button>
          </article>
        ))}

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="flex min-h-[180px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#E5E7EB] bg-transparent p-5 text-[#595959] transition-colors hover:border-navy hover:bg-bg-secondary hover:text-navy"
        >
          <Plus className="h-8 w-8" aria-hidden />
          <span className="mt-2 text-sm font-medium">Add Tool</span>
        </button>
      </div>

      {openPanel && (
        <div className="relative mt-6 min-h-0 flex-1">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">{openPanel.tool.name}</h3>
            <button
              type="button"
              onClick={() => setOpenPanel(null)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              title="Close tool panel"
              aria-label="Close tool panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="h-[70vh] overflow-hidden rounded-lg border border-slate-200 bg-white">
            {loadFailed || isWizardPlaceholderUrl(openPanel.url) ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                <UserCircle className="h-12 w-12 text-teal-600" aria-hidden />
                <div>
                  <p className="font-semibold text-slate-900">{openPanel.tool.name}</p>
                  <p className="mt-2 max-w-md text-sm text-slate-500">
                    {openPanel.tool.description}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    The tool could not be embedded. Open it in a new browser tab instead.
                  </p>
                </div>
                <a
                  href={openPanel.url || wizardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-light"
                >
                  Open in new tab →
                </a>
              </div>
            ) : (
              <iframe
                title={openPanel.tool.name}
                src={openPanel.url}
                className="h-full w-full border-0"
                onLoad={handleIframeLoad}
                onError={() => setLoadFailed(true)}
              />
            )}
          </div>
        </div>
      )}

      {addModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Close add tool modal"
            onClick={() => setAddModalOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-tool-title"
            className="relative z-10 w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl"
          >
            <h2 id="add-tool-title" className="text-lg font-semibold text-slate-900">
              Add Tool
            </h2>
            <form onSubmit={handleAddTool} className="mt-4 space-y-4">
              <div>
                <label htmlFor="tool-name" className="mb-1 block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  id="tool-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
              <div>
                <label htmlFor="tool-url" className="mb-1 block text-sm font-medium text-slate-700">
                  URL
                </label>
                <input
                  id="tool-url"
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-md bg-navy py-2 text-sm font-medium text-white hover:bg-navy-light"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
