import {
  Award,
  BookOpen,
  BusFront,
  Camera,
  GraduationCap,
  HeartPulse,
  Music,
  Palette,
  PartyPopper,
  School,
  Shapes,
  ShieldCheck,
  Sprout,
  Sun,
  ToyBrick,
  Trees,
  Users,
} from "lucide-react";

export const programs = [
  {
    id: "playgroup",
    name: "Playgroup",
    age: "2 – 3 Years",
    icon: ToyBrick,
    color: "from-rose-400 to-orange-300",
    soft: "bg-rose-50",
    intro:
      "A gentle first step away from home. Children settle in, make friends and discover the joy of learning through play.",
    focus: [
      "Settling in and feeling safe with teachers",
      "Rhymes, songs and story time",
      "Colours, shapes and sensory play",
      "Fine motor skills with clay, crayons and blocks",
      "Simple routines: greeting, sharing, washing hands",
    ],
  },
  {
    id: "pre-kg",
    name: "Pre-KG",
    age: "3 – 4 Years",
    icon: Shapes,
    color: "from-sky-400 to-emerald-300",
    soft: "bg-sky-50",
    intro:
      "Curiosity grows into confidence. Children begin early language and number work through games, songs and hands-on activities.",
    focus: [
      "Listening and speaking skills",
      "Pre-writing patterns and pencil grip",
      "Counting, sorting and matching",
      "Art, craft, music and movement",
      "Playing and working together in small groups",
    ],
  },
  {
    id: "lkg",
    name: "LKG",
    age: "4 – 5 Years",
    icon: BookOpen,
    color: "from-amber-400 to-yellow-300",
    soft: "bg-amber-50",
    intro:
      "Strong foundations for reading, writing and numbers, taught through activity-based learning that keeps children excited.",
    focus: [
      "Phonics, letter sounds and first words",
      "Writing letters and numbers",
      "Numbers, simple addition and patterns",
      "Environmental awareness: plants, animals, seasons",
      "Show-and-tell to build confidence",
    ],
  },
  {
    id: "ukg",
    name: "UKG",
    age: "5 – 6 Years",
    icon: GraduationCap,
    color: "from-brand-purple to-brand-purple-light",
    soft: "bg-brand-lilac",
    intro:
      "Getting ready for big school. Children read simple sentences, solve number problems and grow independent and responsible.",
    focus: [
      "Reading short sentences and stories",
      "Neat writing and simple sentence making",
      "Addition, subtraction, time and money basics",
      "General awareness and simple science activities",
      "School readiness: independence, focus and teamwork",
    ],
  },
];

export const features = [
  { icon: Award, title: "Recognized & Trusted", color: "text-amber-500 bg-amber-100" },
  { icon: Users, title: "Experienced & Caring Teachers", color: "text-brand-purple bg-brand-lilac" },
  { icon: ShieldCheck, title: "Safe & Secure Campus (CCTV)", color: "text-green-600 bg-green-100" },
  { icon: Sprout, title: "Play-based Learning", color: "text-lime-600 bg-lime-100" },
  { icon: BusFront, title: "Safe Transport", color: "text-yellow-600 bg-yellow-100" },
  { icon: HeartPulse, title: "Health & Hygiene", color: "text-rose-500 bg-rose-100" },
];

export const facilities = [
  {
    icon: School,
    title: "Bright, Colourful Classrooms",
    text: "Airy classrooms with child-sized furniture, learning charts and activity corners that make every day exciting.",
    color: "text-brand-purple bg-brand-lilac",
  },
  {
    icon: Trees,
    title: "Outdoor Play Area",
    text: "A safe play area with slides and climbing equipment where children run, climb and build strength and balance.",
    color: "text-green-600 bg-green-100",
  },
  {
    icon: ShieldCheck,
    title: "CCTV & Secure Campus",
    text: "CCTV coverage and controlled entry, so children are handed over only to known parents and guardians.",
    color: "text-emerald-600 bg-emerald-100",
  },
  {
    icon: BusFront,
    title: "Safe Transport",
    text: "School transport with an attendant on board, so children travel to and from school safely.",
    color: "text-yellow-600 bg-yellow-100",
  },
  {
    icon: HeartPulse,
    title: "Health & Hygiene",
    text: "Clean washrooms, regular sanitising and handwashing habits, with first aid ready at all times.",
    color: "text-rose-500 bg-rose-100",
  },
  {
    icon: Palette,
    title: "Art, Music & Activity Corners",
    text: "Space for drawing, craft, music, rhymes and dance, so every child can explore and express themselves.",
    color: "text-pink-500 bg-pink-100",
  },
  {
    icon: BookOpen,
    title: "Reading Corner",
    text: "Picture books and story time every day to build a love for reading from the very start.",
    color: "text-sky-600 bg-sky-100",
  },
  {
    icon: Sun,
    title: "Play-based Learning",
    text: "Learning through games, puzzles, blocks and hands-on activities instead of rote learning.",
    color: "text-orange-500 bg-orange-100",
  },
];

