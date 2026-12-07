import { ValidationError } from '@/lib/errors';
import {
    optionalEnumValue,
    optionalFiniteNumber,
    optionalTrimmedString,
    requireTrimmedString,
} from '@/lib/validators/common';

export const VOUCHER_STATUSES = ['Paid', 'Partial', 'Pending'] as const;
export type FeeVoucherStatus = (typeof VOUCHER_STATUSES)[number];

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function validateBillingMonth(value: unknown, fallback?: string): string {
    if (value === undefined || value === null || value === '') {
        if (fallback) return fallback;
        return new Date().toISOString().slice(0, 7);
    }
    if (typeof value !== 'string' || !MONTH_PATTERN.test(value.trim())) {
        throw new ValidationError('billingMonth must be in YYYY-MM format (e.g. 2026-12).', {
            billingMonth: 'Expected YYYY-MM',
        });
    }
    return value.trim();
}

export interface CreateFeeVoucherInput {
    studentId: string;
    billingMonth: string;
    totalHours?: number;
    totalFee?: number;
    submittedFee?: number;
    signatureName?: string;
    dueDate?: string;
    notes?: string;
    billingBasis?: 'monthly' | 'hourly';
}

export function validateCreateFeeVoucherInput(
    payload: Record<string, unknown>
): CreateFeeVoucherInput {
    const studentId = requireTrimmedString(
        typeof payload.studentId === 'number' ? String(payload.studentId) : payload.studentId,
        'studentId',
        { min: 1, max: 80 }
    );
    const billingMonth = validateBillingMonth(payload.billingMonth);
    const totalHours = optionalFiniteNumber(payload.totalHours, 'totalHours', {
        min: 0,
        max: 500,
    });
    const totalFee = optionalFiniteNumber(payload.totalFee, 'totalFee', {
        min: 0,
        max: 100000,
    });
    const submittedFee = optionalFiniteNumber(payload.submittedFee, 'submittedFee', {
        min: 0,
        max: 100000,
    });
    const signatureName = optionalTrimmedString(payload.signatureName, 'signatureName', 120);
    const dueDate = optionalTrimmedString(payload.dueDate, 'dueDate', 40);
    const notes = optionalTrimmedString(payload.notes, 'notes', 500);
    const billingBasis = optionalEnumValue(
        payload.billingBasis,
        ['monthly', 'hourly'] as const,
        'billingBasis'
    );

    return {
        studentId,
        billingMonth,
        ...(totalHours !== undefined ? { totalHours } : {}),
        ...(totalFee !== undefined ? { totalFee } : {}),
        ...(submittedFee !== undefined ? { submittedFee } : {}),
        ...(signatureName ? { signatureName } : {}),
        ...(dueDate ? { dueDate } : {}),
        ...(notes ? { notes } : {}),
        ...(billingBasis ? { billingBasis } : {}),
    };
}

export interface UpdateFeeVoucherInput {
    action?: 'mark_paid' | 'update';
    submittedFee?: number;
    totalFee?: number;
    totalHours?: number;
    signatureName?: string;
    notes?: string;
    dueDate?: string;
    status?: FeeVoucherStatus;
}

export function validateUpdateFeeVoucherInput(
    payload: Record<string, unknown>
): UpdateFeeVoucherInput {
    const action = optionalEnumValue(
        payload.action,
        ['mark_paid', 'update'] as const,
        'action'
    );
    const submittedFee = optionalFiniteNumber(payload.submittedFee, 'submittedFee', {
        min: 0,
        max: 100000,
    });
    const totalFee = optionalFiniteNumber(payload.totalFee, 'totalFee', {
        min: 0,
        max: 100000,
    });
    const totalHours = optionalFiniteNumber(payload.totalHours, 'totalHours', {
        min: 0,
        max: 500,
    });
    const signatureName = optionalTrimmedString(payload.signatureName, 'signatureName', 120);
    const notes = optionalTrimmedString(payload.notes, 'notes', 500);
    const dueDate = optionalTrimmedString(payload.dueDate, 'dueDate', 40);
    const status = optionalEnumValue(payload.status, VOUCHER_STATUSES, 'status');

    return {
        ...(action ? { action } : {}),
        ...(submittedFee !== undefined ? { submittedFee } : {}),
        ...(totalFee !== undefined ? { totalFee } : {}),
        ...(totalHours !== undefined ? { totalHours } : {}),
        ...(signatureName !== undefined ? { signatureName } : {}),
        ...(notes !== undefined ? { notes } : {}),
        ...(dueDate !== undefined ? { dueDate } : {}),
        ...(status ? { status } : {}),
    };
}
