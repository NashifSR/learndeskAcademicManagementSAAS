
export const FEE_TYPES = [
  { label: "Admission Fee", value: "admission" },
  { label: "Tuition Fee", value: "tuition" },
  { label: "Examination Fee", value: "examination" },
  { label: "Registration Fee", value: "registration" },
  { label: "Session Fee", value: "session" },
  { label: "Development Fee", value: "development" },
  { label: "Other", value: "other" },
];

export const FEE_FREQUENCIES = [
  { label: "One-time", value: "one_time" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "Half-yearly", value: "half_yearly" },
  { label: "Yearly", value: "yearly" },
];

export const FEE_FORM_FIELDS = [
  {
    name: "name",
    label: "Fee Name",
    type: "select",
    required: true,
    options: FEE_TYPES,
    fullWidth: false,
  },
  {
    name: "amount",
    label: "Amount (৳)",
    type: "number",
    required: true,
    min: 0,
    placeholder: "e.g. 1000",
    fullWidth: false,
  },
  {
    name: "frequency",
    label: "Payment Frequency",
    type: "select",
    required: true,
    options: FEE_FREQUENCIES,
    fullWidth: false,
  },
  {
    name: "mandatory",
    label: "Mandatory Fee",
    type: "select",
    required: true,
    options: [
      { label: "Mandatory", value: true },
      { label: "Optional", value: false },
    ],
    fullWidth: false,
  },
];

export const FEE_INITIAL_DATA = {
  name: "tuition",
  amount: 0,
  frequency: "monthly",
  mandatory: true,
};
