import {
  BriefcaseBusiness,
  GraduationCap,
  Wrench,
  FolderKanban,
  Award,
  Languages,
  Info,
  HeartHandshake,
  BookOpen,
  Newspaper,
  Quote,
  Users,
  Layers,
} from "lucide-react";

export const EMPTY_ARRAY = Object.freeze([]);

// 🚨 ADD THIS: Used by CvForm to render the 1/10 stepper globally
export const DEFAULT_VARIANT_TOTAL = 10;

export const INPUT =
  "w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-100";

export const LABEL = "mb-1.5 block text-xs font-semibold text-zinc-700";

export const DEFAULT_CV_DATA = {
  fullName: "",
  professionalTitle: "",
  organization: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  linkedin: "",
  github: "",
  professionalSummary: "",
  
  // Data arrays
  experience: [],
  education: [],
  skills: [],
  projects: [],
  services: [],
  certifications: [],
  awards: [],
  languages: [],
  volunteer: [],
  publications: [],
  blogs: [],
  testimonials: [],
  references: [],
  additional: [],

  // Variant Steppers (1-based indexes)
  variants: {
    hero: 1,
    about: 1,
    contact: 1,
    experience: 1,
    education: 1,
    skills: 1,
    projects: 1,
    services: 1,
    certifications: 1,
    awards: 1,
    languages: 1,
    volunteer: 1,
    publications: 1,
    blogs: 1,
    testimonials: 1,
    references: 1,
    additional: 1,
    gallery: 1,
  },

  media: {
    heroPortrait: "",
    gallery: [],
  },
};

export const PERSONAL_INFO_FIELDS = [
  { name: "fullName", label: "Full name", required: true },
  {
    name: "professionalTitle",
    label: "Professional title",
    placeholder: "e.g. Frontend Developer",
    required: true,
  },
  {
    name: "organization",
    label: "Organization / Company",
    placeholder: "e.g. UCEP or freelance",
    className: "sm:col-span-2",
  },
  { name: "email", label: "Email address", type: "email" },
  { name: "phone", label: "Phone number" },
  { name: "location", label: "Location", placeholder: "City, Country" },
  { name: "website", label: "Personal website" },
  { name: "linkedin", label: "LinkedIn profile" },
  { name: "github", label: "GitHub profile" },
];

