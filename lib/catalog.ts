// lib/catalog.ts
//
// THE CATALOG: where every tile and every note lives in the app.
// Shape = what the backend will return from GET /catalog later, so swapping this file for a
// server call changes nothing in the screens.
//
//   Home tile (Category)  ->  subfolders (as deep as needed)  ->  Note
//
// A note's `id` is the link to its content. Server side the note is stored under the same id,
// and the app saves the downloaded copy on the device under the same id.

export type Category = {
  id: string; title: string; subtitle: string;
  icon: string; mci?: boolean;           // mci = MaterialCommunityIcons (Ionicons has no pill)
  color: string;                         // starting colour; the user can change it from Home > Colour
};

export const CATEGORIES: Category[] = [
  { id: 'pre-med', title: 'Pre-Med', subtitle: 'Build your foundations', icon: 'school-outline', color: '#1D4ED8' },
  { id: 'posology', title: 'Posology', subtitle: 'Essential drug knowledge', icon: 'pill', mci: true, color: '#B45309' },
  { id: 'medicine', title: 'Medicine', subtitle: 'Human biology, medicine, dentistry and GEMP', icon: 'book-outline', color: '#047857' },
  { id: 'beyond-medicine', title: 'Beyond Medicine', subtitle: 'Life and opportunities after school', icon: 'compass-outline', color: '#7E22CE' },
  { id: 'skill-up', title: 'Skill Up', subtitle: 'Learn skills beyond the classroom', icon: 'laptop-outline', color: '#0E7490' },
  { id: 'cre', title: 'CRE', subtitle: 'Licensing examination preparation', icon: 'clipboard-outline', color: '#BE123C' },
  { id: 'usmle', title: 'USMLE', subtitle: 'US medical licensure', icon: 'globe-outline', color: '#2563EB' },
  { id: 'financial-literacy', title: 'Financial Literacy', subtitle: 'Build financial independence', icon: 'wallet-outline', color: '#A16207' },
  { id: 'medical-terminology', title: 'Medical Terminology', subtitle: '', icon: 'language-outline', color: '#3730A3' },
  { id: 'calculations-in-medicine', title: 'Calculations in Medicine', subtitle: '', icon: 'calculator-outline', color: '#C2410C' },
  { id: 'randoms', title: 'Randoms', subtitle: '', icon: 'shuffle-outline', color: '#4D7C0F' },
  { id: 'general-knowledge', title: 'General Knowledge', subtitle: '', icon: 'globe-outline', color: '#0F766E' },
  { id: 'guideline-summaries', title: 'Guideline Summaries', subtitle: '', icon: 'reader-outline', color: '#9D174D' },
  { id: 'study-materials', title: 'Study Materials', subtitle: '', icon: 'library-outline', color: '#1E40AF' },
];

// ---------------------------------------------------------------------------------------------
// Sections: every page under a Home tile. A page shows its subfolders first (tiles), then its
// notes (rows). Both can be mixed freely.
//
// ID RULE (the backend and Notify's publish screen use the same one):
//   id = parent section id + "-" + slug(title)
// Renaming a title therefore changes its id.
// ---------------------------------------------------------------------------------------------
export type SectionItem = { kind: 'section'; id: string; title: string; icon: string; mci?: boolean };
export type NoteItem = { kind: 'note'; id: string; title: string };
export type Item = SectionItem | NoteItem;
export type Section = {
  id: string; title: string; subtitle?: string;
  parent: string | null;               // section id this page was opened from (null = Home)
  items: Item[];
};

export const SECTIONS: Record<string, Section> = {};
const add = (s: Section) => { SECTIONS[s.id] = s; return s; };
const slug = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const noteItems = (sectionId: string, titles: string[]): NoteItem[] =>
  titles.map((t) => ({ kind: 'note', id: `${sectionId}-${slug(t)}`, title: t }));

