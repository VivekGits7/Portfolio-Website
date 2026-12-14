// Home page story content. Items marked "assumed" are placeholders: swap them for the real thing.
import base from '@/assets/mascot/base.webp';
import programmer from '@/assets/mascot/programmer.webp';
import designer from '@/assets/mascot/designer.webp';
import solver from '@/assets/mascot/solver.webp';
import learner from '@/assets/mascot/learner.webp';
import traveler from '@/assets/mascot/traveler.webp';
import photographer from '@/assets/mascot/photographer.webp';
import jack from '@/assets/mascot/jack.webp';
import trekPhoto from '@/assets/photos/portrait_trekking_meadow_backpack.webp';
import lakePhoto from '@/assets/photos/landscape_chandrataal_lake_sun_flare.webp';
import peaksPhoto from '@/assets/photos/landscape_snowy_peaks_clouds.webp';

export type Tone = 'paper' | 'red';

export type Slide = {
  // Placement from the reference: each line splits around the mascot at "|", both halves equal width
  word: string[];
  label: string;
  kicker: string;
  tags: string[];
  tone: Tone;
  mascot: string;
  alt: string;
};

export const slides: Slide[] = [
  { word: ['PO|RT', 'FO|LIO'], label: 'Portfolio', kicker: 'crafted by hand', tags: ['AI Engineer', 'Tech Lead', 'Trekker', 'Photographer'], tone: 'paper', mascot: base, alt: 'Vivek sitting on a crate, chin on hand, thinking' },
  { word: ['PRO|GR', 'AM|MER'], label: 'Programmer', kicker: 'ships to production', tags: ['Python', 'FastAPI', 'LLM Agents', 'TypeScript'], tone: 'red', mascot: programmer, alt: 'Vivek typing on a laptop' },
  { word: ['DE|SI', 'GN|ER'], label: 'Designer', kicker: 'thinking in systems.', tags: ['System Design', 'Architecture', 'Clean APIs', 'Sketches'], tone: 'paper', mascot: designer, alt: 'Vivek scratching his head over a sketchpad' },
  { word: ['PROB|LEM', 'SOL|VER'], label: 'Problem Solver', kicker: 'every twist clicks', tags: ['Debugging', 'Edge Cases', 'Scale', 'Clean Systems'], tone: 'red', mascot: solver, alt: "Vivek solving a Rubik's cube" },
  { word: ['FA|ST', 'LEAR|NER'], label: 'Fast Learner', kicker: 'always mid-chapter.', tags: ['Agentic AI', 'Machine Learning', 'New Stacks', 'Always Reading'], tone: 'paper', mascot: learner, alt: 'Vivek reading a book' },
  { word: ['TR|AV', 'EL|ER'], label: 'Traveler', kicker: 'chasing trails', tags: ['Mountains', 'Trails', 'Sunrises', 'Stories'], tone: 'red', mascot: traveler, alt: 'Vivek with a trekking backpack and pole, shading his eyes' },
  { word: ['PHO|TO', 'GRA|PHER'], label: 'Photographer', kicker: 'seeing in frames', tags: ['Light', 'Composition', 'Landscapes', 'Moments'], tone: 'paper', mascot: photographer, alt: 'Vivek shooting with a camera' },
  { word: ['JA|CK', 'OF|ALL', 'TRA|DES'], label: 'Jack of All Trades', kicker: 'every hat, one craft', tags: ['Backend', 'AI', 'Frontend', 'Leadership'], tone: 'red', mascot: jack, alt: 'Vivek holding up the Jack of Hearts' },
];

export type Milestone = { year: string; label: string; title: string; body: string; note: string };