export const CV_SECTIONS = [
  {
    key: "experience",
    title: "Work Experience",
    description: "Add your current and previous positions, starting with the most recent.",
    icon: BriefcaseBusiness,
    addLabel: "Add experience",
    createItem: () => ({
      position: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      description: "",
      companyLogo: "",
    }),
    fields: [
      { name: "position", label: "Job title", required: true },
      { name: "company", label: "Company / Organization", required: true },
      { name: "location", label: "Location" },
      { name: "startDate", label: "Start date", type: "month" },
      { name: "endDate", label: "End date", type: "month" },
      { name: "companyLogo", label: "Company Logo", type: "image", className: "sm:col-span-2" },
      { name: "description", label: "Responsibilities and achievements", multiline: true, rows: 4, className: "sm:col-span-2" },
    ],
  },
  {
    key: "education",
    title: "Education",
    description: "List your academic qualifications and relevant training.",
    icon: GraduationCap,
    addLabel: "Add education",
    createItem: () => ({
      qualification: "",
      institution: "",
      fieldOfStudy: "",
      startDate: "",
      endDate: "",
      grade: "",
      institutionLogo: "",
    }),
    fields: [
      { name: "qualification", label: "Degree / Qualification" },
      { name: "institution", label: "Institution" },
      { name: "fieldOfStudy", label: "Field of study" },
      { name: "startDate", label: "Start date", type: "month" },
      { name: "endDate", label: "End date", type: "month" },
      { name: "grade", label: "Grade / Result" },
      { name: "institutionLogo", label: "Institution Logo", type: "image", className: "sm:col-span-2" },
    ],
  },
  {
    key: "skills",
    title: "Skills",
    description: "Add technical, professional, and interpersonal skills.",
    icon: Wrench,
    addLabel: "Add skill",
    createItem: () => ({ name: "", level: "", icon: "" }),
    fields: [
      { name: "name", label: "Skill" },
      { name: "level", label: "Proficiency", type: "select", options: [
        { value: "beginner", label: "Beginner" },
        { value: "intermediate", label: "Intermediate" },
        { value: "advanced", label: "Advanced" },
        { value: "expert", label: "Expert" },
      ]},
      { name: "icon", label: "Skill Icon", type: "image", className: "sm:col-span-2" },
    ],
  },
  {
    key: "projects",
    title: "Projects",
    description: "Showcase relevant personal, academic, or professional projects.",
    icon: FolderKanban,
    addLabel: "Add project",
    createItem: () => ({ title: "", link: "", technologies: "", description: "", cover: "" }),
    fields: [
      { name: "title", label: "Project title" },
      { name: "link", label: "Project URL" },
      { name: "technologies", label: "Technologies used" },
      { name: "cover", label: "Cover Image", type: "image", className: "sm:col-span-2" },
      { name: "description", label: "Project description", multiline: true, rows: 4, className: "sm:col-span-2" },
    ],
  },
  {
    key: "services",
    title: "Services",
    description: "What you offer — consultations, packages, freelance work.",
    icon: Layers,
    addLabel: "Add service",
    createItem: () => ({ title: "", description: "", features: "", price: "", link: "", cover: "" }),
    fields: [
      { name: "title", label: "Service title", required: true },
      { name: "price", label: "Price (optional)" },
      { name: "cover", label: "Cover Image / Icon", type: "image", className: "sm:col-span-2" },
      { name: "description", label: "Description", multiline: true, rows: 3, className: "sm:col-span-2" },
      { name: "features", label: "Features (one per line)", multiline: true, rows: 4, className: "sm:col-span-2" },
      { name: "link", label: "Learn more URL", className: "sm:col-span-2" },
    ],
  },
  {
    key: "certifications",
    title: "Certifications",
    description: "Include professional certificates, licenses, and completed courses.",
    icon: Award,
    addLabel: "Add certification",
    createItem: () => ({ name: "", issuer: "", issueDate: "", credentialUrl: "", logo: "" }),
    fields: [
      { name: "name", label: "Certification name" },
      { name: "issuer", label: "Issuing organization" },
      { name: "issueDate", label: "Issue date", type: "month" },
      { name: "credentialUrl", label: "Credential URL" },
      { name: "logo", label: "Issuer Logo", type: "image", className: "sm:col-span-2" },
    ],
  },
  {
    key: "awards",
    title: "Awards",
    description: "Awards, honors, and recognitions you've received.",
    icon: Award,
    addLabel: "Add award",
    createItem: () => ({ title: "", issuer: "", date: "", description: "", logo: "" }),
    fields: [
      { name: "title", label: "Award title", required: true },
      { name: "issuer", label: "Issuing organization" },
      { name: "date", label: "Date", type: "month" },
      { name: "logo", label: "Award Logo / Badge", type: "image", className: "sm:col-span-2" },
      { name: "description", label: "Description", multiline: true, rows: 3, className: "sm:col-span-2" },
    ],
  },
  {
    key: "languages",
    title: "Languages",
    description: "List languages you can use professionally or conversationally.",
    icon: Languages,
    addLabel: "Add language",
    createItem: () => ({ name: "", proficiency: "", icon: "" }),
    fields: [
      { name: "name", label: "Language" },
      { name: "proficiency", label: "Proficiency", type: "select", options: [
        { value: "basic", label: "Basic" },
        { value: "conversational", label: "Conversational" },
        { value: "professional", label: "Professional" },
        { value: "fluent", label: "Fluent" },
        { value: "native", label: "Native" },
      ]},
      { name: "icon", label: "Flag / Icon", type: "image", className: "sm:col-span-2" },
    ],
  },
  {
    key: "volunteer",
    title: "Volunteer Experience",
    description: "Community service and volunteer roles.",
    icon: HeartHandshake,
    addLabel: "Add volunteer role",
    createItem: () => ({ position: "", organization: "", location: "", startDate: "", endDate: "", description: "", logo: "" }),
    fields: [
      { name: "position", label: "Role", required: true },
      { name: "organization", label: "Organization", required: true },
      { name: "location", label: "Location" },
      { name: "startDate", label: "Start date", type: "month" },
      { name: "endDate", label: "End date", type: "month" },
      { name: "logo", label: "Organization Logo", type: "image", className: "sm:col-span-2" },
      { name: "description", label: "Responsibilities", multiline: true, rows: 4, className: "sm:col-span-2" },
    ],
  },
  {
    key: "publications",
    title: "Publications",
    description: "Papers, articles, and published research.",
    icon: BookOpen,
    addLabel: "Add publication",
    createItem: () => ({ title: "", authors: "", venue: "", date: "", link: "", doi: "", cover: "" }),
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "authors", label: "Authors" },
      { name: "venue", label: "Journal / Conference / Publisher" },
      { name: "date", label: "Date", type: "month" },
      { name: "link", label: "URL" },
      { name: "doi", label: "DOI" },
      { name: "cover", label: "Cover Image", type: "image", className: "sm:col-span-2" },
    ],
  },
  {
    key: "blogs",
    title: "Blog / Articles",
    description: "Published articles, blog posts, or writing samples.",
    icon: Newspaper,
    addLabel: "Add article",
    createItem: () => ({ title: "", link: "", date: "", excerpt: "", cover: "" }),
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "link", label: "URL" },
      { name: "date", label: "Published date", type: "month" },
      { name: "excerpt", label: "Excerpt / Summary", multiline: true, rows: 3, className: "sm:col-span-2" },
      { name: "cover", label: "Cover Image", type: "image", className: "sm:col-span-2" },
    ],
  },
  {
    key: "testimonials",
    title: "Testimonials",
    description: "Quotes from clients, colleagues, or mentors.",
    icon: Quote,
    addLabel: "Add testimonial",
    createItem: () => ({ quote: "", name: "", role: "", company: "", avatar: "" }),
    fields: [
      { name: "quote", label: "Quote", multiline: true, rows: 3, className: "sm:col-span-2", required: true },
      { name: "name", label: "Name" },
      { name: "role", label: "Role / Title" },
      { name: "company", label: "Company" },
      { name: "avatar", label: "Avatar Image", type: "image", className: "sm:col-span-2" },
    ],
  },
  {
    key: "references",
    title: "References",
    description: "People who can vouch for your work.",
    icon: Users,
    addLabel: "Add reference",
    createItem: () => ({ name: "", role: "", company: "", email: "", phone: "", linkedin: "", note: "", avatar: "" }),
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "role", label: "Role / Title" },
      { name: "company", label: "Company" },
      { name: "email", label: "Email" },
      { name: "phone", label: "Phone" },
      { name: "linkedin", label: "LinkedIn URL" },
      { name: "avatar", label: "Avatar Image", type: "image", className: "sm:col-span-2" },
      { name: "note", label: "Relationship (e.g. Former Manager)", className: "sm:col-span-2" },
    ],
  },
  {
    key: "additional",
    title: "Additional Information",
    description: "Anything that doesn't fit elsewhere: research, patents, memberships, etc.",
    icon: Info,
    addLabel: "Add item",
    createItem: () => ({ title: "", subtitle: "", date: "", link: "", description: "", cover: "" }),
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "subtitle", label: "Subtitle / Issuer / Organization" },
      { name: "date", label: "Date", type: "month" },
      { name: "link", label: "Link" },
      { name: "cover", label: "Image", type: "image", className: "sm:col-span-2" },
      { name: "description", label: "Description", multiline: true, rows: 3, className: "sm:col-span-2" },
    ],
  },
];

