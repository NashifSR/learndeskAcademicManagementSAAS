
export const PROGRAMME_LEVELS = {
  general: [
    { label: "Class 1", value: "class_1", title: "Class 1", code: "C1" },
    { label: "Class 2", value: "class_2", title: "Class 2", code: "C2" },
    { label: "Class 3", value: "class_3", title: "Class 3", code: "C3" },
    { label: "Class 4", value: "class_4", title: "Class 4", code: "C4" },
    { label: "Class 5", value: "class_5", title: "Class 5", code: "C5" },
    { label: "Class 6", value: "class_6", title: "Class 6", code: "C6" },
    { label: "Class 7", value: "class_7", title: "Class 7", code: "C7" },
    { label: "Class 8", value: "class_8", title: "Class 8", code: "C8" },
    { label: "Class 9", value: "class_9", title: "Class 9", code: "C9" },
    { label: "Class 10", value: "class_10", title: "Class 10", code: "C10" },
    { label: "Class 11", value: "class_11", title: "Class 11", code: "C11" },
    { label: "Class 12", value: "class_12", title: "Class 12", code: "C12" },
  ],
};

export const PROGRAMME_LABELS = {
  general: "General Education",
};

export const PROGRAMME_ALIASES = {};

// Default subject catalogue
export const SUBJECTS = {
  bangla: { label: "Bangla", code: "BAN" },
  english: { label: "English", code: "ENG" },
  mathematics: { label: "Mathematics", code: "MAT" },
  science: { label: "Science", code: "SCI" },
  bangladesh_studies: {
    label: "Bangladesh and Global Studies",
    code: "BGS",
  },
  religion: { label: "Religion and Moral Education", code: "REL" },
  ict: { label: "Information and Communication Technology", code: "ICT" },
  physical_education: { label: "Physical Education", code: "PE" },
  arts: { label: "Arts and Crafts", code: "ART" },
  agriculture: { label: "Agriculture Studies", code: "AGR" },
  home_science: { label: "Home Science", code: "HSC" },
  physics: { label: "Physics", code: "PHY" },
  chemistry: { label: "Chemistry", code: "CHE" },
  biology: { label: "Biology", code: "BIO" },
  higher_mathematics: { label: "Higher Mathematics", code: "HM" },
  accounting: { label: "Accounting", code: "ACC" },
  business_entrepreneurship: {
    label: "Business Entrepreneurship",
    code: "BE",
  },
  finance_banking: { label: "Finance and Banking", code: "FB" },
  economics: { label: "Economics", code: "ECO" },
  history: { label: "History", code: "HIS" },
  geography: { label: "Geography", code: "GEO" },
  civics: { label: "Civics", code: "CIV" },
};

// Default subjects by class
// These are editable institutional defaults, not mandatory curriculum rules.
export const PROGRAMME_SUBJECTS = {
  general: {
    class_1: [
      "bangla", "english", "mathematics", "science",
      "religion", "physical_education", "arts",
    ],
    class_2: [
      "bangla", "english", "mathematics", "science",
      "religion", "physical_education", "arts",
    ],
    class_3: [
      "bangla", "english", "mathematics", "science",
      "bangladesh_studies", "religion", "physical_education", "arts",
    ],
    class_4: [
      "bangla", "english", "mathematics", "science",
      "bangladesh_studies", "religion", "physical_education", "arts",
    ],
    class_5: [
      "bangla", "english", "mathematics", "science",
      "bangladesh_studies", "religion", "physical_education", "arts",
    ],
    class_6: [
      "bangla", "english", "mathematics", "science",
      "bangladesh_studies", "religion", "ict",
      "physical_education", "arts",
    ],
    class_7: [
      "bangla", "english", "mathematics", "science",
      "bangladesh_studies", "religion", "ict",
      "physical_education", "arts",
    ],
    class_8: [
      "bangla", "english", "mathematics", "science",
      "bangladesh_studies", "religion", "ict",
      "physical_education", "arts",
    ],
    class_9: [
      "bangla", "english", "mathematics", "religion",
      "ict", "physics", "chemistry", "biology",
      "higher_mathematics",
    ],
    class_10: [
      "bangla", "english", "mathematics", "religion",
      "ict", "physics", "chemistry", "biology",
      "higher_mathematics",
    ],
    class_11: [
      "bangla", "english", "ict", "physics",
      "chemistry", "biology", "higher_mathematics",
    ],
    class_12: [
      "bangla", "english", "ict", "physics",
      "chemistry", "biology", "higher_mathematics",
    ],
  },
};

// Convert subject catalogue entries into structured records
export const getProgrammeSubjects = (programme, level) => {
  const normalized = normalizeProgramme(programme);

  if (!normalized || !level) return [];

  const subjectKeys =
    PROGRAMME_SUBJECTS[normalized.value]?.[level] || [];

  return subjectKeys
    .filter((key) => SUBJECTS[key])
    .map((key) => ({
      name: SUBJECTS[key].label,
      code: SUBJECTS[key].code,
      type: "compulsory",
    }));
};

export const normalizeProgramme = (programme) => {
  if (!programme) return null;

  const rawValue =
    typeof programme === "object"
      ? programme.value || programme.name || programme.label
      : programme;

  if (!rawValue) return null;

  const value = String(rawValue)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return {
    value,
    label:
      typeof programme === "object"
        ? programme.label || programme.name || PROGRAMME_LABELS[value] || value
        : PROGRAMME_LABELS[value] || String(rawValue),
  };
};
