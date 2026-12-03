import { ValidationError } from '@/lib/errors';
import {
    optionalEnumValue,
    optionalFiniteNumber,
    optionalTrimmedString,
    requireStringIdArray,
    requireTrimmedString,
    requireValidEmail,
} from './common';

export const STUDENT_STATUSES = ['Active', 'Inactive', 'Pending', 'Review'] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

export const FEE_STATUSES = ['Paid', 'Unpaid'] as const;
export type FeeStatus = (typeof FEE_STATUSES)[number];

export const STUDENT_COURSES = [
    'Noorani Qaida',
    'Quran Reading',
    'Tajweed',
    'Hifz-ul-Quran',
    'Tafseer',
    'Quran Translation',
    'Islamic Studies',
    'Hifz',
    'Arabic',
    'Nazra Quran',
    'Not Assigned',
] as const;

export interface CreateStudentInput {
    name: string;
    email: string;
    course: string;
    phoneNumber?: string;
    address?: string;
    cnic?: string;
    country?: string;
    timezone?: string;
    preferredLanguage?: string;
    learningLevel?: string;
    progress?: string;
    progressPercent?: number;
    status?: StudentStatus;
    role?: string;
    assignedTutorId?: string;
    assignedTutorName?: string;
    preferredTimeSlot?: string;
    durationMinutes?: number;
    feeAmount?: number;
    feeStatus?: FeeStatus;
    remainingCredits?: number;
    weeklyClassCount?: number;
}

export interface UpdateStudentInput {
    name?: string;
    email?: string;
    course?: string;
    phoneNumber?: string;
    address?: string;
    cnic?: string;
    country?: string;
    timezone?: string;
    preferredLanguage?: string;
    learningLevel?: string;
    progress?: string;
    progressPercent?: number;
    status?: StudentStatus;
    assignedTutorId?: string;
    assignedTutorName?: string;
    preferredTimeSlot?: string;
    durationMinutes?: number;
    feeAmount?: number;
    feeStatus?: FeeStatus;
    remainingCredits?: number;
    weeklyClassCount?: number;
}

export interface BulkStudentInput {
    ids: string[];
    action: 'delete' | 'set_status' | 'set_fee_status';
    status?: StudentStatus;
    feeStatus?: FeeStatus;
}

export function validateCreateStudent(payload: Record<string, unknown>): CreateStudentInput {
    const name = requireTrimmedString(payload.name, 'name', { min: 2, max: 120 });
    const email = requireValidEmail(payload.email, 'email');
    const course =
        optionalTrimmedString(payload.course, 'course', 80) ??
        'Not Assigned';

    return {
        name,
        email,
        course,
        phoneNumber: optionalTrimmedString(payload.phoneNumber, 'phoneNumber', 30),
        address: optionalTrimmedString(payload.address, 'address', 300),
        cnic: optionalTrimmedString(payload.cnic, 'cnic', 40),
        country: optionalTrimmedString(payload.country, 'country', 80),
        timezone: optionalTrimmedString(payload.timezone, 'timezone', 60),
        preferredLanguage: optionalTrimmedString(payload.preferredLanguage, 'preferredLanguage', 60),
        learningLevel: optionalTrimmedString(payload.learningLevel, 'learningLevel', 60),
        progress: optionalTrimmedString(payload.progress, 'progress', 80),
        progressPercent: optionalFiniteNumber(payload.progressPercent, 'progressPercent', { min: 0, max: 100 }),
        status: optionalEnumValue(payload.status, STUDENT_STATUSES, 'status'),
        role: optionalTrimmedString(payload.role, 'role', 40),
        assignedTutorId: optionalTrimmedString(payload.assignedTutorId, 'assignedTutorId', 60),
        assignedTutorName: optionalTrimmedString(payload.assignedTutorName, 'assignedTutorName', 120),
        preferredTimeSlot: optionalTrimmedString(payload.preferredTimeSlot, 'preferredTimeSlot', 80),
        durationMinutes: optionalFiniteNumber(payload.durationMinutes, 'durationMinutes', { min: 15, max: 240 }),
        feeAmount: optionalFiniteNumber(payload.feeAmount, 'feeAmount', { min: 0, max: 10000 }),
        feeStatus: optionalEnumValue(payload.feeStatus, FEE_STATUSES, 'feeStatus'),
        remainingCredits: optionalFiniteNumber(payload.remainingCredits, 'remainingCredits', { min: 0, max: 1000 }),
        weeklyClassCount: optionalFiniteNumber(payload.weeklyClassCount, 'weeklyClassCount', { min: 0, max: 50 }),
    };
}

