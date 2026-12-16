import { InstituteRecord } from "./types";

export const INSTITUTE_COURSES = [
  "Full Stack Development Course",
  "Data Science Course",
  "Digital Marketing Course",
  "Python Programming & AI",
  "Web Design & Development",
  "Graphic Designing & Video Editing",
  "Java Full Stack Development",
  "Cyber Security & Ethical Hacking",
  "UI / UX Design",
  "MS Office",
  "English Speaking",
  "Advanced Excel",
  "Tally",
];

export const INSTITUTE_SOURCES = [
  "Google Search / Website",
  "Instagram",
  "Facebook / Meta Ads",
  "JustDial",
  "Direct Walk-in (Center)",
  "Referral / Friend",
  "Poster / Banner / Pamphlet",
  "WhatsApp Enquiry",
  "Telephone",
  "Field",
  "Other",
];

export const INSTITUTE_STATUSES = [
  "New Lead",
  "Active On Call",
  "Center Visit",
  "Demo / Counseling",
  "Follow-Up",
  "Future",
  "Hot",
  "Batch Processing",
  "Hold",
  "Lost",
  "Admission",
];

/** Returns Tailwind badge classes for any BDIT Institute enquiry status. */
export const getInstituteStatusBadge = (status: string) => {
  switch (status) {
    case "New Lead":
      return "bg-cyan-50 text-cyan-700 border-cyan-200";
    case "Active On Call":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Center Visit":
    case "Visit":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "Demo / Counseling":
    case "Online Counseling":
      return "bg-teal-50 text-teal-700 border-teal-200";
    case "Follow-Up":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Future":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "Hot":
      return "bg-orange-50 text-orange-700 border-orange-200 font-bold";
    case "Batch Processing":
    case "Processing":
      return "bg-pink-50 text-pink-700 border-pink-200";
    case "Hold":
      return "bg-yellow-50 text-yellow-700 border-yellow-200";
    case "Lost":
      return "bg-red-50 text-red-700 border-red-200";
    case "Admission":
    case "Enrolled":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 font-bold";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
};

export const DEFAULT_INSTITUTE_RECORDS: InstituteRecord[] = [
  {
    id: "inst-1",
    firstName: "Mohd Adil",
    lastName: "Ansari",
    parentName: "Farooq Ansari",
    mobile: "9820112233",
    alternateMobile: "9820112234",
    parentEmail: "ansari.farooq@example.com",
    gender: "Male",
    course: "Full Stack Development Course",
    qualification: "B.Sc Computer Science",
    institutionName: "Bhavans College",
    city: "Mumbai",
    enquiredFrom: "Instagram",
    status: "New Lead",
    createdAt: new Date().toISOString(),
  },
  {
    id: "inst-2",
    firstName: "Sara",
    lastName: "Fatima",
    parentName: "Sheikh Tariq",
    mobile: "9876543210",
    parentEmail: "sara.fatima@example.com",
    gender: "Female",
    course: "Data Science Course",
    qualification: "BCA",
    institutionName: "Rizvi College",
    city: "Mumbai",
    enquiredFrom: "Google Search / Website",
    status: "Demo / Counseling",
    createdAt: new Date().toISOString(),
  },
  {
    id: "inst-3",
    firstName: "Zaid",
    lastName: "Khan",
    parentName: "Tariq Khan",
    mobile: "9123456780",
    gender: "Male",
    course: "Cyber Security & Ethical Hacking",
    qualification: "12th Science",
    institutionName: "St. Xavier Junior College",
    city: "Thane",
    enquiredFrom: "Referral / Friend",
    status: "Admission",
    createdAt: new Date().toISOString(),
  },
  {
    id: "inst-4",
    firstName: "Alok",
    lastName: "Verma",
    parentName: "Ramesh Verma",
    mobile: "9988776655",
    gender: "Male",
    course: "Digital Marketing Course",
    qualification: "B.Com",
    institutionName: "National College",
    city: "Navi Mumbai",
    enquiredFrom: "WhatsApp Enquiry",
    status: "Follow-Up",
    createdAt: new Date().toISOString(),
  },
];

export const INSTITUTE_BRANCHES = [
  "Mumbra Branch",
  "Bhiwandi Branch",
  "Andheri Branch",
];
