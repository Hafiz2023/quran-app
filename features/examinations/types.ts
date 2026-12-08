import type { AcademyCourse } from '@/lib/constants/academy';

export const EXAM_STATUSES = ['Draft', 'Published', 'Completed'] as const;
export type ExamStatus = (typeof EXAM_STATUSES)[number];

export interface ExamRecord {
    id: string;
    title: string;
    course: AcademyCourse;
    description: string;
    scheduledAt: string;
    durationMinutes: number;
    totalMarks: number;
    status: ExamStatus;
    createdAt: string;
    updatedAt: string;
}

export type CreateExamInput = Omit<ExamRecord, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateExamInput = Partial<CreateExamInput>;
