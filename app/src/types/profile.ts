export interface OfficeProfile {
  fullName: string;
  honorific: string;
  position: string;
  party: string;
  constituency: string;
  state: string;
  termStartYear: string;
  officeAddress: string;
  officePhone: string;
  officeEmail: string;
  languages: string[];
  priorityIssues: string[];
  staffSize: string;
  createdAt: string;
  updatedAt: string;
}

export const emptyProfile: OfficeProfile = {
  fullName: "",
  honorific: "Hon.",
  position: "MLA",
  party: "",
  constituency: "",
  state: "",
  termStartYear: "",
  officeAddress: "",
  officePhone: "",
  officeEmail: "",
  languages: [],
  priorityIssues: [],
  staffSize: "",
  createdAt: "",
  updatedAt: "",
};

export const POSITIONS = [
  "Member of Parliament (MP)",
  "MLA",
  "MLC",
  "Mayor",
  "Municipal Corporator",
  "District Panchayat Member (ZP)",
  "Sarpanch",
  "Political Office / Policy Team",
  "NGO / Public Affairs",
  "Other",
];

export const LANGUAGE_OPTIONS = [
  "Hindi",
  "English",
  "Telugu",
  "Tamil",
  "Kannada",
  "Marathi",
  "Bengali",
  "Gujarati",
  "Punjabi",
  "Malayalam",
  "Odia",
  "Urdu",
];

export const PRIORITY_ISSUE_OPTIONS = [
  "Drinking Water",
  "Roads & Infrastructure",
  "Education",
  "Healthcare",
  "Agriculture & Irrigation",
  "Employment",
  "Women's Safety",
  "Pensions & Welfare Schemes",
  "Housing",
  "Electricity",
  "Law & Order",
  "Industry & MSMEs",
];