export const milestones: Milestone[] = [
  { year: '2010', label: 'The first spark', title: 'Taking Things Apart', body: 'Remotes, toy cars, old radios. If it had screws, I opened it to see how it worked.', note: 'where curiosity first clicked' }, // assumed
  { year: '2019', label: 'School milestone', title: 'Class X, Jabalpur', body: 'Finished Class X at Sanatan Dharma Public HSS and picked science for what came next.', note: 'maths, physics, repeat' },
  { year: '2021', label: 'Choosing the path', title: 'B.Tech, Electronics & Communication', body: 'Started engineering at Baderia Global Institute, Jabalpur, right after Class XII science.', note: 'circuits first, code next' },
  { year: '2022', label: 'First lines of code', title: 'C, C++ and DSA', body: 'Learned to think in code with C and C++, then data structures and algorithms.', note: 'logic over syntax' }, // assumed
  { year: '2023', label: 'Going deeper', title: 'Python & Java', body: 'Python for anything quick, Java for structure. Small backends started to appear.', note: 'from scripts to systems' }, // assumed
  { year: '2024', label: 'Building for real', title: 'Full-Stack Projects', body: 'React, FastAPI and databases. Projects started to look like products.', note: 'no longer just homework' }, // assumed
  { year: 'Jan 2025', label: 'Into the Himalaya', title: 'Kedarnath Trek', body: 'Climbed the trail to Kedarnath, 3,583 m up in the Garhwal Himalaya.', note: 'one step, then the next' }, // assumed copy
  { year: 'Mar 2025', label: 'Across the border', title: 'Nepal', body: 'Travelled through Nepal: mountain roads, old temples and momos everywhere.', note: 'new country, same mountains' }, // assumed copy
  { year: '2025', label: 'Graduation', title: 'Engineer, Officially', body: 'Finished my B.Tech in Electronics & Communication in June 2025.', note: 'degree done, learning not' },
  { year: 'Aug 2025', label: 'First job', title: 'Java Developer Trainee', body: 'Built Stripe payment microservices on AWS with Spring Boot at HulkHire, Hyderabad.', note: 'money moves through my code' },
  { year: 'Sep 2025', label: 'AI in production', title: 'Backend Engineer, Kuberya AI', body: 'FastAPI backends with LLMs on top for clients in India, Germany, Egypt and the UAE.', note: 'where AI met real users' },
  { year: '2025–26', label: 'Shipping products', title: 'Kalaax & Parakh AI', body: '98% search accuracy across millions of parts. 200 handwritten sheets graded in 30 minutes.', note: 'numbers that mattered' },
  { year: 'Mar 2026', label: 'Leading the team', title: 'Promoted to Tech Lead', body: 'Six months in, I started leading AI products and mentoring engineers and interns.', note: 'from building to leading' },
  { year: '2026', label: 'Open source', title: 'Glider', body: 'An offline dictation app in Rust and Tauri. 95% word accuracy, 20+ local models.', note: 'built for me, shared with all' },
  { year: 'Sep 2026', label: 'Above the clouds', title: 'Hampta Pass, 14,100 ft', body: '26 km over 4 days, from the Kullu valley across the pass to Chandratal.', note: 'summits over screens' },
  { year: 'Present', label: 'Still under construction', title: 'A Multidisciplinary Mind', body: 'AI engineer, tech lead, trekker and photographer. Never done learning.', note: 'not a finished story' },
];

export type Book = { title: string; author: string; category: string };