export const reasons = [
  "Child-centric, activity-based curriculum",
  "Qualified & caring faculty",
  "Low teacher–student ratio",
  "Safe, clean and child-friendly environment",
  "Regular parent communication & progress updates",
];

// Gallery items. The first four are the school photos from Suresh (public/images/school/,
// WebP in 1600 and 800 widths). The other photos are small crops from the design image, kept
// at their real size. "art" items are colourful activity cards.
// To add a photo: save name-1600.webp and name-800.webp in public/images/school/ and add a line.
export type GalleryItem =
  | { kind: "photo"; src: string; alt: string; tag: string; w: number; h: number }
  | { kind: "art"; title: string; text: string; tag: string; icon: typeof Camera; color: string };

export const galleryItems: GalleryItem[] = [
  { kind: "photo", src: "/images/school/classroom-teacher-1600.webp", alt: "A teacher working with children at the classroom table", tag: "Classroom", w: 1600, h: 900 },
  { kind: "photo", src: "/images/school/playground-seesaw-1600.webp", alt: "Children on the see-saw and slide in the school playground", tag: "Play time", w: 1600, h: 899 },
  { kind: "photo", src: "/images/school/school-entrance-1600.webp", alt: "Children walking hand in hand outside the school building", tag: "Our school", w: 1600, h: 900 },
  { kind: "photo", src: "/images/school/chess-1600.webp", alt: "Children playing chess in class", tag: "Activities", w: 1600, h: 1067 },
  { kind: "photo", src: "/images/gallery/class-group.jpg", alt: "Children smiling together at the classroom table", tag: "Classroom", w: 1038, h: 435 },
  { kind: "art", title: "Art & Craft", text: "Colours, clay and paper fun", tag: "Activities", icon: Palette, color: "from-pink-500 via-rose-400 to-orange-300" },
  { kind: "photo", src: "/images/gallery/smile-girl.jpg", alt: "A happy girl in her Blueberry uniform", tag: "Our kids", w: 275, h: 370 },
  { kind: "art", title: "Story Time", text: "Picture books and big imaginations", tag: "Activities", icon: BookOpen, color: "from-brand-purple via-violet-500 to-fuchsia-400" },
  { kind: "photo", src: "/images/gallery/playground.jpg", alt: "Children playing on the playground slide", tag: "Play time", w: 310, h: 216 },
  { kind: "art", title: "Music & Dance", text: "Rhymes, songs and happy feet", tag: "Activities", icon: Music, color: "from-amber-400 via-yellow-300 to-lime-300" },
  { kind: "photo", src: "/images/gallery/friends.jpg", alt: "Friends sitting together in class", tag: "Classroom", w: 440, h: 380 },
  { kind: "art", title: "Outdoor Play", text: "Running, jumping and fresh air", tag: "Play time", icon: Trees, color: "from-emerald-500 via-green-400 to-teal-300" },
  { kind: "photo", src: "/images/gallery/smile-boy.jpg", alt: "A smiling boy in his Blueberry uniform", tag: "Our kids", w: 321, h: 395 },
  { kind: "art", title: "Celebrations", text: "Festivals, birthdays and special days", tag: "Activities", icon: PartyPopper, color: "from-sky-500 via-cyan-400 to-emerald-300" },
];

export const galleryIcon = Camera;
