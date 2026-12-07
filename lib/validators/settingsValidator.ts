import { PAYMENT_GATEWAYS } from '@/lib/constants/academy';
import { ValidationError } from '@/lib/errors';
import type { GatewayConfig, PlatformSettings } from '@/lib/services/settingsService';
import {
    optionalFiniteNumber,
    optionalTrimmedString,
    requireValidEmail,
} from '@/lib/validators/common';

function optionalBoolean(value: unknown, fieldName: string): boolean | undefined {
    if (value === undefined) return undefined;
    if (typeof value !== 'boolean') {
        throw new ValidationError(`${fieldName} must be true or false.`, {
            [fieldName]: 'Expected boolean',
        });
    }
    return value;
}

function validateGatewayConfig(value: unknown, gatewayName: string): GatewayConfig {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new ValidationError(`Invalid configuration for ${gatewayName}.`);
    }
    const raw = value as Record<string, unknown>;
    if (typeof raw.enabled !== 'boolean') {
        throw new ValidationError(`${gatewayName}.enabled must be true or false.`);
    }
    return {
        enabled: raw.enabled,
        accountTitle: optionalTrimmedString(raw.accountTitle, `${gatewayName}.accountTitle`, 120) ?? '',
        accountNumber: optionalTrimmedString(raw.accountNumber, `${gatewayName}.accountNumber`, 160) ?? '',
        instructions: optionalTrimmedString(raw.instructions, `${gatewayName}.instructions`, 400) ?? '',
    };
}

export function validatePlatformSettingsInput(
    payload: Record<string, unknown>
): Partial<PlatformSettings> {
    const clean: Partial<PlatformSettings> = {};

    const platformName = optionalTrimmedString(payload.platformName, 'platformName', 100);
    if (platformName !== undefined) clean.platformName = platformName;

    if (payload.supportEmail !== undefined) {
        clean.supportEmail = requireValidEmail(payload.supportEmail, 'supportEmail');
    }

    const supportPhone = optionalTrimmedString(payload.supportPhone, 'supportPhone', 40);
    if (supportPhone !== undefined) clean.supportPhone = supportPhone;

    if ('description' in payload) {
        clean.description = optionalTrimmedString(payload.description, 'description', 500) ?? '';
    }

    const cancellationWindowHours = optionalFiniteNumber(
        payload.cancellationWindowHours,
        'cancellationWindowHours',
        { min: 0, max: 168 }
    );
    if (cancellationWindowHours !== undefined) {
        clean.cancellationWindowHours = cancellationWindowHours;
    }

    const rescheduleWindowHours = optionalFiniteNumber(
        payload.rescheduleWindowHours,
        'rescheduleWindowHours',
        { min: 0, max: 168 }
    );
    if (rescheduleWindowHours !== undefined) {
        clean.rescheduleWindowHours = rescheduleWindowHours;
    }

    const absenceDeductionDollars = optionalFiniteNumber(
        payload.absenceDeductionDollars,
        'absenceDeductionDollars',
        { min: 0, max: 1000 }
    );
    if (absenceDeductionDollars !== undefined) {
        clean.absenceDeductionDollars = absenceDeductionDollars;
    }

    const maxPdfUploadMb = optionalFiniteNumber(payload.maxPdfUploadMb, 'maxPdfUploadMb', {
        min: 1,
        max: 100,
    });
    if (maxPdfUploadMb !== undefined) {
        clean.maxPdfUploadMb = maxPdfUploadMb;
    }

    const notifyNewStudent = optionalBoolean(payload.notifyNewStudent, 'notifyNewStudent');
    if (notifyNewStudent !== undefined) clean.notifyNewStudent = notifyNewStudent;

    const notifyTutorApplication = optionalBoolean(
        payload.notifyTutorApplication,
        'notifyTutorApplication'
    );
    if (notifyTutorApplication !== undefined) {
        clean.notifyTutorApplication = notifyTutorApplication;
    }

    const weeklyReportsEnabled = optionalBoolean(
        payload.weeklyReportsEnabled,
        'weeklyReportsEnabled'
    );
    if (weeklyReportsEnabled !== undefined) {
        clean.weeklyReportsEnabled = weeklyReportsEnabled;
    }

    if (payload.gateways !== undefined) {
        if (!payload.gateways || typeof payload.gateways !== 'object' || Array.isArray(payload.gateways)) {
            throw new ValidationError('gateways must be an object.');
        }
        const rawGateways = payload.gateways as Record<string, unknown>;
        const validatedGateways: Partial<PlatformSettings['gateways']> = {};
        for (const gw of PAYMENT_GATEWAYS) {
            if (gw in rawGateways && rawGateways[gw] !== undefined) {
                validatedGateways[gw] = validateGatewayConfig(rawGateways[gw], gw);
            }
        }
        clean.gateways = validatedGateways as PlatformSettings['gateways'];
    }

    if (Object.keys(clean).length === 0) {
        throw new ValidationError('At least one valid settings field must be provided.');
    }

    return clean;
}
