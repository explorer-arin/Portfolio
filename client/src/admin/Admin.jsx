import { useCallback, useEffect, useRef, useState } from 'react'
import { apiGet, apiSend, apiUrl, optimizeImage } from '../api/client'

// ───────────── shared bits ─────────────
const input =
  'w-full rounded-lg border-2 border-ink/30 bg-cream-100 px-3 py-2 text-sm text-ink placeholder:text-ink-mute focus:border-ink focus:outline-none'
const card = 'rounded-2xl border-2 border-ink/30 bg-paper p-4 sm:p-5'
const smallBtn =
  'rounded-lg border-2 border-ink/40 px-3 py-1 text-xs font-bold text-ink transition hover:bg-lav-200'

const LOGO_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/'

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-ink-soft">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-ink-mute">{hint}</span>}
    </label>
  )
}

function Notice({ notice }) {
  if (!notice) return null
  const ok = notice.type === 'ok'
  return (
    <p
      role={ok ? 'status' : 'alert'}
      className={`rounded-lg border-2 px-3 py-2 text-sm ${ok ? 'border-mint-500 bg-mint-100 text-mint-700' : 'border-blush-400 bg-blush-100 text-blush-400'}`}
    >
      {notice.text}
    </p>
  )
}

// ───────────── generic list + form manager ─────────────
const PROJECT_FIELDS = [
  { name: 'title', label: 'Project title', type: 'text', required: true },
  { name: 'description', label: 'Project description', type: 'textarea', required: true },
  {
    name: 'image_url', label: 'Project image', type: 'image',
    upload: '/api/projects/upload-image', discard: '/api/projects/image',
    hint: 'Uploaded to Cloudinary. JPG, PNG, WebP or GIF, up to 5 MB. A wide image (about 16:9) looks best.',
  },
  { name: 'link', label: 'Repository link', type: 'text', hint: 'GitHub or similar' },
]

const SKILL_FIELDS = [
  { name: 'name', label: 'Skill name', type: 'text', required: true },
  {
    name: 'icon_url', label: 'Skill icon', type: 'image',
    upload: '/api/skills/upload-icon', discard: '/api/skills/icon',
    hint: 'Uploaded to Cloudinary. A small square image or SVG works best, up to 5 MB.',
  },
]

function toForm(fields, item) {
  const f = {}
  fields.forEach(({ name, type }) => {
    const v = item?.[name]
    f[name] = type === 'list' ? (v || []).join(', ') : v ?? (type === 'number' ? 0 : '')
  })
  return f
}

function toPayload(fields, form) {
  const out = {}
  fields.forEach(({ name, type, required }) => {
    const v = form[name]
    if (type === 'number') out[name] = Number(v) || 0
    else if (type === 'list') out[name] = String(v).split(',').map((x) => x.trim()).filter(Boolean)
    else out[name] = !required && String(v).trim() === '' ? null : String(v).trim()
  })
  return out
}

function ImageField({ value, legacyLogo, uploadPath, onChange, onUploaded, adminKey, onAuthError, onError }) {
  const [uploading, setUploading] = useState(false)

  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const { url } = await apiSend('POST', uploadPath, { key: adminKey, form })
      onUploaded?.(url)
      onChange(url)
    } catch (err) {
      if (err.status === 401) return onAuthError()
      onError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {value || legacyLogo ? (
        <img src={value ? optimizeImage(value, 240) : `${LOGO_BASE}${legacyLogo}`} alt="Current" className="h-20 w-32 rounded-lg border-2 border-ink/30 bg-white/90 object-contain" />
      ) : (
        <div className="grid h-20 w-32 place-items-center rounded-lg border-2 border-dashed border-ink/30 text-[11px] text-ink-mute">No image</div>
      )}
      <div className="space-y-2">
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" onChange={pick} disabled={uploading} className="block text-xs text-ink-soft file:mr-3 file:rounded-lg file:border-2 file:border-ink/40 file:bg-cream-100 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-ink" />
        {uploading && <p className="text-xs text-ink-mute" role="status">Uploading…</p>}
        {value && !uploading && <button type="button" className={smallBtn} onClick={() => onChange('')}>Remove image</button>}
      </div>
    </div>
  )
}

