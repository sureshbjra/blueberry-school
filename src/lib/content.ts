import {
  Award,
  BookOpen,
  BusFront,
  Camera,
  GraduationCap,
  HeartPulse,
  Palette,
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

export const galleryPhotos = [
  { src: "/images/slider/slide-1.jpg", alt: "Children smiling at the classroom table", tag: "Classroom" },
  { src: "/images/slider/slide-2.jpg", alt: "Friends together in class", tag: "Friends" },
  { src: "/images/playground.jpg", alt: "Children playing on the playground slide", tag: "Play time" },
  { src: "/images/slider/slide-4.jpg", alt: "Children in Blueberry uniforms", tag: "Our kids" },
];

export const galleryIcon = Camera;