// [title, icon, mci?]
type Folder = [string, string, boolean?];
// Creates one page per folder under `parentId` and returns the tiles that open them.
const folders = (parentId: string, list: Folder[]): SectionItem[] =>
  list.map(([title, icon, mci]) => {
    const id = `${parentId}-${slug(title)}`;
    add({ id, title, parent: parentId, items: [] });
    return { kind: 'section', id, title, icon, mci };
  });

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// ---- Home tiles that hold notes (and sometimes subfolders) ----
const NOTES: Record<string, string[]> = {
  'guideline-summaries': [],
  'study-materials': ['Anatomy Video Index', 'Essential Medicines List', 'FDA', 'Ghana Diabetes Guideline', 'Ghana STG', 'Malaria Ghana', 'Malaria WHO', 'Pathophysiology Video Index', 'Physiology Video Index', 'Random Medical Videos'],
  'medical-terminology': [
    'Medical Terminology', 'Body terminology', 'Cardiovascular', 'Respiratory', 'Digestive', 'Urinary', 'Reproductive',
    'Eyes and Ears', 'A B C', 'D E F', 'G H I', 'Y Z', ...LETTERS,
  ],
  posology: ['Posology handbook', 'Classification of drugs', 'Important drug classes', ...LETTERS],
  'pre-med': ['You want to be a doctor?', 'Medical schools (All)', 'Entrance exams', 'Interview'],
  cre: ['Introduction', 'Clinical practice', 'Interview Materials', 'Administrative info', 'Specific resources'],
  'financial-literacy': [
    'Money basics', 'Savings', 'Banking', 'Investing', 'Investing in Ghana', 'Debt', 'Insurance', 'Tax and payslip', 'Finance', 'Student income',
  ],
  'calculations-in-medicine': [
    'Basic principles', 'Maths tricks recap', 'Units and measurement', 'Dosage calculations', 'Concentration', 'Density',
    'Dilution and Alligation', 'Weight descriptors', 'Intravenous fluids', 'Electrolyte replacement', 'Acid-Base calculations',
    'Infusion rate', 'Critical care', 'Total Parenteral Nutrition', 'Fundamental Pharmacokinetics', 'Drug Elimination',
    'Loading and Maintenance dose', 'TDM', 'Pain', 'Anticoagulation', 'Antiplatelets and Thrombolytics', 'Blood pressure',
    'Cardiovascular C. Scores', 'Oxygen therapy', 'Respiratory C. Scores', 'Renal Function', 'Diabetes', 'Thyroid and adrenal',
    'Endocrine C. Scores', 'Antibiotics', 'Infections', 'Oncology', 'Pediatrics', 'Neonatal', 'Obstetrics', 'Neurology',
    'Compounding', 'Nutrition and metabolism', 'Toxicology',
  ],
};
const HOME_FOLDERS: Record<string, Folder[]> = {
  'guideline-summaries': [
    ['Cardiovascular', 'heart-outline'],
    ['Dermatology', 'hand-left-outline'],
    ['Endocrine', 'water-outline'],
    ['ENT', 'ear-outline'],
    ['Gynecology', 'female-outline'],
    ['Hematology', 'blood-bag', true],
    ['Hepatic', 'fitness-outline'],
    ['Immune', 'shield-checkmark-outline'],
    ['Musculoskeletal', 'body-outline'],
    ['Neurology', 'brain', true],
    ['Obstetrics', 'woman-outline'],
    ['Oncology', 'ribbon-outline'],
    ['Respiratory', 'lungs', true],
    ['Surgery', 'cut-outline'],
  ],
  'pre-med': [
    ['Biology recap', 'leaf-outline'], ['Chemistry recap', 'flask-outline'], ['Physics recap', 'magnet-outline'],
    ['College Mathematics', 'calculator-outline'], ['Maths tricks', 'bulb-outline'], ['Vocabulary', 'text-outline'],
    ['English Grammar recap', 'create-outline'], ['Chess', 'chess-knight', true], ['How to learn', 'school-outline'],
  ],
  cre: [['Law and Ethics', 'scale-balance', true], ['Miscellaneous', 'apps-outline']],
};
for (const [id, titles] of Object.entries(NOTES)) {
  add({
    id, title: CATEGORIES.find((c) => c.id === id)!.title, parent: null,
    items: [...folders(id, HOME_FOLDERS[id] ?? []), ...noteItems(id, titles)],
  });
}

