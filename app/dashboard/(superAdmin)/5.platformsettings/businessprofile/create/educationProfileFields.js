
export const EDUCATION_PROFILE_FIELDS = [
  // INSTITUTION IDENTITY
  {
    name: "companyName",
    label: "Institution Name",
    type: "text",
    required: true,
    placeholder: "e.g. A.K. Khan UCEP TVET Institute",
  },
  {
    name: "shortCode",
    label: "Short Name / Acronym",
    type: "text",
    placeholder: "e.g. UCEP-CTG",
  },
  {
    name: "institutionType",
    label: "Institution Type",
    type: "select",
    required: true,
    options: [
      { label: "School", value: "School" },
      { label: "College", value: "College" },
      { label: "School & College", value: "School & College" },
      { label: "TVET / Vocational Institute", value: "TVET Institute" },
      { label: "Polytechnic Institute", value: "Polytechnic Institute" },
      { label: "University", value: "University" },
      { label: "Madrasah", value: "Madrasah" },
      { label: "Coaching Center", value: "Coaching Center" },
      { label: "Skill Training Center", value: "Training Center" },
      { label: "Other", value: "Other" },
    ],
  },
  {
    name: "institutionLogo",
    label: "Institution Logo",
    type: "image",
    accept: "image/*",
  },
  {
    name: "institutionDescription",
    label: "Institution Description",
    type: "textarea",
    placeholder: "A brief introduction to the institution.",
  },
  {
    name: "establishedYear",
    label: "Year Established",
    type: "text",
    placeholder: "e.g. 1995",
  },
  {
    name: "ownershipType",
    label: "Ownership / Management Type",
    type: "select",
    options: [
      { label: "Government", value: "Government" },
      { label: "Private", value: "Private" },
      { label: "Non-profit / NGO", value: "Non-profit" },
      { label: "Trust / Foundation", value: "Trust" },
      { label: "Community Managed", value: "Community" },
      { label: "Other", value: "Other" },
    ],
  },
  {
    name: "parentOrganization",
    label: "Parent Organization",
    type: "text",
    placeholder: "If applicable",
  },

  // LEGAL & REGISTRATION
  {
    name: "eiinNumber",
    label: "EIIN Number",
    type: "text",
    placeholder: "e.g. 134589",
  },
  {
    name: "registrationNumber",
    label: "Institution Registration Number",
    type: "text",
  },
  {
    name: "btebCode",
    label: "BTEB / Technical Board Code",
    type: "text",
  },
  {
    name: "educationBoard",
    label: "Education Board / Authority",
    type: "text",
    placeholder: "e.g. Dhaka Education Board, BTEB",
  },
  {
    name: "affiliation",
    label: "Affiliated Organization / University",
    type: "text",
  },
  {
    name: "accreditation",
    label: "Accreditation / Recognition",
    type: "textarea",
    placeholder: "Relevant approvals, accreditation or recognition.",
  },
  {
    name: "taxIdentificationNumber",
    label: "TIN / Tax Identification Number",
    type: "text",
  },

  // CONTACT INFORMATION
  {
    name: "officialEmail",
    label: "Official Email Address",
    type: "text",
    required: true,
    placeholder: "admin@institution.edu.bd",
  },
  {
    name: "supportPhone",
    label: "Primary Phone / Helpline",
    type: "text",
    required: true,
    placeholder: "+880 1700-000000",
  },
  {
    name: "alternatePhone",
    label: "Alternative Phone Number",
    type: "text",
  },
  {
    name: "admissionPhone",
    label: "Admission Contact Number",
    type: "text",
  },
  {
    name: "website",
    label: "Official Website",
    type: "url",
    placeholder: "https://institution.edu.bd",
  },
  {
    name: "facebook",
    label: "Facebook Page",
    type: "url",
  },
  {
    name: "linkedin",
    label: "LinkedIn Page",
    type: "url",
  },
  {
    name: "youtube",
    label: "YouTube Channel",
    type: "url",
  },

  // LOCATION & CAMPUS
  {
    name: "headquartersAddress",
    label: "Main Campus Address",
    type: "textarea",
    placeholder: "Building, road, area and landmark.",
  },
  {
    name: "campusName",
    label: "Campus Name",
    type: "text",
  },
  {
    name: "district",
    label: "District",
    type: "text",
  },
  {
    name: "division",
    label: "Division",
    type: "text",
  },
  {
    name: "postalCode",
    label: "Postal Code",
    type: "text",
  },
  {
    name: "country",
    label: "Country",
    type: "text",
    placeholder: "Bangladesh",
  },
  {
    name: "additionalCampuses",
    label: "Other Campus Locations",
    type: "textarea",
    placeholder: "List other campuses, if applicable.",
  },

  // LEADERSHIP & ADMINISTRATION
  {
    name: "ownerName",
    label: "Principal / Director / Head of Institution",
    type: "text",
    required: true,
  },
  {
    name: "headDesignation",
    label: "Head of Institution Designation",
    type: "text",
    placeholder: "e.g. Principal, Executive Director",
  },
  {
    name: "headEmail",
    label: "Head of Institution Email",
    type: "text",
  },
  {
    name: "headPhone",
    label: "Head of Institution Phone",
    type: "text",
  },
  {
    name: "contactPerson",
    label: "Administrative Contact Person",
    type: "text",
  },
  {
    name: "contactPersonDesignation",
    label: "Contact Person Designation",
    type: "text",
  },
  {
    name: "contactPersonPhone",
    label: "Contact Person Phone",
    type: "text",
  },
  {
    name: "contactPersonEmail",
    label: "Contact Person Email",
    type: "text",
  },

  // ACADEMIC INFORMATION
  {
    name: "academicYear",
    label: "Current Academic Session / Year",
    type: "text",
    placeholder: "e.g. 2026",
  },
  {
    name: "academicCalendar",
    label: "Academic Calendar",
    type: "text",
    placeholder: "e.g. January–December",
  },
  {
    name: "mediumOfInstruction",
    label: "Medium of Instruction",
    type: "select",
    options: [
      { label: "Bangla", value: "Bangla" },
      { label: "English", value: "English" },
      { label: "Both Bangla and English", value: "Both" },
      { label: "Other", value: "Other" },
    ],
  },
  {
    name: "curriculum",
    label: "Curriculum / Education System",
    type: "text",
    placeholder: "e.g. NCTB, BTEB, NSDA, Cambridge",
  },
  {
    name: "academicPrograms",
    label: "Academic Programs / Courses Offered",
    type: "textarea",
    placeholder: "List the programs and courses offered.",
  },
  {
    name: "departments",
    label: "Departments / Trades",
    type: "textarea",
    placeholder: "List departments, trades or academic divisions.",
  },
  {
    name: "gradingSystem",
    label: "Grading / Assessment System",
    type: "text",
    placeholder: "e.g. GPA, Competency Based Assessment",
  },
  {
    name: "academicLevels",
    label: "Academic Levels / Classes",
    type: "textarea",
    placeholder: "e.g. Primary, Secondary, Diploma, Short Courses",
  },
  {
    name: "admissionStatus",
    label: "Admission Status",
    type: "select",
    options: [
      { label: "Admissions Open", value: "Open" },
      { label: "Admissions Closed", value: "Closed" },
      { label: "Coming Soon", value: "Coming Soon" },
      { label: "Contact for Information", value: "Contact" },
    ],
  },
  {
    name: "admissionRequirements",
    label: "Admission Requirements",
    type: "textarea",
  },

  // OPERATIONAL INFORMATION
  {
    name: "operatingDays",
    label: "Operating Days",
    type: "text",
    placeholder: "e.g. Sunday–Thursday",
  },
  {
    name: "openingHours",
    label: "Opening Hours",
    type: "text",
    placeholder: "e.g. 9:00 AM – 5:00 PM",
  },
  {
    name: "studentCapacity",
    label: "Total Student Capacity",
    type: "text",
    placeholder: "e.g. 1000",
  },
  {
    name: "currentStudentCount",
    label: "Current Student Enrollment",
    type: "text",
  },
  {
    name: "staffCount",
    label: "Total Staff / Faculty",
    type: "text",
  },
  {
    name: "numberOfCampuses",
    label: "Number of Campuses",
    type: "text",
  },

  // FACILITIES
  {
    name: "facilities",
    label: "Available Facilities",
    type: "textarea",
    placeholder: "e.g. Classrooms, Computer Labs, Science Labs, Workshops, Library",
  },
  {
    name: "laboratoryDetails",
    label: "Laboratory / Workshop Details",
    type: "textarea",
  },
  {
    name: "libraryDetails",
    label: "Library Facilities",
    type: "textarea",
  },
  {
    name: "transportFacilities",
    label: "Transport Facilities",
    type: "text",
  },
  {
    name: "hostelFacilities",
    label: "Hostel / Accommodation Facilities",
    type: "text",
  },
  {
    name: "internetFacilities",
    label: "Internet / Digital Facilities",
    type: "text",
  },

  // INSTITUTIONAL IDENTITY
  {
    name: "mission",
    label: "Institution Mission",
    type: "textarea",
  },
  {
    name: "vision",
    label: "Institution Vision",
    type: "textarea",
  },
  {
    name: "coreValues",
    label: "Core Values",
    type: "textarea",
  },
];
