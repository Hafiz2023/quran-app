import { randomUUID } from 'node:crypto';
import { NotFoundError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import type { CreateExamInput, ExamRecord, UpdateExamInput } from '@/features/examinations/types';

const examRepository = new JsonRepository<ExamRecord>('exams.json');

export async function listExams(): Promise<ExamRecord[]> {
    const exams = await examRepository.readAll();
    return exams.sort((left, right) => Date.parse(left.scheduledAt) - Date.parse(right.scheduledAt));
}

export async function createExam(input: CreateExamInput): Promise<ExamRecord> {
    const exams = await examRepository.readAll();
    const now = new Date().toISOString();
    const exam: ExamRecord = {
        ...input,
        id: `exam_${randomUUID()}`,
        createdAt: now,
        updatedAt: now,
    };
    await examRepository.writeAll([exam, ...exams]);
    return exam;
}

export async function updateExam(id: string, updates: UpdateExamInput): Promise<ExamRecord> {
    const exams = await examRepository.readAll();
    const index = exams.findIndex((exam) => exam.id === id);
    if (index === -1) throw new NotFoundError('Exam not found.');

    const updated: ExamRecord = {
        ...exams[index],
        ...updates,
        updatedAt: new Date().toISOString(),
    };
    exams[index] = updated;
    await examRepository.writeAll(exams);
    return updated;
}

export async function deleteExam(id: string): Promise<void> {
    const exams = await examRepository.readAll();
    const filtered = exams.filter((exam) => exam.id !== id);
    if (filtered.length === exams.length) throw new NotFoundError('Exam not found.');
    await examRepository.writeAll(filtered);
}
