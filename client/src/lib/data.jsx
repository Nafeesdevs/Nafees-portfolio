import { createContext, useContext, useEffect, useState } from 'react';
import { api, portfolioUpdateKey } from './api';
import * as fallback from '../data/fallback';

const DataCtx = createContext(null);

const slugify = (s = '') => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Used when the API is unreachable, so the site never renders empty.
const demo = {
  profile: fallback.profile,
  techs: fallback.techs,
  services: fallback.services,
  experience: fallback.experience,
  projects: fallback.projects.map((p, i) => ({ ...p, _id: `demo-${i}`, slug: slugify(p.title) })),
  demo: true,
};

export function DataProvider({ children }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    const load = () => api('/portfolio')
      .then((d) => alive && setData({ ...d, profile: { ...fallback.profile, ...d.profile } }))
      .catch(() => alive && setData((current) => current || demo));
    const onStorage = (event) => { if (event.key === portfolioUpdateKey) load(); };
    const onVisible = () => { if (!document.hidden) load(); };

    load();
    window.addEventListener('portfolio:updated', load);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', load);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      window.removeEventListener('portfolio:updated', load);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', load);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return <DataCtx.Provider value={data}>{children}</DataCtx.Provider>;
}

export const useData = () => useContext(DataCtx);