// assumed: a starter shelf, replace with the books you have actually read
export const books: Book[] = [
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', category: 'Systems' },
  { title: 'Clean Code', author: 'Robert C. Martin', category: 'Craft' },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', category: 'Craft' },
  { title: 'AI Engineering', author: 'Chip Huyen', category: 'AI' },
  { title: 'Build a Large Language Model', author: 'Sebastian Raschka', category: 'AI' },
  { title: 'Hands-On Machine Learning', author: 'Aurélien Géron', category: 'AI' },
  { title: 'System Design Interview', author: 'Alex Xu', category: 'Systems' },
  { title: 'Grokking Algorithms', author: 'Aditya Bhargava', category: 'Foundations' },
  { title: 'Clean Architecture', author: 'Robert C. Martin', category: 'Craft' },
  { title: 'Wings of Fire', author: 'A. P. J. Abdul Kalam', category: 'Inspiration' },
  { title: 'Atomic Habits', author: 'James Clear', category: 'Habits' },
  { title: 'Deep Work', author: 'Cal Newport', category: 'Focus' },
  { title: 'Zero to One', author: 'Peter Thiel', category: 'Startups' },
  { title: 'The Lean Startup', author: 'Eric Ries', category: 'Startups' },
  { title: 'Steve Jobs', author: 'Walter Isaacson', category: 'Biography' },
  { title: 'Shoe Dog', author: 'Phil Knight', category: 'Biography' },
  { title: 'The Psychology of Money', author: 'Morgan Housel', category: 'Money' },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', category: 'Mind' },
  { title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History' },
  { title: 'Ikigai', author: 'Héctor García', category: 'Life' },
  { title: 'Into Thin Air', author: 'Jon Krakauer', category: 'Mountains' },
  { title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction' },
  { title: 'Show Your Work!', author: 'Austin Kleon', category: 'Creativity' },
  { title: 'Understanding Exposure', author: 'Bryan Peterson', category: 'Photography' },
];

export type Track = { title: string; artist: string; album: string; seconds: number; hue: number; src?: string; cover?: string };

// assumed: placeholder playlist, shown until real songs are added to src/assets/music (see src/data/music.ts).
export const tracks: Track[] = [
  { title: 'Safarnama', artist: 'Lucky Ali', album: 'Tamasha', seconds: 250, hue: 18 },
  { title: 'Phir Se Ud Chala', artist: 'Mohit Chauhan', album: 'Rockstar', seconds: 271, hue: 200 },
  { title: 'Ilahi', artist: 'Arijit Singh', album: 'Yeh Jawaani Hai Deewani', seconds: 229, hue: 42 },
  { title: 'Kun Faya Kun', artist: 'A. R. Rahman', album: 'Rockstar', seconds: 473, hue: 280 },
  { title: 'Kho Gaye Hum Kahan', artist: 'Prateek Kuhad', album: 'Baar Baar Dekho', seconds: 230, hue: 330 },
  { title: 'Matargashti', artist: 'Mohit Chauhan', album: 'Tamasha', seconds: 262, hue: 120 },
  { title: 'Udd Gaye', artist: 'Ritviz', album: 'Single', seconds: 185, hue: 170 },
  { title: 'cold/mess', artist: 'Prateek Kuhad', album: 'cold/mess', seconds: 254, hue: 220 },
  { title: 'Patakha Guddi', artist: 'A. R. Rahman', album: 'Highway', seconds: 296, hue: 0 },
  { title: 'Zinda', artist: 'Siddharth Mahadevan', album: 'Bhaag Milkha Bhaag', seconds: 213, hue: 60 },
];

export type Chapter = { title: string; story: string; meta: string; caption: string; captionText: string; photo?: string; hint: string };

// Chapters 1 to 7 are assumed and wait for photos: drop one in src/assets/photos and set `photo`.
export const chapters: Chapter[] = [
  { title: 'Little Me', story: 'Before code there were broken toys and a lot of questions. Every remote in the house got opened at least once.', meta: 'Jabalpur · childhood', caption: 'The Curious Kid', captionText: 'Somewhere between cartoons and screwdrivers.', hint: 'a childhood photo' },
  { title: 'School Days', story: 'Sanatan Dharma Public HSS. Class X in 2019, Class XII science in 2021, and a habit of finishing what I start.', meta: 'School · 2009–2021', caption: 'Back Benches', captionText: 'Maths, physics and cricket at lunch.', hint: 'a school photo' },
  { title: 'The First Circuit', story: 'Wires, batteries and a lot of burnt fingers. That curiosity is why I picked electronics for engineering.', meta: 'Home lab · electronics', caption: 'It Actually Lit Up', captionText: 'The first LED that blinked on purpose.', hint: 'you with a circuit or project' },
  { title: 'Engineering Years', story: 'Four years of Electronics & Communication at Baderia Global Institute, and the friends who made the nights shorter.', meta: 'B.Tech · 2021–2025', caption: 'The Gang', captionText: 'Assignments due at 9, started at 3.', hint: 'a college photo with friends' },
  { title: 'First Lines of Code', story: 'C and C++ first, then Python. I fell for the feeling of a program finally doing what I meant.', meta: 'Late nights · learning', caption: 'Hello, World', captionText: 'The setup where it all started.', hint: 'your first laptop or desk setup' },
  { title: 'Hyderabad Summer', story: 'My first job: a Java trainee building Stripe payment microservices on AWS, in a brand new city.', meta: 'HulkHire · Aug 2025', caption: 'New City, New Code', captionText: 'Biryani, Spring Boot and long commutes.', hint: 'a Hyderabad photo' },
  { title: 'Day One at Kuberya', story: 'Joined as a backend engineer, shipped AI to real users, and six months later started leading the team.', meta: 'Kuberya AI · 2025–now', caption: 'The Team', captionText: 'Where AI meets production.', hint: 'a team or office photo' },
  { title: 'Hampta Pass', story: '26 km in 4 days, up to 14,100 ft. No network, no laptop, only the next step and the one after it.', meta: 'Himachal · Sep 2026', caption: 'Into the Meadow', captionText: 'Walking through the tall grass before the climb.', photo: trekPhoto, hint: '' },
  { title: 'Chandrataal', story: 'The moon lake at the end of the trail. Cold water, a burning sun and the quietest place I have been.', meta: 'Spiti · Sep 2026', caption: 'The Moon Lake', captionText: 'Sunlight dancing on the water at 14,000 ft.', photo: lakePhoto, hint: '' },
  { title: 'Through My Lens', story: 'Somewhere on the trail I started carrying a camera everywhere. Still a work in progress, like everything else.', meta: 'Photography · ongoing', caption: 'Peaks in the Clouds', captionText: 'Shot on the way back down.', photo: peaksPhoto, hint: '' },
];
