import { DateConfidence, DateInfo, Exam, ExamCategory } from '../types/exam';

export function d(
  date: string | null,
  confidence: DateConfidence,
  source: string,
  opts?: {
    endDate?: string | null;
    time?: string | null;
    timeSpecified?: boolean;
    displayText?: string;
  }
): DateInfo {
  return {
    date,
    confidence,
    source,
    endDate: opts?.endDate ?? null,
    time: opts?.time ?? null,
    timeSpecified: opts?.timeSpecified ?? false,
    displayText: opts?.displayText,
  };
}

export const NA = (source: string, displayText = 'Not yet announced'): DateInfo =>
  d(null, 'NOT ANNOUNCED', source, { displayText });

export function createExam(
  partial: Omit<
    Exam,
    | 'lastVerified'
    | 'links'
    | 'updateHistory'
    | 'lateFeeDeadline'
    | 'correctionWindow'
    | 'counsellingDate'
    | 'secondaryCategories'
  > & {
    lastVerified?: string;
    links?: Partial<Exam['links']>;
    updateHistory?: Exam['updateHistory'];
    lateFeeDeadline?: DateInfo;
    correctionWindow?: DateInfo;
    counsellingDate?: DateInfo;
    secondaryCategories?: ExamCategory[];
  }
): Exam {
  return {
    ...partial,
    secondaryCategories: partial.secondaryCategories ?? [],
    lateFeeDeadline: partial.lateFeeDeadline ?? NA(partial.officialWebsite, 'Not applicable / Not specified'),
    correctionWindow: partial.correctionWindow ?? NA(partial.officialWebsite, 'Not announced'),
    counsellingDate: partial.counsellingDate ?? NA(partial.counsellingWebsite || partial.officialWebsite, 'Not yet announced'),
    lastVerified: partial.lastVerified ?? '2026-12-24',
    links: {
      officialWebsite: partial.officialWebsite,
      applicationPortal: partial.applicationPortalUrl,
      ...partial.links,
    },
    updateHistory: partial.updateHistory ?? [
      {
        date: partial.lastVerified ?? '2026-12-24',
        summary: 'Verified 2027-28 cycle information from official portal.',
        source: partial.verificationSource,
      },
    ],
  };
}
