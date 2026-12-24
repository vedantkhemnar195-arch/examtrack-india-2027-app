import { Exam } from '../types/exam';
import { nationalEngineeringExams } from './nationalEngineeringExams';
import { stateEngineeringExams } from './stateEngineeringExams';
import { defenceAndMerchantNavyExams } from './defenceAndMerchantNavyExams';
import { scienceArchMgmtExams } from './scienceArchMgmtExams';
import { privateAndCounsellingExams } from './privateAndCounsellingExams';

export const INITIAL_EXAMS: Exam[] = [
  ...nationalEngineeringExams,
  ...stateEngineeringExams,
  ...defenceAndMerchantNavyExams,
  ...scienceArchMgmtExams,
  ...privateAndCounsellingExams,
];

export const EXAM_CATEGORIES = [
  'National Engineering',
  'State Engineering',
  'Private Universities',
  'Defence',
  'Merchant Navy',
  'Science and Research',
  'Architecture and Design',
  'Management',
  'Counselling and Admission',
] as const;
