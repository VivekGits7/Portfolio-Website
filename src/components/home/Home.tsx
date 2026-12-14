import { useEffect } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import { BlobDefs } from '@/components/home/BlobWord';
import { Identity } from '@/components/home/Identity';
import { Journey } from '@/components/home/Journey';
import { Built } from '@/components/home/Built';
import { Shelf } from '@/components/home/Shelf';
import { Soundtrack } from '@/components/home/Soundtrack';
import { Chapters } from '@/components/home/Chapters';
import { Contact } from '@/components/home/Contact';
import '@/components/home/home.css';

// The story page, in the order of the reference: who I am, where I came from, what I built, what I love, how to reach me
export function Home() {
  useEffect(() => {
    // Late images and fonts shift pinned sections, so re-measure once everything is in
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  return (
    <div className="overflow-x-clip bg-brand">
      <BlobDefs />
      <Identity />
      <Journey />
      <Built />
      <Shelf />
      <Soundtrack />
      <Chapters />
      <Contact />
    </div>
  );
}
