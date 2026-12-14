import { tracks, type Track } from '@/data/story';

// Songs are the audio files in src/assets/music, named "Artist - Title.mp3".
// The cover is the image with the same name ("Artist - Title.jpg").
// Everything in that folder is published with the site and anyone can download it.
const files = import.meta.glob<string>('../assets/music/*.{mp3,m4a,aac,ogg,opus,wav,flac}', { eager: true, query: '?url', import: 'default' });
const covers = import.meta.glob<string>('../assets/music/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' });

const name = (path: string) => path.slice(path.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '');
const coverOf = new Map(Object.entries(covers).map(([path, url]) => [name(path), url]));

const found: Track[] = Object.entries(files).map(([path, src], i) => {
  const n = name(path);
  const cut = n.indexOf(' - ');
  return {
    artist: cut > 0 ? n.slice(0, cut) : '',
    title: cut > 0 ? n.slice(cut + 3) : n,
    album: '',
    seconds: 0,
    hue: (i * 37) % 360,
    src,
    cover: coverOf.get(n),
  };
});

// No songs yet: show the placeholder discs, which spin without sound
export const music: Track[] = found.length ? found : tracks;