export function validateUpdateStudent(payload: Record<string, unknown>): UpdateStudentInput {
    const updates: UpdateStudentInput = {};

    if ('name' in payload) updates.name = requireTrimmedString(payload.name, 'name', { min: 2, max: 120 });
    if ('email' in payload) updates.email = requireValidEmail(payload.email, 'email');
    if ('course' in payload) updates.course = requireTrimmedString(payload.course, 'course', { min: 2, max: 80 });
    if ('phoneNumber' in payload) updates.phoneNumber = optionalTrimmedString(payload.phoneNumber, 'phoneNumber', 30);
    if ('address' in payload) updates.address = optionalTrimmedString(payload.address, 'address', 300);
    if ('cnic' in payload) updates.cnic = optionalTrimmedString(payload.cnic, 'cnic', 40);
    if ('country' in payload) updates.country = optionalTrimmedString(payload.country, 'country', 80);
    if ('timezone' in payload) updates.timezone = optionalTrimmedString(payload.timezone, 'timezone', 60);
    if ('preferredLanguage' in payload) updates.preferredLanguage = optionalTrimmedString(payload.preferredLanguage, 'preferredLanguage', 60);
    if ('learningLevel' in payload) updates.learningLevel = optionalTrimmedString(payload.learningLevel, 'learningLevel', 60);
    if ('progress' in payload) updates.progress = optionalTrimmedString(payload.progress, 'progress', 80);
    if ('progressPercent' in payload) updates.progressPercent = optionalFiniteNumber(payload.progressPercent, 'progressPercent', { min: 0, max: 100 });
    if ('status' in payload) updates.status = optionalEnumValue(payload.status, STUDENT_STATUSES, 'status');
    if ('assignedTutorId' in payload) updates.assignedTutorId = optionalTrimmedString(payload.assignedTutorId, 'assignedTutorId', 60);
    if ('assignedTutorName' in payload) updates.assignedTutorName = optionalTrimmedString(payload.assignedTutorName, 'assignedTutorName', 120);
    if ('preferredTimeSlot' in payload) updates.preferredTimeSlot = optionalTrimmedString(payload.preferredTimeSlot, 'preferredTimeSlot', 80);
    if ('durationMinutes' in payload) updates.durationMinutes = optionalFiniteNumber(payload.durationMinutes, 'durationMinutes', { min: 15, max: 240 });
    if ('feeAmount' in payload) updates.feeAmount = optionalFiniteNumber(payload.feeAmount, 'feeAmount', { min: 0, max: 10000 });
    if ('feeStatus' in payload) updates.feeStatus = optionalEnumValue(payload.feeStatus, FEE_STATUSES, 'feeStatus');
    if ('remainingCredits' in payload) updates.remainingCredits = optionalFiniteNumber(payload.remainingCredits, 'remainingCredits', { min: 0, max: 1000 });
    if ('weeklyClassCount' in payload) updates.weeklyClassCount = optionalFiniteNumber(payload.weeklyClassCount, 'weeklyClassCount', { min: 0, max: 50 });

    if (Object.keys(updates).length === 0) {
        throw new ValidationError('No valid fields provided for update.');
    }

    return updates;
}

export function validateBulkStudentAction(payload: Record<string, unknown>): BulkStudentInput {
    const ids = requireStringIdArray(payload.ids, 'ids');
    const action = optionalEnumValue(payload.action, ['delete', 'set_status', 'set_fee_status'] as const, 'action');
    if (!action) {
        throw new ValidationError('Bulk action is required.');
    }

    const status = optionalEnumValue(payload.status, STUDENT_STATUSES, 'status');
    if (action === 'set_status' && !status) {
        throw new ValidationError('Target status is required for set_status action.');
    }

    const feeStatus = optionalEnumValue(payload.feeStatus, FEE_STATUSES, 'feeStatus');
    if (action === 'set_fee_status' && !feeStatus) {
        throw new ValidationError('Target feeStatus is required for set_fee_status action.');
    }

    return { ids, action, status, feeStatus };
}
