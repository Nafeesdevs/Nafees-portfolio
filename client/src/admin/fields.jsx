import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { asset, uploadFiles } from '../lib/api';

/* ---------- Field schemas for every editable thing ---------- */
export const SCHEMAS = {
  navigation: [
    { k: 'navHomeLabel', label: 'Home navigation label', type: 'text' },
    { k: 'navServicesLabel', label: 'Services navigation label', type: 'text' },
    { k: 'navProjectsLabel', label: 'Projects navigation label', type: 'text' },
    { k: 'navExperienceLabel', label: 'Experience navigation label', type: 'text' },
    { k: 'navAboutLabel', label: 'About navigation label', type: 'text' },
    { k: 'navContactLabel', label: 'Contact navigation label', type: 'text' },
    { k: 'navCtaLabel', label: 'Desktop navigation CTA', type: 'text' },
    { k: 'mobileCtaLabel', label: 'Mobile navigation CTA', type: 'text' },
  ],
  hero: [
    { k: 'name', label: 'Your name', type: 'text' },
    { k: 'logoText', label: 'Logo text (navbar)', type: 'text' },
    { k: 'heroGreeting', label: 'Greeting before your name', type: 'text' },
    { k: 'heroRolePrefix', label: 'Text before rotating role', type: 'text' },
    { k: 'heroHeadline', label: 'Hero headline', type: 'textarea', rows: 2 },
    { k: 'heroSubline', label: 'Hero introduction / subline', type: 'textarea', rows: 2 },
    { k: 'roles', label: 'Rotating roles (one per line)', type: 'list', hint: 'Shown one at a time in the hero and joined in the bottom pill.' },
    { k: 'heroPrimaryCta', label: 'Primary button label', type: 'text' },
    { k: 'heroPrimaryCtaUrl', label: 'Primary button URL', type: 'text', hint: 'Use #contact for section scroll or a full URL.' },
    { k: 'heroPrimaryCtaEnabled', label: 'Enable primary button', type: 'bool' },
    { k: 'heroSecondaryCta', label: 'Secondary button label', type: 'text' },
    { k: 'heroSecondaryCtaUrl', label: 'Secondary button URL', type: 'text', hint: 'Use #projects for section scroll or a full URL.' },
    { k: 'heroSecondaryCtaEnabled', label: 'Enable secondary button', type: 'bool' },
    { k: 'heroResumeCta', label: 'Resume button label', type: 'text' },
    { k: 'resumeUrl', label: 'Resume PDF URL / Upload', type: 'file' },
    { k: 'heroResumeCtaEnabled', label: 'Enable resume button', type: 'bool' },
    { k: 'availabilityLabel', label: 'Availability text', type: 'text' },
    { k: 'scrollLabel', label: 'Scroll indicator text', type: 'text' },
    { k: 'available', label: 'Show “Available for work” badge', type: 'bool' },
  ],
  keywords: [
    { k: 'keywordsLabel', label: 'Small label', type: 'text' },
    { k: 'keywordsIntro', label: 'Opening statement', type: 'text' },
    { k: 'keywords', label: 'Highlighted value phrases', type: 'tags', hint: 'Press Enter after each phrase. These also scroll in the ticker.' },
    { k: 'keywordsOutro', label: 'Closing statement', type: 'text' },
  ],
  sections: [
    { k: 'techEyebrow', label: 'Tech stack — small label', type: 'text' },
    { k: 'techTitle', label: 'Tech stack — title', type: 'text' },
    { k: 'techText', label: 'Tech stack — text', type: 'textarea' },
    { k: 'techCountLabel', label: 'Tech stack — count caption', type: 'textarea', rows: 2 },
    { k: 'servicesEyebrow', label: 'Services — small label', type: 'text' },
    { k: 'servicesTitle', label: 'Services — title (white)', type: 'text' },
    { k: 'servicesTitleMuted', label: 'Services — title (muted)', type: 'text' },
    { k: 'servicesText', label: 'Services — text', type: 'textarea' },
    { k: 'servicesBottomText', label: 'Services — bottom message', type: 'text' },
    { k: 'servicesBottomCta', label: 'Services — bottom CTA', type: 'text' },
    { k: 'projectsTitle', label: 'Projects — title (dark)', type: 'text' },
    { k: 'projectsTitleMuted', label: 'Projects — title (muted)', type: 'text' },
    { k: 'projectsEyebrow', label: 'Projects — small label', type: 'text' },
    { k: 'projectsViewAllLabel', label: 'Projects — view all link', type: 'text' },
    { k: 'projectsIntro', label: 'Projects — intro', type: 'text' },
    { k: 'projectsScrollLabel', label: 'Projects — scroll label', type: 'text' },
    { k: 'experienceEyebrow', label: 'Experience — small label', type: 'text' },
    { k: 'experienceTitle', label: 'Experience — heading', type: 'text' },
    { k: 'experienceTitleAccent', label: 'Experience — heading accent', type: 'text' },
    { k: 'experienceCurrentLabel', label: 'Experience — current badge', type: 'text' },
  ],
  about: [
    { k: 'photo', label: 'Your photo', type: 'image' },
    { k: 'aboutTitle', label: 'Heading word (before “me.”)', type: 'text' },
    { k: 'aboutEyebrow', label: 'Small label', type: 'text' },
    { k: 'aboutTitleAccent', label: 'Heading accent', type: 'text' },
    { k: 'aboutListLabel', label: 'Skills list label', type: 'text' },
    { k: 'downloadCvLabel', label: 'CV button label', type: 'text' },
    { k: 'aboutRole', label: 'Your role', type: 'text' },
    { k: 'aboutBio', label: 'Short bio (big text)', type: 'textarea', rows: 3 },
    { k: 'aboutLong', label: 'Longer description', type: 'textarea', rows: 5 },
    { k: 'whatIDo', label: 'What I do (one per line)', type: 'list' },
    { k: 'stats', label: 'Stats', type: 'stats' },
    { k: 'email', label: 'Email', type: 'text' },
    { k: 'phone', label: 'Phone', type: 'text' },
    { k: 'location', label: 'Location', type: 'text' },
    { k: 'linkedin', label: 'LinkedIn URL', type: 'text' },
    { k: 'github', label: 'GitHub URL', type: 'text' },
    { k: 'instagram', label: 'Instagram URL', type: 'text' },
    { k: 'resumeUrl', label: 'CV / Resume (PDF)', type: 'file' },
  ],
  contactcopy: [
    { k: 'contactEyebrow', label: 'Small label', type: 'text' },
    { k: 'contactTitle', label: 'Contact title', type: 'text' },
    { k: 'contactTitleItalic', label: 'Contact title accent', type: 'text' },
    { k: 'contactIntro', label: 'Contact introduction', type: 'textarea' },
    { k: 'contactPhoneLabel', label: 'Phone label', type: 'text' },
    { k: 'contactLocationLabel', label: 'Location label', type: 'text' },
    { k: 'contactTimeLabel', label: 'Local time label', type: 'text' },
    { k: 'contactInterestLabel', label: 'Interest label', type: 'text' },
    { k: 'contactNamePlaceholder', label: 'Name placeholder', type: 'text' },
    { k: 'contactEmailPlaceholder', label: 'Email placeholder', type: 'text' },
    { k: 'contactSubjectPlaceholder', label: 'Subject placeholder', type: 'text' },
    { k: 'contactPhonePlaceholder', label: 'Phone placeholder', type: 'text' },
    { k: 'contactMessagePlaceholder', label: 'Message placeholder', type: 'text' },
    { k: 'contactFormVisible', label: 'Show contact form', type: 'bool' },
    { k: 'contactSubmitLabel', label: 'Submit button', type: 'text' },
    { k: 'contactSendingLabel', label: 'Submitting state', type: 'text' },
    { k: 'contactSuccessMessage', label: 'Success message', type: 'textarea' },
    { k: 'footerRole', label: 'Footer role', type: 'text' },
    { k: 'footerText', label: 'Footer description', type: 'textarea' },
    { k: 'footerBookCta', label: 'Footer CTA', type: 'text' },
    { k: 'footerNavigateLabel', label: 'Footer navigation title', type: 'text' },
    { k: 'footerServicesLabel', label: 'Footer services title', type: 'text' },
    { k: 'footerContactLabel', label: 'Footer contact title', type: 'text' },
    { k: 'footerBackTopLabel', label: 'Back to top label', type: 'text' },
    { k: 'footerVisible', label: 'Show footer', type: 'bool' },
  ],
  techs: [
    { k: 'name', label: 'Name', type: 'text', required: true },
    { k: 'category', label: 'Category', type: 'text', hint: 'e.g. Frontend, Backend, Database' },
    { k: 'logo', label: 'Logo', type: 'image' },
    { k: 'bgImage', label: 'Background image', type: 'image' },
    { k: 'color', label: 'Glow colour', type: 'color' },
  ],
  services: [
    { k: 'title', label: 'Title', type: 'text', required: true },
    { k: 'description', label: 'Description', type: 'textarea' },
  ],
  experience: [
    { k: 'role', label: 'Role', type: 'text', required: true },
    { k: 'company', label: 'Company', type: 'text' },
    { k: 'period', label: 'Period', type: 'text', hint: 'e.g. 2023 — Present' },
    { k: 'location', label: 'Location', type: 'text' },
    { k: 'description', label: 'Description', type: 'textarea' },
    { k: 'current', label: 'Current position', type: 'bool' },
  ],
  projects: [
    { group: 'Card & slider' },
    { k: 'title', label: 'Project title', type: 'text', required: true },
    { k: 'category', label: 'Category / subtitle', type: 'text' },
    { k: 'year', label: 'Year', type: 'text' },
    { k: 'shortDesc', label: 'Short description', type: 'textarea' },
    { k: 'tags', label: 'Tags', type: 'tags' },
    { k: 'coverImage', label: 'Cover image (slider)', type: 'image' },
    { k: 'featured', label: 'Show on website', type: 'bool' },
    { group: 'Case study — intro' },
    { k: 'heroImage', label: 'Case study hero image', type: 'image' },
    { k: 'liveUrl', label: 'Live site URL', type: 'text' },
    { k: 'client', label: 'Client', type: 'text' },
    { k: 'whatIDid', label: 'What I did (one per line)', type: 'list' },
    { group: 'Case study — story' },
    { k: 'overview', label: 'Behind the work (overview)', type: 'textarea', rows: 4 },
    { k: 'started', label: 'Where it started (challenge)', type: 'textarea', rows: 3 },
    { k: 'process', label: 'How we got there (process)', type: 'textarea', rows: 3 },
    { k: 'gallery', label: 'The full picture — gallery (tall screenshots look best)', type: 'images' },
    { k: 'impact', label: 'Made a difference (one per line)', type: 'list' },
    { group: 'Case study — testimonial' },
    { k: 'quote', label: 'Quote', type: 'textarea', rows: 3 },
    { k: 'quoteAuthor', label: 'Quote author', type: 'text' },
    { k: 'quoteRole', label: 'Author role / company', type: 'text' },
  ],
};