function CrudTab({ path, fields, adminKey, onAuthError, noun, defaults, titleOf, subtitleOf }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [form, setForm] = useState({})
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const uploads = useRef([]) // images uploaded in the open form, so unused ones can be deleted

  const load = useCallback(async () => {
    try {
      setItems(await apiGet(path))
    } catch (e) {
      setNotice({ type: 'err', text: e.message })
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => { load() }, [load])

  const fail = (e) => {
    if (e.status === 401) return onAuthError()
    setNotice({ type: 'err', text: e.message })
  }

  // Deletes images uploaded during this form that did not end up on the project.
  const cleanupUploads = async (keep) => {
    const unused = uploads.current.filter((u) => u && u !== keep)
    uploads.current = []
    const discard = fields.find((f) => f.type === 'image')?.discard
    if (!discard) return
    await Promise.allSettled(unused.map((url) => apiSend('DELETE', discard, { key: adminKey, body: { url } })))
  }

  const cancel = () => {
    cleanupUploads(null)
    setEditing(null)
  }

  const startNew = () => {
    uploads.current = []
    setNotice(null)
    setForm(toForm(fields, defaults(items)))
    setEditing('new')
  }
  const startEdit = (item) => {
    uploads.current = []
    setNotice(null)
    setForm(toForm(fields, item))
    setEditing(item)
  }

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setNotice(null)
    try {
      const body = toPayload(fields, form)
      if (editing === 'new') await apiSend('POST', path, { key: adminKey, body })
      else await apiSend('PATCH', `${path}/${editing.id}`, { key: adminKey, body })
      await cleanupUploads(body.image_url ?? null)
      setEditing(null)
      setNotice({ type: 'ok', text: `${noun} saved.` })
      await load()
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete "${titleOf(item)}"? This cannot be undone.`)) return
    try {
      await apiSend('DELETE', `${path}/${item.id}`, { key: adminKey })
      setNotice({ type: 'ok', text: `${noun} deleted.` })
      await load()
    } catch (err) {
      fail(err)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{loading ? 'Loading…' : `${items.length} ${noun.toLowerCase()}${items.length === 1 ? '' : 's'}`}</p>
        {!editing && <button className="btn btn-primary !min-h-0 !px-4 !py-2 text-sm" onClick={startNew}>+ Add {noun.toLowerCase()}</button>}
      </div>

      <Notice notice={notice} />

      {editing && (
        <form onSubmit={save} className={`${card} space-y-3`}>
          <h3 className="font-display text-lg font-semibold text-ink">{editing === 'new' ? `New ${noun.toLowerCase()}` : `Edit ${noun.toLowerCase()}`}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.type === 'textarea' || f.type === 'image' ? 'sm:col-span-2' : ''}>
                <Field label={f.label} hint={f.hint}>
                  {f.type === 'image' ? (
                    <ImageField value={form[f.name]} legacyLogo={editing !== 'new' ? editing.logo : null} uploadPath={f.upload} onChange={(url) => setForm({ ...form, [f.name]: url })} onUploaded={(url) => uploads.current.push(url)} adminKey={adminKey} onAuthError={onAuthError} onError={(text) => setNotice({ type: 'err', text })} />
                  ) : f.type === 'textarea' ? (
                    <textarea className={input} rows={3} required={f.required} value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                  ) : f.type === 'select' ? (
                    <select className={input} value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                      {f.options.map((o) => <option key={o} value={o}>{o || '— none —'}</option>)}
                    </select>
                  ) : (
                    <input className={input} type={f.type === 'number' ? 'number' : 'text'} required={f.required} value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                  )}
                </Field>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn btn-primary !min-h-0 !px-5 !py-2 text-sm disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" className="btn btn-ghost !min-h-0 !px-5 !py-2 text-sm" onClick={cancel}>Cancel</button>
          </div>
        </form>
      )}

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className={`${card} flex items-center justify-between gap-3 !py-3`}>
            <div className="min-w-0">
              <p className="truncate font-bold text-ink">{titleOf(item)}</p>
              <p className="truncate text-xs text-ink-mute">{subtitleOf(item)}</p>
            </div>
            <div className="flex flex-none gap-2">
              <button className={smallBtn} onClick={() => startEdit(item)}>Edit</button>
              <button className={`${smallBtn} !border-blush-400 !text-blush-400 hover:!bg-blush-100`} onClick={() => remove(item)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {!loading && items.length === 0 && <p className="text-sm text-ink-mute">Nothing here yet.</p>}
    </div>
  )
}

// ───────────── resume ─────────────
function ResumeTab({ adminKey, onAuthError }) {
  const [resume, setResume] = useState(null)
  const [label, setLabel] = useState('')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const load = useCallback(async () => {
    try {
      const r = await apiGet('/api/resume')
      setResume(r)
      setLabel(r.label || '')
    } catch (e) {
      setNotice({ type: 'err', text: e.message })
    }
  }, [])
  useEffect(() => { load() }, [load])

  const run = async (fn, okText) => {
    setBusy(true)
    setNotice(null)
    try {
      await fn()
      setNotice({ type: 'ok', text: okText })
      await load()
    } catch (e) {
      if (e.status === 401) return onAuthError()
      setNotice({ type: 'err', text: e.message })
    } finally {
      setBusy(false)
    }
  }

  const upload = (e) => {
    e.preventDefault()
    if (!file) return setNotice({ type: 'err', text: 'Choose a PDF first.' })
    const form = new FormData()
    form.append('file', file)
    run(() => apiSend('POST', '/api/resume/upload', { key: adminKey, form }), 'Resume uploaded.').then(() => setFile(null))
  }

  const saveDetails = (e) => {
    e.preventDefault()
    run(
      () => apiSend('PUT', '/api/resume', { key: adminKey, body: { label: label.trim() || 'Download resume' } }),
      'Resume details saved.'
    )
  }

  return (
    <div className="space-y-4">
      <Notice notice={notice} />

      <div className={card}>
        <h3 className="font-display text-lg font-semibold text-ink">Current resume</h3>
        {resume?.has_file ? (
          <p className="mt-1 text-sm text-ink-soft">
            {resume.filename} · updated {resume.updated_at ? new Date(resume.updated_at).toLocaleString() : '—'} ·{' '}
            <a className="font-bold text-lav-600 underline" href={apiUrl('/api/resume/download')} target="_blank" rel="noreferrer">Open</a>
          </p>
        ) : resume?.external_url ? (
          <p className="mt-1 text-sm text-ink-soft">Using external link: {resume.external_url}</p>
        ) : (
          <p className="mt-1 text-sm text-ink-mute">No resume yet. The “Download resume” button stays hidden until you add one.</p>
        )}
      </div>

      <form onSubmit={upload} className={`${card} space-y-3`}>
        <h3 className="font-display text-lg font-semibold text-ink">Upload a new PDF</h3>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-sm text-ink-soft file:mr-3 file:rounded-lg file:border-2 file:border-ink/40 file:bg-cream-100 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-ink" />
        <p className="text-[11px] text-ink-mute">PDF only, 5 MB max. Replaces the previous file.</p>
        <button type="submit" disabled={busy} className="btn btn-primary !min-h-0 !px-5 !py-2 text-sm disabled:opacity-60">{busy ? 'Working…' : 'Upload'}</button>
      </form>

      <form onSubmit={saveDetails} className={`${card} space-y-3`}>
        <h3 className="font-display text-lg font-semibold text-ink">Button text</h3>
        <Field label="Button text"><input className={input} value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
        <button type="submit" disabled={busy} className="btn btn-primary !min-h-0 !px-5 !py-2 text-sm disabled:opacity-60">Save</button>
      </form>
    </div>
  )
}

// ───────────── profile photo ─────────────
function ProfileTab({ adminKey, onAuthError }) {
  const [saved, setSaved] = useState(null) // photo currently live on the site
  const [draft, setDraft] = useState('') // photo shown in the form
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const uploads = useRef([]) // photos uploaded in this form, so unused ones can be deleted

  const load = useCallback(async () => {
    try {
      const p = await apiGet('/api/profile')
      setSaved(p.image_url || '')
      setDraft(p.image_url || '')
    } catch (e) {
      setNotice({ type: 'err', text: e.message })
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => { load() }, [load])

  // Deletes photos uploaded during this session that did not end up on the profile.
  const cleanupUploads = async (keep) => {
    const unused = uploads.current.filter((u) => u && u !== keep)
    uploads.current = []
    await Promise.allSettled(unused.map((url) => apiSend('DELETE', '/api/profile/image', { key: adminKey, body: { url } })))
  }

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setNotice(null)
    try {
      await apiSend('PUT', '/api/profile', { key: adminKey, body: { image_url: draft || null } })
      await cleanupUploads(draft || null)
      setNotice({ type: 'ok', text: 'Profile photo saved.' })
      await load()
    } catch (err) {
      if (err.status === 401) return onAuthError()
      setNotice({ type: 'err', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const reset = async () => {
    await cleanupUploads(saved || null)
    setDraft(saved || '')
    setNotice(null)
  }

  const changed = draft !== (saved || '')

  return (
    <div className="space-y-4">
      <Notice notice={notice} />
      <form onSubmit={save} className={`${card} space-y-3`}>
        <h3 className="font-display text-lg font-semibold text-ink">Profile photo</h3>
        <p className="text-sm text-ink-soft">Shown in the About section. {loading ? 'Loading…' : !saved && 'No photo uploaded yet, so the site uses the default one.'}</p>
        <Field label="Photo" hint="Uploaded to Cloudinary. A square image (about 400 × 400) with your face near the centre looks best. JPG, PNG, WebP or GIF, up to 5 MB.">
          <ImageField value={draft} uploadPath="/api/profile/upload-image" onChange={setDraft} onUploaded={(url) => uploads.current.push(url)} adminKey={adminKey} onAuthError={onAuthError} onError={(text) => setNotice({ type: 'err', text })} />
        </Field>
        <div className="flex gap-2">
          <button type="submit" disabled={busy || !changed} className="btn btn-primary !min-h-0 !px-5 !py-2 text-sm disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
          {changed && <button type="button" className="btn btn-ghost !min-h-0 !px-5 !py-2 text-sm" onClick={reset}>Discard changes</button>}
        </div>
      </form>
    </div>
  )
}

// ───────────── login + shell ─────────────
const KEY = 'portfolio_admin_key'
const readKey = () => { try { return sessionStorage.getItem(KEY) || '' } catch { return '' } }
const writeKey = (v) => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY) } catch { /* ignore */ } }

function Login({ onLogin }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await apiSend('GET', '/api/admin/verify', { key: value.trim() })
      onLogin(value.trim())
    } catch (err) {
      setError(err.status === 401 ? 'That key is not correct.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className={`${card} mx-auto mt-24 max-w-sm space-y-4`}>
      <h1 className="font-display text-2xl font-semibold text-ink">Admin</h1>
      <Field label="Admin API key" hint="The ADMIN_API_KEY value from server/.env">
        <input className={input} type="password" autoFocus value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      {error && <Notice notice={{ type: 'err', text: error }} />}
      <button type="submit" disabled={busy || !value} className="btn btn-primary w-full disabled:opacity-60">{busy ? 'Checking…' : 'Sign in'}</button>
    </form>
  )
}

const TABS = ['Projects', 'Skills', 'Resume', 'Profile']

export default function Admin() {
  const [adminKey, setAdminKey] = useState(readKey)
  const [tab, setTab] = useState('Projects')

  const logout = useCallback(() => { writeKey(''); setAdminKey('') }, [])
  const login = (k) => { writeKey(k); setAdminKey(k) }

  if (!adminKey) return <div className="min-h-screen px-4"><Login onLogin={login} /></div>

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-ink">Portfolio admin</h1>
        <div className="flex gap-2">
          <a href="/" className={smallBtn}>View site</a>
          <button className={smallBtn} onClick={logout}>Sign out</button>
        </div>
      </header>

      <nav className="mb-5 flex gap-2" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-current={tab === t ? 'page' : undefined}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition ${tab === t ? 'border-ink bg-lav-200 text-ink' : 'border-ink/30 text-ink-soft hover:bg-lav-100'}`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === 'Projects' && (
        <CrudTab
          key="projects" path="/api/projects" fields={PROJECT_FIELDS} noun="Project" adminKey={adminKey} onAuthError={logout}
          defaults={() => ({})}
          titleOf={(p) => p.title} subtitleOf={(p) => `${p.image_url ? 'image · ' : 'no image · '}${p.link ? 'repo link' : 'no link'}`}
        />
      )}
      {tab === 'Skills' && (
        <CrudTab
          key="skills" path="/api/skills" fields={SKILL_FIELDS} noun="Skill" adminKey={adminKey} onAuthError={logout}
          defaults={() => ({})}
          titleOf={(s) => s.name} subtitleOf={(s) => (s.icon_url || s.logo || s.icon ? 'icon set' : 'no icon')}
        />
      )}
      {tab === 'Resume' && <ResumeTab adminKey={adminKey} onAuthError={logout} />}
      {tab === 'Profile' && <ProfileTab adminKey={adminKey} onAuthError={logout} />}
    </div>
  )
}