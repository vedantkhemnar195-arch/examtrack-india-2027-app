export type DateConfidence = 'CONFIRMED' | 'TENTATIVE' | 'NOT ANNOUNCED' | 'UNVERIFIED';

export type ExamStatus =
  | 'NOTIFICATION NOT RELEASED'
  | 'UPCOMING'
  | 'REGISTRATION OPEN'
  | 'CLOSING SOON'
  | 'CLOSING TODAY'
  | 'REGISTRATION CLOSED'
  | 'ADMIT CARD AVAILABLE'
  | 'EXAMINATION UPCOMING'
  | 'EXAM COMPLETED'
  | 'COUNSELLING OPEN';

export type ExamCategory =
  | 'National Engineering'
  | 'State Engineering'
  | 'Private Universities'
  | 'Defence'
  | 'Merchant Navy'
  | 'Science and Research'
  | 'Architecture and Design'
  | 'Management'
  | 'Counselling and Admission';

export interface DateInfo {
  /** ISO date YYYY-MM-DD (in IST) or null if not announced */
  date: string | null;
  /** Optional end date YYYY-MM-DD for multi-day exam/correction windows */
  endDate?: string | null;
  /** Exact 24h time HH:mm in IST, ONLY when officially specified */
  time?: string | null;
  /** Whether closing/release time was officially specified */
  timeSpecified?: boolean;
  confidence: DateConfidence;
  source: string;
  /** Optional human-readable label when exact date isn't fixed (e.g., "May 2027 (Expected)") */
  displayText?: string;
}

export interface UpdateHistoryEntry {
  date: string;
  summary: string;
  source: string;
}

export interface Exam {
  id: string;
  shortName: string;
  fullName: string;
  conductingAuthority: string;
  category: ExamCategory;
  secondaryCategories?: ExamCategory[];
  sector: 'Government' | 'Private' | 'PSU / Sponsorship';
  state: string;
  isNewlyAnnounced?: boolean;
  isCounselling?: boolean;
  merchantNavyType?: 'Common Entrance (IMU CET)' | 'Institute Admission' | 'Company Sponsorship';

  // Application
  applicationOpen: DateInfo;
  applicationClose: DateInfo;
  lateFeeDeadline: DateInfo;
  correctionWindow: DateInfo;
  applicationFee: string;
  requiredDocuments: string[];

  // Exam
  examDate: DateInfo;
  examTiming: string;
  admitCardDate: DateInfo;
  examMode: string;
  attempts: string;
  examPattern: string;
  subjects: string[];
  syllabusSummary: string;
  markingScheme: string;

  // Eligibility
  eligibleForClass12PCM: boolean;
  pcmEligibilityNote: string;
  educationalQualification: string;
  pcmRequirement: string;
  minPercentage: string;
  ageLimit: string;
  domicileRequirement: string;
  categoryRelaxation: string;
  otherRestrictions: string;

  // Admission
  participatingColleges: string[];
  availableCourses: string[];
  counsellingProcess: string;
  counsellingWebsite: string;
  counsellingDate: DateInfo;
  seatAllocationInfo: string;

  // Important Links
  officialWebsite: string;
  applicationPortalUrl: string;
  links: {
    officialWebsite: string;
    applicationPortal: string;
    officialNotification?: string;
    brochure?: string;
    syllabusPdf?: string;
    previousPapers?: string;
  };

  // Accuracy & Metadata
  lastVerified: string;
  verificationSource: string;
  updateHistory: UpdateHistoryEntry[];
}

export interface UserExamRecord {
  examId: string;
  bookmarked: boolean;
  shortlisted: boolean;
  favourite: boolean;
  applicationStatus: 'Not Started' | 'In Progress' | 'Completed';
  applicationNumber: string;
  notes: string;
  updatedAt: string;
}

export interface StudentProfile {
  name: string;
  targetCycle: string;
  state: string;
  category: 'General' | 'OBC-NCL' | 'EWS' | 'SC' | 'ST';
  pcmPercentage: string;
}

export interface ReminderPreferences {
  days7Before: boolean;
  days3Before: boolean;
  day1Before: boolean;
  onLastDay: boolean;
  beforeExam: boolean;
  onAdmitCard: boolean;
  browserNotificationsEnabled: boolean;
}

export interface CalendarEvent {
  id: string;
  examId: string;
  examShortName: string;
  examFullName: string;
  date: string;
  endDate?: string | null;
  type: 'application_open' | 'application_close' | 'exam' | 'admit_card' | 'counselling';
  confidence: DateConfidence;
  label: string;
}