// Notes inside the Guideline Summaries folders.
SECTIONS['guideline-summaries-cardiovascular'].items = noteItems('guideline-summaries-cardiovascular', [
  'Atrial Fibrillation ACC/AHA',
  'Atrial Fibrillation ESC',
  'Cardiovascular Disease Prevention ACC/AHA',
  'Chronic Coronary Disease ACC/AHA',
  'Dyslipidemia ACC/AHA',
  'Dyslipidemia ESC/EAS',
  'Heart Failure ACC/AHA',
  'Heart Failure ESC',
  'Heart Failure NICE',
  'Heart Failure NYHA',
  'Hypertension',
  'Hypertension ACC/AHA',
  'Hypertension BNF',
  'Hypertension ESC',
  'Hypertension JNC',
  'Hypertension NICE',
  'Hypertension WHO',
  'Pulmonary Embolism AHA/ACC',
  'Stroke ACC/AHA',
]);
SECTIONS['guideline-summaries-dermatology'].items = noteItems('guideline-summaries-dermatology', [
  'Acne AAD',
  'Atopic Dermatitis AAD',
  'Psoriasis AAD/NPF',
  'Skin Neglected Tropical Diseases WHO',
]);
SECTIONS['guideline-summaries-endocrine'].items = noteItems('guideline-summaries-endocrine', [
  'Diabetes ADA',
  'Hypothyroidism ATA',
  'Obesity WHO',
  'Osteoporosis Endocrine Society',
  'Thyroid Disease NICE',
  'Type 2 Diabetes NICE',
]);
SECTIONS['guideline-summaries-ent'].items = noteItems('guideline-summaries-ent', [
  'Acute Otitis Externa AAO-HNS',
  'Acute Otitis Media AAP',
  'Adult Sinusitis AAO-HNS',
  'Allergic Rhinitis ARIA',
  'Sore Throat NICE',
  'Tonsillectomy AAO-HNS',
]);
SECTIONS['guideline-summaries-gynecology'].items = noteItems('guideline-summaries-gynecology', [
  'Cervical Cancer Screening WHO',
  'Contraception WHO',
  'Endometriosis ESHRE',
  'Menopause NICE',
  'PCOS International Guideline',
  'Sexually Transmitted Infections WHO',
]);
SECTIONS['guideline-summaries-hematology'].items = noteItems('guideline-summaries-hematology', [
  'Anemia WHO',
  'Iron Deficiency BSH',
  'Sickle Cell Disease ASH',
  'Venous Thromboembolism ASH',
  'Venous Thromboembolism NICE',
]);
SECTIONS['guideline-summaries-hepatic'].items = noteItems('guideline-summaries-hepatic', [
  'Alcohol-Related Liver Disease EASL',
  'Ascites AASLD',
  'Hepatitis B WHO',
  'Hepatitis C AASLD/IDSA',
  'MASLD AASLD',
]);
SECTIONS['guideline-summaries-immune'].items = noteItems('guideline-summaries-immune', [
  'Anaphylaxis WAO',
  'HIV WHO',
  'Immunization WHO',
  'Lupus EULAR',
]);
SECTIONS['guideline-summaries-musculoskeletal'].items = noteItems('guideline-summaries-musculoskeletal', [
  'Gout ACR',
  'Low Back Pain NICE',
  'Osteoarthritis NICE',
  'Osteoporosis NOGG',
  'Rheumatoid Arthritis ACR',
]);
SECTIONS['guideline-summaries-neurology'].items = noteItems('guideline-summaries-neurology', [
  'Epilepsy NICE',
  'Headache NICE',
  'Migraine AHS',
  'Parkinson Disease NICE',
  'Status Epilepticus AES',
  'Stroke NICE',
]);
SECTIONS['guideline-summaries-obstetrics'].items = noteItems('guideline-summaries-obstetrics', [
  'Antenatal Care WHO',
  'Gestational Diabetes ACOG',
  'Gestational Diabetes GDA',
  'Gestational Hypertension ACOG',
  'Placental Abruption ACOG',
  'Postpartum Hemorrhage ACOG',
  'Postpartum Hemorrhage WHO',
  'Preeclampsia NICE',
  'Preterm Birth WHO',
]);
SECTIONS['guideline-summaries-oncology'].items = noteItems('guideline-summaries-oncology', [
  'Antiemetics ASCO',
  'Breast Cancer NCCN',
  'Cancer Pain WHO',
  'Prostate Cancer NCCN',
  'Suspected Cancer NICE',
]);
SECTIONS['guideline-summaries-respiratory'].items = noteItems('guideline-summaries-respiratory', [
  'Asthma GINA',
  'Community-Acquired Pneumonia ATS/IDSA',
  'COPD GOLD',
  'Obstructive Sleep Apnea AASM',
  'Tuberculosis WHO',
]);
SECTIONS['guideline-summaries-surgery'].items = noteItems('guideline-summaries-surgery', [
  'Antimicrobial Prophylaxis ASHP',
  'Perioperative Care NICE',
  'Preoperative Fasting ASA',
  'Surgical Safety Checklist WHO',
  'Surgical Site Infection WHO',
]);

