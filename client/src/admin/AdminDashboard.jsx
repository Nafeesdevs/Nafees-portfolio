import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, asset, auth, signalPortfolioUpdate } from '../lib/api';
import { Form, SCHEMAS } from './fields';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '◎' },
  { id: 'navigation', label: 'Navigation & CTAs', icon: '↗', profile: true },
  { id: 'hero', label: 'Hero', icon: '✦', profile: true },
  { id: 'keywords', label: 'Keywords', icon: '❝', profile: true },
  { id: 'sections', label: 'Section texts', icon: '¶', profile: true },
  { id: 'techs', label: 'Tech stack', icon: '⌘', col: true },
  { id: 'services', label: 'Services', icon: '◇', col: true },
  { id: 'projects', label: 'Projects', icon: '▣', col: true },
  { id: 'experience', label: 'Experience', icon: '≡', col: true },
  { id: 'about', label: 'About', icon: '☺', profile: true },
  { id: 'contactcopy', label: 'Contact & Footer', icon: '✉', profile: true },
  { id: 'messages', label: 'Messages', icon: '✉' },
  { id: 'account', label: 'Account', icon: '⚙' },
];

const titleOf = (col, it) => it.title || it.name || it.role || 'Untitled';
const subOf = (col, it) => ({ techs: it.category, services: it.description, projects: `${it.category || ''} · ${it.year || ''}`, experience: `${it.company || ''} · ${it.period || ''}` }[col]);
const thumbOf = (col, it) => ({ techs: it.logo, projects: it.coverImage }[col]);

function AdminScrollArea({ children, className = '', viewportClassName = '', as = 'div', ...viewportProps }) {
  const viewport = useRef();
  const drag = useRef(null);
  const [thumb, setThumb] = useState({ visible: false, height: 0, top: 0 });

  const updateThumb = useCallback(() => {
    const el = viewport.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 1) return setThumb({ visible: false, height: 0, top: 0 });
    const height = Math.max(36, (el.clientHeight / el.scrollHeight) * el.clientHeight);
    const top = (el.scrollTop / maxScroll) * (el.clientHeight - height);
    setThumb({ visible: true, height, top });
  }, []);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    updateThumb();
    const observer = new ResizeObserver(updateThumb);
    observer.observe(el);
    [...el.children].forEach((child) => observer.observe(child));
    const mutations = new MutationObserver(updateThumb);
    mutations.observe(el, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, [updateThumb]);

  const moveThumb = (e) => {
    if (!drag.current || !viewport.current) return;
    const el = viewport.current;
    const travel = el.clientHeight - thumb.height;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (travel > 0) el.scrollTop = drag.current.scrollTop + ((e.clientY - drag.current.y) / travel) * maxScroll;
  };

  const stopDrag = (e) => {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const jumpTo = (e) => {
    if (e.target !== e.currentTarget || !viewport.current) return;
    const el = viewport.current;
    const travel = el.clientHeight - thumb.height;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (travel > 0) el.scrollTo({ top: ((e.nativeEvent.offsetY - thumb.height / 2) / travel) * maxScroll, behavior: 'smooth' });
  };

  const Viewport = as;
  return (
    <div className={`relative ${className}`}>
      <Viewport ref={viewport} onScroll={updateThumb} className={`admin-scroll-viewport h-full overflow-y-auto ${viewportClassName}`} {...viewportProps}>
        {children}
      </Viewport>
      {thumb.visible && (
        <div onPointerDown={jumpTo} className="absolute inset-y-0 right-0 w-1 rounded-full bg-white/[0.025]">
          <div
            className="absolute left-0 w-full cursor-grab touch-none rounded-full bg-lime/[.35] transition-colors hover:bg-lime/60 active:cursor-grabbing active:bg-lime/70"
            style={{ height: thumb.height, transform: `translateY(${thumb.top}px)` }}
            onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); drag.current = { y: e.clientY, scrollTop: viewport.current.scrollTop }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={moveThumb}
            onPointerUp={stopDrag}
            onPointerCancel={stopDrag}
          />
        </div>
      )}
    </div>
  );
}