/* ---------- Inputs ---------- */
function Upload({ multiple, accept = 'image/*', onDone, children }) {
  const ref = useRef();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <>
      <input ref={ref} type="file" hidden multiple={multiple} accept={accept} onChange={async (e) => {
        if (!e.target.files?.length) return;
        setBusy(true); setErr('');
        try { onDone(await uploadFiles(e.target.files)); } catch (x) { setErr(x.message); }
        setBusy(false); e.target.value = '';
      }} />
      <button type="button" onClick={() => ref.current.click()} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-paper hover:bg-white/10">
        {busy ? 'Uploading…' : children}
      </button>
      {err && <span className="text-xs text-red-300">{err}</span>}
    </>
  );
}

function Tags({ value = [], onChange }) {
  const [v, setV] = useState('');
  const add = () => {
    const t = v.trim();
    if (t && !value.includes(t)) flushSync(() => onChange([...value, t]));
    setV('');
  };
  return (
    <div className="adm-input flex min-h-[46px] flex-wrap items-center gap-1.5">
      {value.map((t, i) => (
        <span key={i} className="flex items-center gap-1 rounded-md bg-lime/15 px-2 py-1 text-xs text-lime">
          {t}
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="opacity-60 hover:opacity-100">×</button>
        </span>
      ))}
      <input value={v} onChange={(e) => setV(e.target.value)} onBlur={add} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } if (e.key === 'Backspace' && !v && value.length) onChange(value.slice(0, -1)); }}
        placeholder="Type & press Enter" className="min-w-[120px] flex-1 bg-transparent text-sm outline-none" />
    </div>
  );
}

