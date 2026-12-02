import { ValidationError } from '@/lib/errors';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function requireTrimmedString(
    value: unknown,
    fieldName: string,
    options: { min?: number; max?: number } = {}
): string {
    const { min = 1, max = 200 } = options;
    if (typeof value !== 'string') {
        throw new ValidationError(`${fieldName} must be a text string.`, { [fieldName]: 'Expected string' });
    }
    const trimmed = value.trim();
    if (trimmed.length < min) {
        throw new ValidationError(`${fieldName} is required.`, { [fieldName]: `Minimum length is ${min}` });
    }
    if (trimmed.length > max) {
        throw new ValidationError(`${fieldName} exceeds maximum length of ${max} characters.`, {
            [fieldName]: `Maximum length is ${max}`,
        });
    }
    return trimmed;
}

export function optionalTrimmedString(
    value: unknown,
    fieldName: string,
    max = 300
): string | undefined {
    if (value === undefined || value === null || value === '') {
        return undefined;
    }
    if (typeof value !== 'string') {
        throw new ValidationError(`${fieldName} must be a text string.`, { [fieldName]: 'Expected string' });
    }
    const trimmed = value.trim();
    if (trimmed.length > max) {
        throw new ValidationError(`${fieldName} exceeds maximum length of ${max} characters.`, {
            [fieldName]: `Maximum length is ${max}`,
        });
    }
    return trimmed || undefined;
}

export function requireValidEmail(value: unknown, fieldName = 'email'): string {
    const email = requireTrimmedString(value, fieldName, { min: 3, max: 254 }).toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
        throw new ValidationError(`Please provide a valid ${fieldName}.`, { [fieldName]: 'Invalid email format' });
    }
    return email;
}

export function optionalEnumValue<T extends string>(
    value: unknown,
    allowed: readonly T[],
    fieldName: string
): T | undefined {
    if (value === undefined || value === null || value === '') {
        return undefined;
    }
    if (typeof value !== 'string' || !allowed.includes(value as T)) {
        throw new ValidationError(`${fieldName} must be one of: ${allowed.join(', ')}.`, {
            [fieldName]: `Allowed values: ${allowed.join(', ')}`,
        });
    }
    return value as T;
}

export function optionalFiniteNumber(
    value: unknown,
    fieldName: string,
    options: { min?: number; max?: number } = {}
): number | undefined {
    if (value === undefined || value === null || value === '') {
        return undefined;
    }
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(num)) {
        throw new ValidationError(`${fieldName} must be a valid number.`, { [fieldName]: 'Expected finite number' });
    }
    if (options.min !== undefined && num < options.min) {
        throw new ValidationError(`${fieldName} must be at least ${options.min}.`, {
            [fieldName]: `Minimum value is ${options.min}`,
        });
    }
    if (options.max !== undefined && num > options.max) {
        throw new ValidationError(`${fieldName} must be at most ${options.max}.`, {
            [fieldName]: `Maximum value is ${options.max}`,
        });
    }
    return num;
}

export function requireStringIdArray(value: unknown, fieldName = 'ids'): string[] {
    if (!Array.isArray(value) || value.length === 0) {
        throw new ValidationError(`${fieldName} must be a non-empty array.`, { [fieldName]: 'Expected non-empty array' });
    }
    return value.map((item) => {
        if (typeof item !== 'string' && typeof item !== 'number') {
            throw new ValidationError(`All items in ${fieldName} must be valid IDs.`);
        }
        return String(item).trim();
    }).filter(Boolean);
}
