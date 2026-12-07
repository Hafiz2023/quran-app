import { ValidationError } from '@/lib/errors';
import {
    optionalEnumValue,
    optionalFiniteNumber,
    optionalTrimmedString,
    requireTrimmedString,
    requireValidEmail,
} from './common';

export const LEAD_ROLES = ['student', 'tutor'] as const;
export type LeadRole = (typeof LEAD_ROLES)[number];

export const LEAD_STATUSES = ['New', 'Contacted', 'Confirmed', 'Archived'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = ['signup', 'book_trial', 'contact', 'web_form'] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface CreateLeadInput {
    fullName: string;
    email: string;
    phoneNumber?: string;
    submittedRole: LeadRole;
    roleConfirmed: true;
    course?: string;
    plan?: string;
    selectedTutorId?: string;
    selectedTutorName?: string;
    preferredDate?: string;
    preferredTime?: string;
    durationMinutes: number;
    source: LeadSource;
    notes?: string;
}

export interface UpdateLeadInput {
    status?: LeadStatus;
}

export function validateCreateLead(payload: Record<string, unknown>): CreateLeadInput {
    const fullName = requireTrimmedString(payload.fullName ?? payload.name, 'fullName', { min: 2, max: 120 });
    const email = requireValidEmail(payload.email, 'email');

    const rawRole = payload.submittedRole ?? payload.role;
    if (rawRole !== 'student' && rawRole !== 'tutor') {
        throw new ValidationError('Please confirm whether you are a Student or a Tutor.', {
            submittedRole: 'Must be student or tutor',
        });
    }

    if (payload.roleConfirmed !== true) {
        throw new ValidationError('Explicit confirmation of your Student/Tutor role is required.', {
            roleConfirmed: 'Must be true',
        });
    }

    const durationMinutes =
        optionalFiniteNumber(payload.durationMinutes, 'durationMinutes', { min: 15, max: 240 }) ?? 60;

    return {
        fullName,
        email,
        phoneNumber: optionalTrimmedString(payload.phoneNumber ?? payload.phone, 'phoneNumber', 30),
        submittedRole: rawRole,
        roleConfirmed: true,
        course: optionalTrimmedString(payload.course, 'course', 80),
        plan: optionalTrimmedString(payload.plan, 'plan', 80),
        selectedTutorId: optionalTrimmedString(payload.selectedTutorId ?? payload.tutorId, 'selectedTutorId', 60),
        selectedTutorName: optionalTrimmedString(payload.selectedTutorName ?? payload.tutorName, 'selectedTutorName', 120),
        preferredDate: optionalTrimmedString(payload.preferredDate ?? payload.date, 'preferredDate', 40),
        preferredTime: optionalTrimmedString(payload.preferredTime ?? payload.time, 'preferredTime', 40),
        durationMinutes,
        source: optionalEnumValue(payload.source, LEAD_SOURCES, 'source') ?? 'web_form',
        notes: optionalTrimmedString(payload.notes, 'notes', 1000),
    };
}

export function validateUpdateLead(payload: Record<string, unknown>): UpdateLeadInput {
    const status = optionalEnumValue(payload.status, LEAD_STATUSES, 'status');
    if (!status) {
        throw new ValidationError('Valid lead status is required.');
    }
    return { status };
}