export function Field({ f, value, onChange }) {
  if (f.group) return <div className="col-span-full mt-4 border-b border-white/10 pb-2 text-xs font-semibold uppercase tracking-widest text-lime/80">{f.group}</div>;
  const wide = ['textarea', 'list', 'tags', 'images', 'stats'].includes(f.type);
  let input;
  switch (f.type) {
    case 'textarea':
      input = <textarea rows={f.rows || 3} className="adm-input resize-y" value={value || ''} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'list':
      input = <textarea rows={Math.max(3, (value || []).length + 1)} className="adm-input resize-y" value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} onBlur={(e) => onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))} />;
      break;
    case 'tags':
      input = <Tags value={value || []} onChange={onChange} />;
      break;
    case 'bool':
      input = (
        <button type="button" onClick={() => onChange(!value)} className={`flex h-7 w-12 items-center rounded-full p-1 transition ${value ? 'bg-lime' : 'bg-white/15'}`}>
          <span className={`h-5 w-5 rounded-full bg-ink transition ${value ? 'translate-x-5' : ''}`} />
        </button>
      );
      break;
    case 'color':
      input = (
        <div className="flex items-center gap-2">
          <input type="color" value={value || '#888888'} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-transparent" />
          <input className="adm-input" value={value || ''} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
      break;
    case 'image':
    case 'file':
      input = (
        <div className="flex items-start gap-3">
          <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-ink-2">
            {value ? (f.type === 'image' ? <img src={asset(value)} alt="" className="h-full w-full object-contain" /> : <span className="text-xs text-paper/50">File ✓</span>) : <span className="text-[10px] text-paper/30">None</span>}
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <input className="adm-input" placeholder="Paste a URL or upload" value={value || ''} onChange={(e) => onChange(e.target.value)} />
            <div className="flex flex-wrap items-center gap-2">
              <Upload accept={f.type === 'file' ? 'application/pdf,image/*' : 'image/*'} onDone={(u) => onChange(u[0])}>Upload</Upload>
              {value && <button type="button" onClick={() => onChange('')} className="text-xs text-red-300/80 hover:text-red-300">Remove</button>}
            </div>
          </div>
        </div>
      );
      break;
    case 'images': {
      const list = value || [];
      const move = (i, d) => { const n = [...list]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
      input = (
        <div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {list.map((u, i) => (
              <div key={u + i} className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-white/10 bg-ink-2">
                <img src={asset(u)} alt="" className="h-full w-full object-cover object-top" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 p-1 text-xs opacity-0 transition group-hover:opacity-100">
                  <button type="button" onClick={() => move(i, -1)}>◀</button>
                  <button type="button" className="text-red-300" onClick={() => onChange(list.filter((_, j) => j !== i))}>✕</button>
                  <button type="button" onClick={() => move(i, 1)}>▶</button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2"><Upload multiple onDone={(u) => onChange([...list, ...u])}>+ Add images</Upload></div>
        </div>
      );
      break;
    }
    case 'stats': {
      const list = value || [];
      const set = (i, k, v) => onChange(list.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
      input = (
        <div className="space-y-2">
          {list.map((s, i) => (
            <div key={i} className="flex gap-2">
              <input className="adm-input w-28" placeholder="40+" value={s.value || ''} onChange={(e) => set(i, 'value', e.target.value)} />
              <input className="adm-input" placeholder="Projects shipped" value={s.label || ''} onChange={(e) => set(i, 'label', e.target.value)} />
              <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="px-2 text-red-300">✕</button>
            </div>
          ))}
          <button type="button" onClick={() => onChange([...list, { value: '', label: '' }])} className="text-xs text-lime">+ Add stat</button>
        </div>
      );
      break;
    }
    default:
      input = <input className="adm-input" required={f.required} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div className={`block ${wide ? 'col-span-full' : ''}`}>
      <span className="adm-label">{f.label}{f.required && <span className="text-lime"> *</span>}</span>
      {input}
      {f.hint && <span className="mt-1 block text-[11px] text-paper/35">{f.hint}</span>}
    </div>
  );
}

export function Form({ schema, value, onChange }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {schema.map((f, i) => (
        <Field key={f.k || i} f={f} value={value?.[f.k]} onChange={(v) => onChange({ ...value, [f.k]: v })} />
      ))}
    </div>
  );
}
