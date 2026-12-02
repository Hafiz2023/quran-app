import { ValidationError } from '@/lib/errors';
import {
    optionalTrimmedString,
    requireTrimmedString,
    requireValidEmail,
} from './common';

export const SIGNUP_ROLES = ['student', 'tutor'] as const;
export type SignupRole = (typeof SIGNUP_ROLES)[number];

export interface LoginInput {
    email: string;
    password: string;
}

export interface SignupInput {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: SignupRole;
    roleConfirmed: true;
    course?: string;
    country?: string;
    preferredTimeSlot?: string;
    selectedTutorId?: string;
}

export function validateLoginInput(payload: Record<string, unknown>): LoginInput {
    const email = requireValidEmail(payload.email, 'email');
    const password = requireTrimmedString(payload.password, 'password', { min: 6, max: 128 });
    return { email, password };
}

export function validateSignupInput(payload: Record<string, unknown>): SignupInput {
    const firstName = requireTrimmedString(payload.firstName, 'firstName', { min: 1, max: 60 });
    const lastName = requireTrimmedString(payload.lastName, 'lastName', { min: 1, max: 60 });
    const email = requireValidEmail(payload.email, 'email');
    const password = requireTrimmedString(payload.password, 'password', { min: 8, max: 128 });

    if (payload.role !== 'student' && payload.role !== 'tutor') {
        throw new ValidationError('Please select whether you are a Student or a Tutor.', {
            role: 'Must be student or tutor',
        });
    }

    if (payload.roleConfirmed !== true) {
        throw new ValidationError(
            `Please explicitly confirm that you are registering as a ${payload.role}.`,
            { roleConfirmed: 'Explicit role confirmation is required' }
        );
    }

    return {
        firstName,
        lastName,
        email,
        password,
        role: payload.role,
        roleConfirmed: true,
        course: optionalTrimmedString(payload.course, 'course', 80),
        country: optionalTrimmedString(payload.country, 'country', 80),
        preferredTimeSlot: optionalTrimmedString(payload.preferredTimeSlot, 'preferredTimeSlot', 80),
        selectedTutorId: optionalTrimmedString(payload.selectedTutorId, 'selectedTutorId', 60),
    };
}
