const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/**
 * Formats a date string or Date as `DD MMM YYYY` (e.g. `05 Oct 2022`)
 * in UTC to prevent regional MM/DD vs DD/MM confusion.
 */
export function formatAbbreviatedDate(value: string | Date | number | undefined | null): string {
    if (value === undefined || value === null || value === '') return '—';

    const parsed = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return typeof value === 'string' ? value : '—';
    }

    const day = String(parsed.getUTCDate()).padStart(2, '0');
    const month = MONTHS[parsed.getUTCMonth()];
    const year = parsed.getUTCFullYear();
    return `${day} ${month} ${year}`;
}

/**
 * Returns today's UTC date formatted as `DD MMM YYYY`.
 */
export function getCurrentAbbreviatedDate(): string {
    return formatAbbreviatedDate(new Date());
}
