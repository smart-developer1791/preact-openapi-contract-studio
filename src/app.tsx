import { useMemo, useState } from 'preact/hooks'
import { parse } from 'yaml'
import {
  AlertCircle,
  Braces,
  Clipboard,
  FileCode2,
  FileText,
  GitBranch,
  Layers,
  PlayCircle,
  Route,
  Search,
  ServerCog,
  ShieldCheck,
  TerminalSquare,
  Upload,
} from 'lucide-preact'

type Endpoint = {
  path: string
  method: string
  summary: string
  responses: string[]
}
type MethodFilter = 'all' | 'get' | 'post' | 'put' | 'patch' | 'delete'

type ParsedSpec = {
  openapi?: string
  info?: { title?: string; version?: string }
  servers?: Array<{ url?: string }>
  paths?: Record<string, Record<string, { summary?: string; responses?: Record<string, unknown> }>>
}

const initialSpec = `openapi: 3.1.0
info:
  title: Billing Platform API
  version: 2026.06
servers:
  - url: https://api.example.test
paths:
  /customers:
    get:
      summary: List customers
      responses:
        "200":
          description: Customer collection
    post:
      summary: Create customer
      responses:
        "201":
          description: Customer created
  /invoices/{invoiceId}:
    get:
      summary: Fetch invoice detail
      responses:
        "200":
          description: Invoice detail
        "404":
          description: Invoice not found
  /webhooks/stripe:
    post:
      summary: Receive Stripe webhook
      responses:
        "202":
          description: Event accepted`

const methodStyles: Record<string, string> = {
  get: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  post: 'bg-blue-50 text-blue-700 border-blue-200',
  put: 'bg-amber-50 text-amber-700 border-amber-200',
  patch: 'bg-violet-50 text-violet-700 border-violet-200',
  delete: 'bg-red-50 text-red-700 border-red-200',
}

const methodFilters: MethodFilter[] = ['all', 'get', 'post', 'put', 'patch', 'delete']

const buildEndpoints = (spec: ParsedSpec): Endpoint[] => {
  const paths = spec.paths ?? {}

  return Object.entries(paths).flatMap(([path, operations]) => (
    Object.entries(operations).map(([method, operation]) => ({
      path,
      method,
      summary: operation.summary ?? 'Untitled operation',
      responses: Object.keys(operation.responses ?? {}),
    }))
  ))
}

