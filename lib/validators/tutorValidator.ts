import { ValidationError } from '@/lib/errors';
import {
    optionalEnumValue,
    optionalFiniteNumber,
    optionalTrimmedString,
    requireStringIdArray,
    requireTrimmedString,
    requireValidEmail,
} from './common';

export const TUTOR_STATUSES = ['Active', 'Pending Approval', 'Inactive'] as const;
export type TutorStatus = (typeof TUTOR_STATUSES)[number];

export const TUTOR_INVITE_STATUSES = ['Not Invited', 'Invited', 'Accepted', 'Failed (DLQ)'] as const;
export type TutorInviteStatus = (typeof TUTOR_INVITE_STATUSES)[number];

export interface CreateTutorInput {
    name: string;
    email: string;
    country: string;
    phoneNumber?: string;
    address?: string;
    cnic?: string;
    courses?: string;
    specialization?: string;
    rating?: number;
    students?: number;
    hourlyRate?: number;
    hoursWorked?: number;
    status?: TutorStatus;
    sendInvite?: boolean;
}

export interface UpdateTutorInput {
    name?: string;
    email?: string;
    country?: string;
    phoneNumber?: string;
    address?: string;
    cnic?: string;
    courses?: string;
    specialization?: string;
    rating?: number;
    students?: number;
    hourlyRate?: number;
    hoursWorked?: number;
    status?: TutorStatus;
}

export interface BulkTutorInput {
    ids: string[];
    action: 'delete' | 'set_status';
    status?: TutorStatus;
}

export function validateCreateTutor(payload: Record<string, unknown>): CreateTutorInput {
    const name = requireTrimmedString(payload.name, 'name', { min: 2, max: 120 });
    const email = requireValidEmail(payload.email, 'email');
    const country = optionalTrimmedString(payload.country, 'country', 80) ?? 'Global';

    return {
        name,
        email,
        country,
        phoneNumber: optionalTrimmedString(payload.phoneNumber, 'phoneNumber', 30),
        address: optionalTrimmedString(payload.address, 'address', 300),
        cnic: optionalTrimmedString(payload.cnic, 'cnic', 40),
        courses: optionalTrimmedString(payload.courses, 'courses', 200),
        specialization: optionalTrimmedString(payload.specialization, 'specialization', 120),
        rating: optionalFiniteNumber(payload.rating, 'rating', { min: 0, max: 5 }),
        students: optionalFiniteNumber(payload.students, 'students', { min: 0, max: 10000 }),
        hourlyRate: optionalFiniteNumber(payload.hourlyRate, 'hourlyRate', { min: 1, max: 500 }),
        hoursWorked: optionalFiniteNumber(payload.hoursWorked, 'hoursWorked', { min: 0, max: 5000 }),
        status: optionalEnumValue(payload.status, TUTOR_STATUSES, 'status'),
        sendInvite: payload.sendInvite === true,
    };
}

export function validateUpdateTutor(payload: Record<string, unknown>): UpdateTutorInput {
    const updates: UpdateTutorInput = {};

    if ('name' in payload) updates.name = requireTrimmedString(payload.name, 'name', { min: 2, max: 120 });
    if ('email' in payload) updates.email = requireValidEmail(payload.email, 'email');
    if ('country' in payload) updates.country = requireTrimmedString(payload.country, 'country', { min: 2, max: 80 });
    if ('phoneNumber' in payload) updates.phoneNumber = optionalTrimmedString(payload.phoneNumber, 'phoneNumber', 30);
    if ('address' in payload) updates.address = optionalTrimmedString(payload.address, 'address', 300);
    if ('cnic' in payload) updates.cnic = optionalTrimmedString(payload.cnic, 'cnic', 40);
    if ('courses' in payload) updates.courses = optionalTrimmedString(payload.courses, 'courses', 200);
    if ('specialization' in payload) updates.specialization = optionalTrimmedString(payload.specialization, 'specialization', 120);
    if ('rating' in payload) updates.rating = optionalFiniteNumber(payload.rating, 'rating', { min: 0, max: 5 });
    if ('students' in payload) updates.students = optionalFiniteNumber(payload.students, 'students', { min: 0, max: 10000 });
    if ('hourlyRate' in payload) updates.hourlyRate = optionalFiniteNumber(payload.hourlyRate, 'hourlyRate', { min: 1, max: 500 });
    if ('hoursWorked' in payload) updates.hoursWorked = optionalFiniteNumber(payload.hoursWorked, 'hoursWorked', { min: 0, max: 5000 });
    if ('status' in payload) updates.status = optionalEnumValue(payload.status, TUTOR_STATUSES, 'status');

    if (Object.keys(updates).length === 0) {
        throw new ValidationError('No valid fields provided for update.');
    }

    return updates;
}

export function validateBulkTutorAction(payload: Record<string, unknown>): BulkTutorInput {
    const ids = requireStringIdArray(payload.ids, 'ids');
    const action = optionalEnumValue(payload.action, ['delete', 'set_status'] as const, 'action');
    if (!action) {
        throw new ValidationError('Bulk action is required.');
    }

    const status = optionalEnumValue(payload.status, TUTOR_STATUSES, 'status');
    if (action === 'set_status' && !status) {
        throw new ValidationError('Target status is required for set_status action.');
    }

    return { ids, action, status };
}