function Toast({ msg }) {
  if (!msg) return null;
  return <div className={`fixed bottom-6 right-6 z-50 rounded-xl px-4 py-3 text-sm shadow-xl ${msg.err ? 'bg-red-500/90 text-white' : 'bg-lime text-ink'}`}>{msg.text}</div>;
}

function Collection({ col, notify }) {
  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const load = useCallback(() => api(`/admin/${col}`, { admin: true }).then(setItems).catch((e) => notify(e.message, true)), [col, notify]);
  useEffect(() => { load(); setEdit(null); }, [load]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (edit._id) await api(`/admin/${col}/${edit._id}`, { method: 'PUT', body: edit, admin: true });
      else await api(`/admin/${col}`, { method: 'POST', body: { ...edit, order: items.length }, admin: true });
      signalPortfolioUpdate();
      notify('Saved'); setEdit(null); load();
    } catch (x) { notify(x.message, true); }
    setSaving(false);
  };
  const del = async (it) => {
    if (!confirm(`Delete “${titleOf(col, it)}”?`)) return;
    try {
      await api(`/admin/${col}/${it._id}`, { method: 'DELETE', admin: true });
      signalPortfolioUpdate();
      notify('Deleted'); load();
    } catch (e) { notify(e.message, true); }
  };
  const move = async (i, d) => {
    const n = [...items]; const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    setItems(n);
    try {
      await api(`/admin/${col}/reorder`, { method: 'POST', body: { ids: n.map((x) => x._id) }, admin: true });
      signalPortfolioUpdate();
    } catch (e) { notify(e.message, true); }
  };

  const blank = col === 'projects' ? { featured: true, tags: [], gallery: [], impact: [], whatIDid: [] } : col === 'techs' ? { color: '#61dafb' } : {};

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-paper/50">{items.length} item{items.length === 1 ? '' : 's'} · use the arrows to reorder</p>
        <button onClick={() => setEdit(blank)} className="btn-lime py-2 text-sm">+ Add new</button>
      </div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={it._id} className="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-ink-2 p-3 transition hover:border-white/15">
            <div className="flex flex-col text-xs text-paper/40">
              <button onClick={() => move(i, -1)} className="hover:text-lime">▲</button>
              <button onClick={() => move(i, 1)} className="hover:text-lime">▼</button>
            </div>
            {thumbOf(col, it) !== undefined && (
              <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-3">
                {thumbOf(col, it) && <img src={asset(thumbOf(col, it))} alt="" className={col === 'techs' ? 'h-7 w-7 object-contain' : 'h-full w-full object-cover'} />}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{titleOf(col, it)} {col === 'projects' && !it.featured && <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-paper/50">hidden</span>}</div>
              <div className="truncate text-xs text-paper/45">{subOf(col, it)}</div>
            </div>
            <button onClick={() => setEdit(it)} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs hover:bg-white/5">Edit</button>
            <button onClick={() => del(it)} className="rounded-lg px-2 py-1.5 text-xs text-red-300/70 hover:text-red-300">Delete</button>
          </div>
        ))}
        {!items.length && <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-paper/40">Nothing here yet.</div>}
      </div>

      {edit && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-sm" onClick={() => setEdit(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-2xl flex-col border-l border-white/10 bg-ink">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h3 className="font-medium">{edit._id ? 'Edit' : 'New'} {TABS.find((t) => t.id === col)?.label.replace(/s$/, '')}</h3>
              <button type="button" onClick={() => setEdit(null)} className="text-paper/50 hover:text-paper">✕</button>
            </div>
            <AdminScrollArea className="min-h-0 flex-1" viewportClassName="p-6" data-lenis-prevent>
              <Form schema={SCHEMAS[col]} value={edit} onChange={setEdit} />
            </AdminScrollArea>
            <div className="flex justify-end gap-2 border-t border-white/10 px-6 py-4">
              <button type="button" onClick={() => setEdit(null)} className="rounded-xl px-4 py-2 text-sm text-paper/60">Cancel</button>
              <button disabled={saving} className="btn-lime py-2 text-sm">{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Messages({ notify }) {
  const [list, setList] = useState([]);
  const [replying, setReplying] = useState(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const load = useCallback(() => api('/admin/messages', { admin: true }).then(setList).catch((e) => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);
  const mark = async (m) => { await api(`/admin/messages/${m._id}`, { method: 'PUT', body: { read: !m.read, status: m.status === 'replied' ? 'replied' : (m.read ? 'new' : 'read') }, admin: true }); load(); };
  const del = async (m) => { if (confirm('Delete this message?')) { await api(`/admin/messages/${m._id}`, { method: 'DELETE', admin: true }); load(); } };
  const openReply = (m) => { setReplying(m._id); setDraft(m.adminReply || ''); };
  const sendReply = async (m) => {
    if (!draft.trim()) return notify('Write a reply first', true);
    setSending(true);
    try {
      const result = await api(`/admin/messages/${m._id}/reply`, { method: 'POST', body: { reply: draft }, admin: true });
      if (result.delivered) notify('Reply sent and saved in MongoDB');
      else {
        notify(result.configured ? 'Reply saved. Email delivery failed — opening your email app.' : 'Reply saved. Opening your email app to send it.');
        window.location.href = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: Your portfolio enquiry')}&body=${encodeURIComponent(draft)}`;
      }
      setReplying(null); setDraft(''); load();
    } catch (error) { notify(error.message, true); }
    setSending(false);
  };
  return (
    <div className="space-y-3">
      {list.map((m) => (
        <div key={m._id} className={`rounded-xl border p-5 ${m.read ? 'border-white/[0.06] bg-ink-2/50' : 'border-lime/25 bg-ink-2'}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-medium">{m.name} {!m.read && <span className="ml-2 rounded bg-lime px-1.5 py-0.5 text-[10px] text-ink">NEW</span>} {m.status === 'replied' && <span className="ml-2 rounded bg-blue-400/15 px-1.5 py-0.5 text-[10px] text-blue-300">REPLIED</span>}</div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm">
                <a href={`mailto:${m.email}`} className="text-lime/80 hover:text-lime">{m.email}</a>
                {m.phone ? (
                  <a href={`https://wa.me/${m.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-lime/80 hover:text-lime" title="Chat on WhatsApp">
                    <span className="opacity-70">💬</span>
                    <span>{m.phone}</span>
                  </a>
                ) : (
                  <span className="text-xs text-paper/40">No phone provided</span>
                )}
              </div>
            </div>
            <div className="text-xs text-paper/40">{new Date(m.createdAt).toLocaleString()}</div>
          </div>
          {m.service && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-white/5 px-2 py-1 text-paper/70">{m.service}</span>
            </div>
          )}
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-paper/75">{m.message}</p>
          {m.adminReply && replying !== m._id && (
            <div className="mt-4 rounded-lg border border-blue-400/15 bg-blue-400/[0.05] p-3">
              <div className="mb-1 text-[10px] uppercase tracking-widest text-blue-300/70">Your saved reply {m.repliedAt && `· ${new Date(m.repliedAt).toLocaleString()}`}</div>
              <p className="whitespace-pre-wrap text-sm text-paper/65">{m.adminReply}</p>
            </div>
          )}
          {replying === m._id && (
            <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4">
              <label className="adm-label">Reply to {m.name}</label>
              <textarea autoFocus rows={5} className="adm-input resize-y" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write your response…" />
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => { setReplying(null); setDraft(''); }} className="rounded-lg px-3 py-2 text-xs text-paper/50 hover:text-paper">Cancel</button>
                <button type="button" disabled={sending} onClick={() => sendReply(m)} className="btn-lime py-2 text-xs disabled:opacity-60">{sending ? 'Sending…' : 'Send reply'}</button>
              </div>
            </div>
          )}
          <div className="mt-4 flex gap-3 text-xs">
            <button onClick={() => openReply(m)} className="text-lime/80 hover:text-lime">{m.adminReply ? 'Edit reply' : 'Reply'}</button>
            <button onClick={() => mark(m)} className="text-paper/50 hover:text-paper">Mark as {m.read ? 'unread' : 'read'}</button>
            <button onClick={() => del(m)} className="text-red-300/70 hover:text-red-300">Delete</button>
          </div>
        </div>
      ))}
      {!list.length && <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-paper/40">No messages yet. They appear here when someone uses the contact form.</div>}
    </div>
  );
}

function Account({ notify }) {
  const [f, setF] = useState({ email: '', currentPassword: '', newPassword: '' });
  const submit = async (e) => {
    e.preventDefault();
    try { await api('/auth/password', { method: 'PUT', body: f, admin: true }); notify('Account updated'); setF({ email: '', currentPassword: '', newPassword: '' }); }
    catch (x) { notify(x.message, true); }
  };
  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <div><span className="adm-label">New email (optional)</span><input type="email" className="adm-input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <div><span className="adm-label">New password (optional)</span><input type="password" className="adm-input" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} /></div>
      <div><span className="adm-label">Current password *</span><input type="password" required className="adm-input" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} /></div>
      <button className="btn-lime py-2 text-sm">Update account</button>
    </form>
  );
}

export default function AdminDashboard() {
  const nav = useNavigate();
  const [tab, setTab] = useState('overview');
  const [me, setMe] = useState(null);
  const [profile, setProfile] = useState(null);
  const [counts, setCounts] = useState({});
  const [toast, setToast] = useState(null);
  const [menu, setMenu] = useState(false);

  const notify = useCallback((text, err) => { setToast({ text, err }); setTimeout(() => setToast(null), 2600); }, []);

  useEffect(() => {
    document.title = 'Admin · Portfolio';
    if (!auth.get()) return nav('/admin-side', { replace: true });
    api('/auth/me', { admin: true })
      .then((m) => { setMe(m); return api('/admin/profile', { admin: true }); })
      .then(setProfile)
      .catch(() => { auth.clear(); nav('/admin-side', { replace: true }); });
  }, [nav]);

  useEffect(() => {
    if (!me || tab !== 'overview') return;
    Promise.all(['techs', 'services', 'projects', 'experience', 'messages'].map((c) => api(`/admin/${c}`, { admin: true }).then((r) => [c, r])))
      .then((r) => setCounts(Object.fromEntries(r.map(([c, l]) => [c, c === 'messages' ? { total: l.length, unread: l.filter((m) => !m.read).length } : l.length]))))
      .catch(() => {});
  }, [me, tab]);

  const saveProfile = async () => {
    try {
      setProfile(await api('/admin/profile', { method: 'PUT', body: profile, admin: true }));
      signalPortfolioUpdate();
      notify('Saved — website updated');
    }
    catch (x) { notify(x.message, true); }
  };
  const logout = () => { auth.clear(); nav('/admin-side', { replace: true }); };

  if (!me || !profile) return <div className="flex h-screen items-center justify-center bg-ink text-paper/40">Loading…</div>;
  const current = TABS.find((t) => t.id === tab);

  return (
    <div className="min-h-screen bg-[#0c0c0b] font-sans text-paper">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-white/[0.07] bg-ink p-5 transition-transform lg:translate-x-0 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8 shrink-0 px-2 text-lg font-semibold tracking-tighter2">{profile.logoText}<sup className="text-xs text-lime">✦</sup> <span className="ml-1 text-xs font-normal text-paper/40">admin</span></div>
        <AdminScrollArea as="nav" className="min-h-0 flex-1" viewportClassName="space-y-1 pr-3">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); setMenu(false); }} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${tab === t.id ? 'bg-lime/10 text-lime' : 'text-paper/60 hover:bg-white/5 hover:text-paper'}`}>
              <span className="w-4 text-center opacity-80">{t.icon}</span>{t.label}
              {t.id === 'messages' && counts.messages?.unread > 0 && <span className="ml-auto rounded-full bg-lime px-1.5 text-[10px] text-ink">{counts.messages.unread}</span>}
            </button>
          ))}
        </AdminScrollArea>
        <div className="shrink-0 space-y-2 pt-3">
          <a href="/" target="_blank" rel="noreferrer" className="block rounded-lg border border-white/10 px-3 py-2 text-center text-sm hover:bg-white/5">View website ↗</a>
          <button onClick={logout} className="w-full rounded-lg px-3 py-2 text-sm text-paper/50 hover:text-red-300">Log out</button>
        </div>
      </aside>
      {menu && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setMenu(false)} />}

      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.07] bg-[#0c0c0b]/85 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenu(true)} className="rounded-lg border border-white/10 px-2.5 py-1.5 lg:hidden">☰</button>
            <h1 className="text-lg font-medium">{current.label}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-paper/40 sm:block">{me.email}</span>
            {current.profile && <button onClick={saveProfile} className="btn-lime py-2 text-sm">Save changes</button>}
          </div>
        </header>

        <div className="mx-auto max-w-5xl p-5 sm:p-8">
          {tab === 'overview' && (
            <div>
              <p className="mb-8 text-paper/50">Welcome back, {profile.name?.split(' ')[0]}. Everything on your site is editable from here.</p>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                {[['projects', 'Projects'], ['techs', 'Technologies'], ['services', 'Services'], ['experience', 'Experience']].map(([k, l]) => (
                  <button key={k} onClick={() => setTab(k)} className="rounded-2xl border border-white/[0.07] bg-ink-2 p-5 text-left transition hover:border-lime/30">
                    <div className="text-3xl font-medium tracking-tighter2">{counts[k] ?? '–'}</div>
                    <div className="mt-1 text-xs text-paper/50">{l}</div>
                  </button>
                ))}
                <button onClick={() => setTab('messages')} className="rounded-2xl border border-lime/20 bg-lime/[0.06] p-5 text-left">
                  <div className="text-3xl font-medium tracking-tighter2 text-lime">{counts.messages?.unread ?? '–'}</div>
                  <div className="mt-1 text-xs text-paper/50">Unread messages</div>
                </button>
              </div>
              <div className="mt-10 rounded-2xl border border-white/[0.07] bg-ink-2 p-6 text-sm leading-relaxed text-paper/60">
                <div className="mb-2 font-medium text-paper">Tips</div>
                <ul className="list-disc space-y-1 pl-5">
                  <li>Project cover images look best at 16:10 (e.g. 1600×1000). Gallery images can be tall full-page screenshots — they scroll inside their frames.</li>
                  <li>Tech logos: upload an SVG/PNG or paste a URL (devicon.dev has free logos).</li>
                  <li>This admin page is not linked anywhere on the public site — bookmark <code className="text-lime">/admin-side</code>.</li>
                </ul>
              </div>
            </div>
          )}
          {current.profile && (
            <div className="rounded-2xl border border-white/[0.07] bg-ink p-6 sm:p-8">
              <Form schema={SCHEMAS[tab]} value={profile} onChange={setProfile} />
              <div className="mt-8 flex justify-end"><button onClick={saveProfile} className="btn-lime py-2 text-sm">Save changes</button></div>
            </div>
          )}
          {current.col && <Collection key={tab} col={tab} notify={notify} />}
          {tab === 'messages' && <Messages notify={notify} />}
          {tab === 'account' && <Account notify={notify} />}
        </div>
      </main>
      <Toast msg={toast} />
    </div>
  );
}