export const HANDLE_STYLES = [
  { id: "at_org", label: "name@org" },
  { id: "under_role", label: "name_role" },
  { id: "as_role", label: "nameasrole" },
  { id: "dash_role", label: "name-role" },
];

export const normalizeVisibilityValue = (value, fallback = "public") => {
  if (value === "public" || value === "private") return value;
  return fallback;
};

export const normalizeCVData = (values = {}) => ({
  ...DEFAULT_CV_DATA,
  ...values,
  variants: {
    ...DEFAULT_CV_DATA.variants,
    ...(values?.variants || {}),
  },
  media: {
    ...DEFAULT_CV_DATA.media,
    ...(values?.media || {}),
    gallery: Array.isArray(values?.media?.gallery) ? values.media.gallery : [],
  },
  experience: Array.isArray(values?.experience) ? values.experience : [],
  education: Array.isArray(values?.education) ? values.education : [],
  skills: Array.isArray(values?.skills) ? values.skills : [],
  projects: Array.isArray(values?.projects) ? values.projects : [],
  services: Array.isArray(values?.services) ? values.services : [],
  certifications: Array.isArray(values?.certifications) ? values.certifications : [],
  awards: Array.isArray(values?.awards) ? values.awards : [],
  languages: Array.isArray(values?.languages) ? values.languages : [],
  volunteer: Array.isArray(values?.volunteer) ? values.volunteer : [],
  publications: Array.isArray(values?.publications) ? values.publications : [],
  blogs: Array.isArray(values?.blogs) ? values.blogs : [],
  testimonials: Array.isArray(values?.testimonials) ? values.testimonials : [],
  references: Array.isArray(values?.references) ? values.references : [],
  additional: Array.isArray(values?.additional) ? values.additional : [],
});

