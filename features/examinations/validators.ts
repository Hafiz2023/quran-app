import { ACADEMY_COURSES } from '@/lib/constants/academy';
import { ValidationError } from '@/lib/errors';
import { optionalEnumValue, optionalFiniteNumber, optionalTrimmedString, requireTrimmedString } from '@/lib/validators/common';
import { EXAM_STATUSES, type CreateExamInput, type ExamStatus, type UpdateExamInput } from './types';

function requireInteger(
    value: unknown,
    fieldName: string,
    min: number,
    max: number
): number {
    const number = optionalFiniteNumber(value, fieldName, { min, max });
    if (number === undefined || !Number.isInteger(number)) {
        throw new ValidationError(`${fieldName} must be a whole number.`, {
            [fieldName]: 'Expected integer',
        });
    }
    return number;
}

function requireCourse(value: unknown): CreateExamInput['course'] {
    const course = optionalEnumValue(value, ACADEMY_COURSES, 'course');
    if (!course) {
        throw new ValidationError('course is required.', { course: 'Select a valid academy course' });
    }
    return course;
}

function requireStatus(value: unknown): ExamStatus {
    const status = optionalEnumValue(value, EXAM_STATUSES, 'status');
    if (!status) {
        throw new ValidationError('status is required.', { status: 'Select a valid exam status' });
    }
    return status;
}

function requireScheduledAt(value: unknown): string {
    const scheduledAt = requireTrimmedString(value, 'scheduledAt', { min: 1, max: 40 });
    const timestamp = Date.parse(scheduledAt);
    if (!Number.isFinite(timestamp)) {
        throw new ValidationError('scheduledAt must be a valid date and time.', {
            scheduledAt: 'Invalid date and time',
        });
    }
    return new Date(timestamp).toISOString();
}

function requireDescription(value: unknown): string {
    if (typeof value !== 'string') {
        throw new ValidationError('description must be a text string.', {
            description: 'Expected string',
        });
    }
    return optionalTrimmedString(value, 'description', 1000) ?? '';
}

export function validateCreateExamInput(payload: Record<string, unknown>): CreateExamInput {
    return {
        title: requireTrimmedString(payload.title, 'title', { min: 3, max: 120 }),
        course: requireCourse(payload.course),
        description: payload.description === undefined ? '' : requireDescription(payload.description),
        scheduledAt: requireScheduledAt(payload.scheduledAt),
        durationMinutes: requireInteger(payload.durationMinutes, 'durationMinutes', 5, 240),
        totalMarks: requireInteger(payload.totalMarks, 'totalMarks', 1, 1000),
        status: payload.status === undefined ? 'Draft' : requireStatus(payload.status),
    };
}

export function validateUpdateExamInput(payload: Record<string, unknown>): UpdateExamInput {
    const updates: UpdateExamInput = {};
    if ('title' in payload) {
        updates.title = requireTrimmedString(payload.title, 'title', { min: 3, max: 120 });
    }
    if ('course' in payload) updates.course = requireCourse(payload.course);
    if ('description' in payload) updates.description = requireDescription(payload.description);
    if ('scheduledAt' in payload) updates.scheduledAt = requireScheduledAt(payload.scheduledAt);
    if ('durationMinutes' in payload) {
        updates.durationMinutes = requireInteger(payload.durationMinutes, 'durationMinutes', 5, 240);
    }
    if ('totalMarks' in payload) updates.totalMarks = requireInteger(payload.totalMarks, 'totalMarks', 1, 1000);
    if ('status' in payload) updates.status = requireStatus(payload.status);

    if (Object.keys(updates).length === 0) {
        throw new ValidationError('Provide at least one exam field to update.');
    }
    return updates;
}
