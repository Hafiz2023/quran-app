import { ValidationError } from '@/lib/errors';
import {
    optionalFiniteNumber,
    optionalTrimmedString,
    requireTrimmedString,
    requireValidEmail,
} from './common';

export interface CreateMessageInput {
    sender: string;
    email: string;
    subject: string;
    fullMessage: string;
    phone?: string;
    address?: string;
    submittedRole?: 'student' | 'tutor';
    roleConfirmed?: boolean;
}

export interface CreateBookingInput {
    studentName: string;
    email: string;
    phone: string;
    course: string;
    plan: string;
    planId?: string;
    date: string;
    time: string;
    tutorId?: string;
    tutorName?: string;
    durationMinutes: number;
    submittedRole: 'student' | 'tutor';
    roleConfirmed: true;
}

export function validateCreateMessage(payload: Record<string, unknown>): CreateMessageInput {
    const sender = requireTrimmedString(payload.sender, 'sender', { min: 2, max: 120 });
    const email = requireValidEmail(payload.email, 'email');
    const subject = requireTrimmedString(payload.subject, 'subject', { min: 2, max: 200 });
    const messageBody = payload.fullMessage ?? payload.message ?? payload.preview;
    const fullMessage = requireTrimmedString(messageBody, 'fullMessage', { min: 1, max: 4000 });

    const submittedRole =
        payload.submittedRole === 'student' || payload.submittedRole === 'tutor'
            ? payload.submittedRole
            : undefined;

    return {
        sender,
        email,
        subject,
        fullMessage,
        phone: optionalTrimmedString(payload.phone, 'phone', 30),
        address: optionalTrimmedString(payload.address, 'address', 300),
        submittedRole,
        roleConfirmed: payload.roleConfirmed === true,
    };
}

export function validateCreateBooking(payload: Record<string, unknown>): CreateBookingInput {
    const rawRole = payload.submittedRole ?? payload.role ?? 'student';
    if (rawRole !== 'student' && rawRole !== 'tutor') {
        throw new ValidationError('Role must be student or tutor.');
    }

    if (payload.roleConfirmed !== true) {
        throw new ValidationError('Please confirm your role before completing the booking.', {
            roleConfirmed: 'Explicit role confirmation is required',
        });
    }

    return {
        studentName: requireTrimmedString(payload.studentName, 'studentName', { min: 2, max: 120 }),
        email: requireValidEmail(payload.email, 'email'),
        phone: requireTrimmedString(payload.phone, 'phone', { min: 5, max: 30 }),
        course: optionalTrimmedString(payload.course, 'course', 80) ?? 'Quran Reading',
        plan: optionalTrimmedString(payload.plan, 'plan', 80) ?? 'Free Trial',
        planId: optionalTrimmedString(payload.planId, 'planId', 80),
        date: requireTrimmedString(payload.date, 'date', { min: 4, max: 40 }),
        time: requireTrimmedString(payload.time, 'time', { min: 2, max: 40 }),
        tutorId: optionalTrimmedString(payload.tutorId, 'tutorId', 60),
        tutorName: optionalTrimmedString(payload.tutorName, 'tutorName', 120),
        durationMinutes:
            optionalFiniteNumber(payload.durationMinutes, 'durationMinutes', { min: 15, max: 180 }) ?? 60,
        submittedRole: rawRole,
        roleConfirmed: true,
    };
}

export function validateNewsletterInput(payload: Record<string, unknown>): { email: string } {
    return {
        email: requireValidEmail(payload.email, 'email'),
    };
}