// ---- Skill Up: subfolders only ----
add({
  id: 'skill-up', title: 'Skill Up', parent: null,
  items: folders('skill-up', [
    ['Computer Literacy', 'desktop-outline'], ['Microsoft Word', 'document-text-outline'], ['Microsoft Excel', 'grid-outline'],
    ['PowerPoint', 'easel-outline'], ['Programming', 'code-slash-outline'], ['Python', 'logo-python'],
    ['JavaScript', 'logo-javascript'], ['Mobile App Dev', 'phone-portrait-outline'],
  ]),
});

// ---- Medicine: programme -> year -> notes ----
const PROGRAMS: [string, string, string, number[]][] = [
  ['human-biology', 'Human Biology', 'body-outline', [1, 2, 3]],
  ['medicine-surgery', 'Medicine and Surgery', 'medkit-outline', [4, 5, 6]],
  ['dentistry', 'Dentistry (BDS)', 'happy-outline', [4, 5, 6]],
  ['gemp', 'GEMP', 'school-outline', [1, 2, 3, 4]],
];
add({ id: 'medicine', title: 'Medicine', parent: null, items: folders('medicine', PROGRAMS.map(([, title, icon]): Folder => [title, icon])) });
for (const [key, title, , years] of PROGRAMS) {
  const pid = `medicine-${slug(title)}`;
  const route = `medicine-${key}`;
  if (pid !== route) {
    SECTIONS[route] = { ...SECTIONS[pid], id: route };
    delete SECTIONS[pid];
    SECTIONS.medicine.items = SECTIONS.medicine.items.map((i) => (i.id === pid ? { ...i, id: route } : i));
  }
  SECTIONS[route].items = folders(route, years.map((y): Folder => [`Year ${y}`, 'school-outline']));
}
SECTIONS['medicine-medicine-surgery-year-4'].items = [
  ['coronary-artery-disease', 'Coronary Artery Disease'],
  ['hypertension', 'Hypertension'],
  ['heart-failure', 'Heart Failure'],
  ['acute-kidney-disease', 'Acute Kidney Disease'],
  ['arrhythmias', 'Arrhythmias'],
  ['chronic-kidney-disease', 'Chronic Kidney Disease'],
  ['glomerular-disorders', 'Glomerular Disorders'],
  ['nephrotic-syndrome', 'Nephrotic Syndrome'],
  ['nephritic-syndrome', 'Nephritic Syndrome'],
].map(([id, title]) => ({ kind: 'note' as const, id, title }));

// Any Home tile without content yet (e.g. Beyond Medicine) still gets a page that says "Coming soon".
for (const c of CATEGORIES) {
  if (!SECTIONS[c.id]) add({ id: c.id, title: c.title, subtitle: c.subtitle || undefined, parent: null, items: [] });
}

export const getSection = (id?: string): Section | undefined => (id ? SECTIONS[id] : undefined);

// The Home tiles, as items (so Home sorts and searches like any other page).
export const HOME_ITEMS: SectionItem[] = CATEGORIES.map((c) => ({ kind: 'section', id: c.id, title: c.title, icon: c.icon, mci: c.mci }));

// The Home tile a section belongs to: subfolders take its colour.
export function rootIdOf(sectionId: string): string {
  let s = SECTIONS[sectionId];
  while (s?.parent) s = SECTIONS[s.parent];
  return s?.id ?? sectionId;
}

// Everything inside a page (at any depth), with the folder path of each. No argument = the whole app.
export type Found = { item: Item; path: string };
export function descendants(sectionId?: string): Found[] {
  const out: Found[] = [];
  const walk = (items: Item[], trail: string[]) => {
    for (const item of items) {
      out.push({ item, path: trail.join(' › ') });
      if (item.kind === 'section') walk(SECTIONS[item.id]?.items ?? [], [...trail, item.title]);
    }
  };
  if (sectionId) walk(SECTIONS[sectionId]?.items ?? [], [SECTIONS[sectionId]?.title ?? '']);
  else walk(HOME_ITEMS, []);
  return out;
}

// Any note, wherever it lives (used for titles in Bookmarks and Reading).
export type Topic = { id: string; title: string; section: string };
export const findTopic = (id?: string): Topic | undefined => {
  for (const s of Object.values(SECTIONS)) {
    const hit = s.items.find((i) => i.kind === 'note' && i.id === id);
    if (hit) return { id: hit.id, title: hit.title, section: s.title };
  }
  return undefined;
};
