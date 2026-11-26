export interface Course {
  remark: any;
  name: string;
  specialization?: string;
  duration: number;
  totalFee: number;
  yearFee: number;
  semesterFee: number;
  payoutPercentage?: number;
}

export interface University {
  _id: string;
  name: string;
  aggregator?:
    | string
    | {
        name: string;
        email?: string;
        number?: string;
        location?: string;
        whatsapp?: string;
      };
  aggregation?:
    | string
    | {
        name: string;
        email?: string;
        number?: string;
        location?: string;
        whatsapp?: string;
      };
  location: string;
  modeOfLearning: string;
  courses: Course[];
}

export interface RemarkHistoryEntry {
  remark: string;
  updatedAt: string;
  status?: string;
}

export interface StudentRecord {
  _id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  remark?: string;
  remarkUpdatedAt?: string;
  remarkHistory?: RemarkHistoryEntry[];
  admissionRemark?: string;
  admissionRemarkUpdatedAt?: string;
  preAdmissionRemark?: string;
  preAdmissionStatus?: string;
  universityId: string;
  universityName: string;
  courseName: string;
  specialization?: string;
  city?: string;
  session?: string;
  nextDueDate?: string;
  duration?: number;
  totalFee?: number;
  yearFee?: number;
  semesterFee?: number;
  payoutPercentage?: number;
  totalPaid?: number;
  remainingFee?: number;
  otherAmount?: number;
  paidToUniversity?: number;
  profit?: number;
  payments?: {
    paymentType: string;
    amount: number;
    otherAmount?: number;
    paidToUniversity?: number;
    profit?: number;
    paymentMode: string;
    nextDueDate?: string;
    date: string;
    remark?: string;
  }[];
  status: string;
  counselorId?: string;
  counselorName?: string;
  counselorRole?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface InstituteRemarkHistory {
  remark: string;
  updatedAt: string;
  status?: string;
  updatedBy?: string;
}

export interface InstitutePaymentEntry {
  _id?: string;
  paymentType?: string;
  amount: number;
  paymentMode: string;
  transactionId?: string;
  date: string;
  nextDueDate?: string;
  remark?: string;
  recordedBy?: string;
}

export interface InstituteRecord {
  _id?: string;
  id?: string;
  firstName: string;
  middleName?: string;
  lastName?: string;
  parentName?: string;
  mobile: string;
  alternateMobile?: string;
  parentEmail?: string;
  address?: string;
  dob?: string;
  gender?: string;
  course: string;
  qualification?: string;
  fatherOccupation?: string;
  institutionName?: string;
  city?: string;
  enquiredFrom?: string;
  status: string;
  counselorId?: string;
  counselorName?: string;
  counselorRole?: string;
  remark?: string;
  remarkUpdatedAt?: string;
  remarkHistory?: InstituteRemarkHistory[];
  courseFee?: number;
  paidAmount?: number;
  remainingAmount?: number;
  branch?: string;
  batchTiming?: string;
  nextDueDate?: string;
  admissionDate?: string;
  payments?: InstitutePaymentEntry[];
  createdAt: string;
  updatedAt?: string;
}