export const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || image?.src || "";
};

export const cleanHandleInput = (raw = "") =>
  String(raw)
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_@-]/g, "");

export const finalizeHandle = (raw = "") =>
  cleanHandleInput(raw)
    .replace(/[@_-]{2,}/g, (match) => match[0])
    .replace(/^[@_-]+|[@_-]+$/g, "");

export const shortSeedTag = (seed = "") => {
  let hash = 2166136261;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36).padStart(4, "0").slice(0, 4);
};

export const resolveOrgToken = (formData, metadata) => {
  const fromField = formData?.organization?.trim();
  if (fromField) return fromField.split(/\s+/)[0];

  const fromExperience = formData?.experience?.[0]?.company?.trim();
  if (fromExperience) return fromExperience.split(/\s+/)[0];

  if (metadata?.business && metadata.business !== "professional") {
    return String(metadata.business).trim().split(/\s+/)[0];
  }

  return "";
};

export const resolveRoleToken = (formData) =>
  formData?.professionalTitle?.trim().split(/\s+/)[0] || "";

export const buildStyledHandle = ({
  styleId = "under_role",
  fullName = "",
  orgToken = "",
  roleToken = "",
  uniqueTag = "",
}) => {
  const nameToken = cleanHandleInput(fullName)
    .replace(/@/g, "")
    .replace(/-+/g, "_");
  const cleanOrg = cleanHandleInput(orgToken).replace(/[@_-]+/g, "");
  const cleanRole = cleanHandleInput(roleToken).replace(/[@_-]+/g, "");

  if (!nameToken) {
    return finalizeHandle(uniqueTag ? `profile_${uniqueTag}` : "my_profile");
  }

  let base = nameToken;
  if (styleId === "at_org") {
    const tag = cleanOrg || cleanRole;
    base = tag ? `${nameToken}@${tag}` : nameToken;
  } else if (styleId === "as_role") {
    const tag = cleanRole || cleanOrg;
    base = tag ? `${nameToken}as${tag}` : nameToken;
  } else if (styleId === "dash_role") {
    const tag = cleanRole || cleanOrg;
    base = tag
      ? `${nameToken.replace(/_/g, "-")}-${tag}`
      : nameToken.replace(/_/g, "-");
  } else {
    const tag = cleanRole || cleanOrg;
    base = tag ? `${nameToken}_${tag}` : nameToken;
  }

  return finalizeHandle(uniqueTag ? `${base}_${uniqueTag}` : base);
};

export const pruneEmptyRows = (rows = []) =>
  rows
    .map((row) => {
      const cleaned = {};
      let hasValue = false;

      for (const [key, val] of Object.entries(row || {})) {
        if (typeof val === "string") {
          const trimmed = val.trim();
          cleaned[key] = trimmed;
          if (trimmed) hasValue = true;
        } else if (val != null) {
          cleaned[key] = val;
          hasValue = true;
        }
      }

      return hasValue ? cleaned : null;
    })
    .filter(Boolean);

export const buildCleanCvData = (formData) => {
  const cleaned = { ...formData };
  for (const section of CV_SECTIONS) {
    cleaned[section.key] = pruneEmptyRows(formData[section.key]);
  }
  return {
    ...cleaned,
    fullName: formData.fullName.trim(),
    professionalTitle: formData.professionalTitle.trim(),
    organization: formData.organization.trim(),
    email: formData.email.trim(),
    phone: formData.phone.trim(),
    location: formData.location.trim(),
    website: formData.website.trim(),
    linkedin: formData.linkedin.trim(),
    github: formData.github.trim(),
    professionalSummary: formData.professionalSummary.trim(),
    variants: { ...DEFAULT_CV_DATA.variants, ...(formData.variants || {}) },
    media: {
      ...formData.media,
      gallery: formData.media?.gallery || [],
    },
  };
};