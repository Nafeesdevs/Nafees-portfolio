import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useData } from '../lib/data';
import { useLenis, scrollToId } from '../lib/smooth';
import Hero from '../sections/Hero';
import Keywords from '../sections/Keywords';
import TechStack from '../sections/TechStack';
import Services from '../sections/Services';
import Projects from '../sections/Projects';
import Experience from '../sections/Experience';
import About from '../sections/About';
import Contact from '../sections/Contact';

export default function Home({ ready }) {
  const data = useData();
  const lenis = useLenis();
  const { hash } = useLocation();

  // Recalculate triggers once fonts and images have loaded
  useEffect(() => {
    const r = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(r);
    window.addEventListener('load', r);
    const t = setTimeout(r, 1200);
    return () => { window.removeEventListener('load', r); clearTimeout(t); };
  }, [data]);

  // Arriving from another page with /#section
  useEffect(() => {
    if (!hash || !data || !ready) return;
    const id = hash.slice(1);
    const t = setTimeout(() => scrollToId(lenis, id), 300);
    return () => clearTimeout(t);
  }, [hash, data, ready, lenis]);

  if (!data) return <div className="h-screen bg-black" />;
  const { profile, techs, services, experience, projects } = data;

  return (
    <main>
      <Hero profile={profile} ready={ready} />
      <Keywords profile={profile} />
      <TechStack profile={profile} techs={techs} />
      <Services profile={profile} services={services} />
      {projects.length > 0 && <Projects profile={profile} projects={projects} />}
      {experience.length > 0 && <Experience profile={profile} experience={experience} />}
      <About profile={profile} />
      <Contact profile={profile} services={services} />
    </main>
  );
}
