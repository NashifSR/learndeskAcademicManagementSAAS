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