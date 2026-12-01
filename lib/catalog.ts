// lib/catalog.ts
//
// THE CATALOG: where every tile and every note lives in the app.
// Shape = what the backend will return from GET /catalog later, so swapping this file for a
// server call changes nothing in the screens.
//
//   Home tile (Category)  ->  Medicine page (3 programmes)  ->  Medicine and Surgery (MBChB) (Years 4-6)  ->  Year page (Topics)  ->  Note
//
// A Topic's `id` is the link to its note. Server side the note is stored under the same id,
// and the app saves the downloaded copy on the device under the same id.

export type Category = {
  id: string; title: string; subtitle: string;
  icon: string; mci?: boolean;           // mci = MaterialCommunityIcons (Ionicons has no pill)
  bg: string; fg: string; sub: string;   // tile background, icon colour, subtitle colour
};

export const CATEGORIES: Category[] = [
  { id: 'pre-med', title: 'Pre-Med', subtitle: 'Build your foundations', icon: 'school-outline', bg: '#1B3B52', fg: '#7CC4F5', sub: '#BEE3F8' },
  { id: 'posology', title: 'Posology', subtitle: 'Essential drug knowledge', icon: 'pill', mci: true, bg: '#4A3A1D', fg: '#F2C070', sub: '#F1DDB5' },
  { id: 'medicine', title: 'Medicine', subtitle: 'Human biology, medicine and dentistry', icon: 'book-outline', bg: '#26382F', fg: '#9FE3B4', sub: '#CBE9D3' },
  { id: 'beyond-medicine', title: 'Beyond Medicine', subtitle: 'Life and opportunities after school', icon: 'compass-outline', bg: '#3F2B4A', fg: '#D9A8F0', sub: '#E6CCF3' },
  { id: 'skill-up', title: 'Skill Up', subtitle: 'Learn skills beyond the classroom', icon: 'laptop-outline', bg: '#25403F', fg: '#8FDDE0', sub: '#BFE8EA' },
  { id: 'licensing', title: 'Licensing', subtitle: 'Licensing examination preparation', icon: 'clipboard-outline', bg: '#4A2F37', fg: '#F5A9BE', sub: '#F3CBD6' },
  { id: 'usmle', title: 'USMLE', subtitle: 'Explore US medical licensure', icon: 'globe-outline', bg: '#2E3A55', fg: '#9DB4F5', sub: '#C9D5F8' },
  { id: 'financial-literacy', title: 'Financial Literacy', subtitle: 'Build financial independence', icon: 'wallet-outline', bg: '#4A4222', fg: '#F2D675', sub: '#F1E4AE' },
  { id: 'calculations-in-medicine', title: 'Calculations in Medicine', subtitle: 'Doses, rates and clinical maths', icon: 'calculator-outline', bg: '#2F3F2A', fg: '#B5E08A', sub: '#D6EDBD' },
  { id: 'medical-terminology', title: 'Medical Terminology', subtitle: 'Master the language of medicine', icon: 'chatbubbles-outline', bg: '#4A2E22', fg: '#F5B18F', sub: '#F4D3C1' },
];

// The three programmes shown on the Medicine page, each with its own set of years.
export type Program = { id: string; title: string; fullTitle: string; subtitle: string; icon: string; years: number[] };
export const PROGRAMS: Program[] = [
  { id: 'human-biology', title: 'Human Biology', fullTitle: 'Human Biology', subtitle: 'Years 1–3', icon: 'body-outline', years: [1, 2, 3] },
  { id: 'medicine-surgery', title: 'Medicine and Surgery', fullTitle: 'Medicine and Surgery (MBChB)', subtitle: 'MBChB · Years 4–6', icon: 'medkit-outline', years: [4, 5, 6] },
  { id: 'dentistry', title: 'Dentistry (BDS)', fullTitle: 'Dentistry (BDS)', subtitle: 'Years 4–6', icon: 'happy-outline', years: [4, 5, 6] },
];
export const getProgram = (id?: string) => PROGRAMS.find((p) => p.id === id);

export const getCategory = (id?: string) => CATEGORIES.find((c) => c.id === id);

export type Topic = { id: string; title: string };

// Topics per programme, per year. Only MBChB Year 4 is filled in so far.
export const TOPICS: Record<string, Record<number, Topic[]>> = {
  'medicine-surgery': {
    4: [
      { id: 'coronary-artery-disease', title: 'Coronary Artery Disease' },
      { id: 'hypertension', title: 'Hypertension' },
      { id: 'heart-failure', title: 'Heart Failure' },
      { id: 'acute-kidney-disease', title: 'Acute Kidney Disease' },
      { id: 'arrhythmias', title: 'Arrhythmias' },
      { id: 'chronic-kidney-disease', title: 'Chronic Kidney Disease' },
      { id: 'glomerular-disorders', title: 'Glomerular Disorders' },
      { id: 'nephrotic-syndrome', title: 'Nephrotic Syndrome' },
      { id: 'nephritic-syndrome', title: 'Nephritic Syndrome' },
    ],
  },
};
export const topicsFor = (programId?: string, year?: number): Topic[] =>
  (programId && year ? TOPICS[programId]?.[year] : undefined) ?? [];
export const findTopic = (id?: string): Topic | undefined =>
  Object.values(TOPICS).flatMap((y) => Object.values(y).flat()).find((t) => t.id === id);
