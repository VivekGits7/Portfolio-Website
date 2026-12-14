import { useRef } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { ScrollTrigger } from '@/lib/gsap';
import { useSiteMotion } from '@/hooks/useSiteMotion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollBar } from '@/components/layout/ScrollBar';
import { Home } from '@/components/home/Home';
import { ProjectPage } from '@/components/project/ProjectPage';
import { projects } from '@/data/site';

// shortcut: picks the page once per load and every link is a full page load; move to a router if pages start sharing state
const slug = window.location.pathname.match(/^\/work\/([\w-]+)\/?$/)?.[1];
const project = projects.find((p) => p.slug === slug);

// Keep ScrollTrigger in step with Lenis
function LenisSync() {
  useLenis(ScrollTrigger.update);
  return null;
}

function Page() {
  const root = useRef<HTMLDivElement>(null);
  useSiteMotion(root);
  return (
    <div ref={root}>
      <a href={project ? '#main' : '#built'} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        {project ? 'Skip to content' : 'Skip to work'}
      </a>
      {project && <Header />}
      <main id="main">{project ? <ProjectPage p={project} /> : <Home />}</main>
      {project && <Footer />}
    </div>
  );
}

export default function App() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: true, smoothWheel: !reduce }}>
      <LenisSync />
      <ScrollBar />
      <Page />
    </ReactLenis>
  );
}