export function App() {
  const [spec, setSpec] = useState(initialSpec)
  const [selectedKey, setSelectedKey] = useState('GET /customers')
  const [search, setSearch] = useState('')
  const [validationNote, setValidationNote] = useState('Ready to validate')
  const [methodFilter, setMethodFilter] = useState<MethodFilter>('all')

  const parsed = useMemo(() => {
    try {
      const document = parse(spec) as ParsedSpec
      const endpoints = buildEndpoints(document)
      return { document, endpoints, error: '' }
    } catch (error) {
      return {
        document: {} as ParsedSpec,
        endpoints: [] as Endpoint[],
        error: error instanceof Error ? error.message : 'Unable to parse OpenAPI document',
      }
    }
  }, [spec])

  const endpoints = parsed.endpoints.filter((endpoint) => {
    const matchesMethod = methodFilter === 'all' || endpoint.method === methodFilter
    const matchesSearch = `${endpoint.method} ${endpoint.path} ${endpoint.summary}`.toLowerCase().includes(search.toLowerCase())

    return matchesMethod && matchesSearch
  })
  const selected = parsed.endpoints.find((endpoint) => `${endpoint.method.toUpperCase()} ${endpoint.path}` === selectedKey) ?? parsed.endpoints[0]
  const lintItems = [
    { label: 'OpenAPI version', ok: Boolean(parsed.document.openapi) },
    { label: 'Info title', ok: Boolean(parsed.document.info?.title) },
    { label: 'Server URL', ok: Boolean(parsed.document.servers?.[0]?.url) },
    { label: 'Operation responses', ok: parsed.endpoints.every((endpoint) => endpoint.responses.length > 0) },
  ]
  const checksPassed = lintItems.filter((item) => item.ok).length
  const responseCount = parsed.endpoints.reduce((sum, endpoint) => sum + endpoint.responses.length, 0)
  const mockPayload = {
    id: 'cus_2049',
    status: 'active',
    endpoint: selected ? `${selected.method.toUpperCase()} ${selected.path}` : 'n/a',
    generatedAt: '2026-06-25T12:00:00Z',
  }

  const copyMock = async () => {
    await navigator.clipboard.writeText(JSON.stringify(mockPayload, null, 2))
  }

  const copyCurl = async () => {
    const serverUrl = parsed.document.servers?.[0]?.url ?? 'https://api.example.test'
    const selectedPath = selected?.path.replace(/\{([^}]+)\}/g, 'sample-$1') ?? '/'
    const method = selected?.method.toUpperCase() ?? 'GET'

    await navigator.clipboard.writeText(`curl -X ${method} "${serverUrl}${selectedPath}" -H "accept: application/json"`)
    setValidationNote(`cURL copied for ${method} ${selected?.path ?? '/'}`)
  }

  const loadSampleSpec = async () => {
    const response = await fetch('/sample-openapi.yaml')
    setSpec(await response.text())
    setSelectedKey('GET /customers')
    setValidationNote('Sample contract loaded')
  }

  const loadSpecFile = async (file: File | null) => {
    if (!file) {
      return
    }

    setSpec(await file.text())
    setValidationNote(`${file.name} loaded`)
  }

  const validateContract = () => {
    const failed = lintItems.filter((item) => !item.ok)
    setValidationNote(failed.length === 0 ? 'Contract checks passed' : `${failed.length} checks need attention`)
  }

  return (
    <main class="min-h-screen bg-slate-100 text-slate-950">
      <section class="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <header class="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-700 text-white">
              <FileCode2 size={24} />
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">API contract workspace</p>
              <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Preact OpenAPI Contract Studio</h1>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">
              <GitBranch size={16} />
              {parsed.document.info?.version ?? 'draft'}
            </span>
            <button
              class="inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100"
              type="button"
              onClick={loadSampleSpec}
            >
              <FileText size={16} />
              Load sample
            </button>
            <label class="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Upload size={16} />
              Import YAML
              <input class="sr-only" type="file" accept=".yaml,.yml" onChange={(event) => void loadSpecFile(event.currentTarget.files?.[0] ?? null)} />
            </label>
            <button class="inline-flex items-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800" type="button" onClick={validateContract}>
              <PlayCircle size={16} />
              Validate
            </button>
          </div>
        </header>

        <section class="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)_340px]">
          <aside class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="border-b border-slate-200 p-4">
              <div class="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-950">
                <Route size={16} />
                Endpoints
              </div>
              <label class="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-600">
                <Search size={16} />
                <input
                  class="w-full border-0 bg-transparent outline-none"
                  value={search}
                  onInput={(event) => setSearch(event.currentTarget.value)}
                  placeholder="Filter operations"
                />
              </label>
              <div class="mt-3 grid grid-cols-3 gap-2">
                {methodFilters.map((method) => (
                  <button
                    class={`rounded-md border px-2 py-1.5 text-xs font-bold uppercase ${
                      methodFilter === method ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                    type="button"
                    onClick={() => setMethodFilter(method)}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
            <div class="thin-scrollbar max-h-[720px] space-y-2 overflow-auto p-3">
              {endpoints.map((endpoint) => {
                const key = `${endpoint.method.toUpperCase()} ${endpoint.path}`
                return (
                  <button
                    class={`w-full rounded-md border p-3 text-left ${
                      selectedKey === key ? 'border-blue-300 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                    type="button"
                    onClick={() => setSelectedKey(key)}
                  >
                    <div class="mb-2 flex items-center justify-between gap-2">
                      <span class={`rounded border px-2 py-0.5 text-xs font-bold uppercase ${methodStyles[endpoint.method] ?? 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                        {endpoint.method}
                      </span>
                      <span class="text-xs text-slate-500">{endpoint.responses.length} responses</span>
                    </div>
                    <p class="font-mono text-sm text-slate-950">{endpoint.path}</p>
                    <p class="mt-1 text-sm text-slate-500">{endpoint.summary}</p>
                  </button>
                )
              })}
            </div>
          </aside>

          <section class="grid gap-4">
            <div class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex items-center justify-between border-b border-slate-200 p-4">
                <div class="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <Braces size={16} />
                  openapi.yaml
                </div>
                <span class={`rounded-md px-2 py-1 text-xs font-semibold ${parsed.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
                  {parsed.error ? 'Parse error' : 'Parsed'}
                </span>
              </div>
              <p class="border-b border-slate-200 px-4 py-2 text-sm text-slate-500">{validationNote}</p>
              <textarea
                class="thin-scrollbar h-[520px] w-full border-0 bg-slate-950 p-4 font-mono text-sm leading-6 text-blue-50 outline-none"
                value={spec}
                onInput={(event) => setSpec(event.currentTarget.value)}
              />
            </div>

            <div class="grid gap-4">
              {[
                { label: 'Title', value: parsed.document.info?.title ?? 'Untitled', icon: Layers },
                { label: 'Operations', value: parsed.endpoints.length.toString(), icon: Route },
                { label: 'Server', value: parsed.document.servers?.[0]?.url ?? 'missing', icon: ServerCog },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                    <div class="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                      <Icon size={18} />
                    </div>
                    <p class="text-sm text-slate-500">{item.label}</p>
                    <p class="mt-1 truncate font-semibold text-slate-950">{item.value}</p>
                  </div>
                )
              })}
            </div>
          </section>

          <aside class="grid gap-4">
            <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex items-center gap-2 border-b border-slate-200 p-4 text-sm font-semibold text-slate-950">
                <ShieldCheck size={16} />
                Contract lint
              </div>
              <div class="space-y-3 p-4">
                {lintItems.map((item) => (
                  <div class="flex items-center justify-between rounded-md border border-slate-200 p-3">
                    <span class="text-sm text-slate-700">{item.label}</span>
                    <span class={`rounded px-2 py-1 text-xs font-semibold ${item.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      {item.ok ? 'OK' : 'Missing'}
                    </span>
                  </div>
                ))}
                {parsed.error ? (
                  <div class="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle class="mb-2" size={16} />
                    {parsed.error}
                  </div>
                ) : null}
              </div>
              <div class="grid grid-cols-2 gap-2 border-t border-slate-200 p-4">
                <div class="rounded-md bg-slate-50 p-3">
                  <p class="text-xs text-slate-500">Checks passed</p>
                  <p class="mt-1 text-lg font-semibold text-slate-950">{checksPassed}/{lintItems.length}</p>
                </div>
                <div class="rounded-md bg-slate-50 p-3">
                  <p class="text-xs text-slate-500">Responses</p>
                  <p class="mt-1 text-lg font-semibold text-slate-950">{responseCount}</p>
                </div>
              </div>
            </div>

            <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex items-center justify-end gap-4 border-b border-slate-200 p-4">
                <div class="flex items-center gap-2 mr-auto text-sm font-semibold text-slate-950">
                  <ServerCog size={16} />
                  Mock response
                </div>
                <button class="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" type="button" onClick={copyMock} aria-label="Copy mock payload">
                  <Clipboard size={16} />
                </button>
                <button class="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" type="button" onClick={copyCurl} aria-label="Copy cURL command">
                  <TerminalSquare size={16} />
                </button>
              </div>
              <pre class="thin-scrollbar max-h-72 overflow-auto p-4 text-sm leading-6 text-slate-700 whitespace-pre-wrap break-words">{JSON.stringify(mockPayload, null, 2)}</pre>
            </div>
          </aside>
        </section>
      </section>
    </main>
  )
}
