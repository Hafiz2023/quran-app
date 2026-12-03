export const ACADEMY_COURSES = [
    'Noorani Qaida',
    'Quran Reading',
    'Tajweed',
    'Hifz-ul-Quran',
    'Tafseer',
    'Quran Translation',
    'Islamic Studies',
] as const;

export type AcademyCourse = (typeof ACADEMY_COURSES)[number];

export interface CourseCatalogItem {
    id: string;
    title: AcademyCourse;
    slug: string;
    shortDescription: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
    durationMinutes: number;
    href: string;
}

export const COURSE_CATALOG: CourseCatalogItem[] = [
    {
        id: 'noorani-qaida',
        title: 'Noorani Qaida',
        slug: 'noorani-qaida',
        shortDescription: 'Foundational Arabic alphabets, harakat, and joining rules for beginners and children.',
        level: 'Beginner',
        durationMinutes: 30,
        href: '/courses/noorani-qaida',
    },
    {
        id: 'quran-reading',
        title: 'Quran Reading',
        slug: 'quran-reading',
        shortDescription: 'Fluent Nazra recitation of the Holy Quran with verse-by-verse teacher correction.',
        level: 'All Levels',
        durationMinutes: 45,
        href: '/courses/quran-reading',
    },
    {
        id: 'tajweed',
        title: 'Tajweed',
        slug: 'tajweed',
        shortDescription: 'Master Makharij, Sifaat, Noon/Meem Sakinah, Madd, and authentic recitation rules.',
        level: 'Intermediate',
        durationMinutes: 45,
        href: '/courses/tajweed',
    },
    {
        id: 'hifz-ul-quran',
        title: 'Hifz-ul-Quran',
        slug: 'hifz-ul-quran',
        shortDescription: 'Structured Sabaq, Sabqi, and Manzil memorization methodology with certified Huffaz.',
        level: 'Advanced',
        durationMinutes: 60,
        href: '/courses/hifz',
    },
    {
        id: 'tafseer',
        title: 'Tafseer',
        slug: 'tafseer',
        shortDescription: 'Classical and contemporary exegesis exploring context of revelation and deeper meanings.',
        level: 'Intermediate',
        durationMinutes: 60,
        href: '/courses/tafseer',
    },
    {
        id: 'quran-translation',
        title: 'Quran Translation',
        slug: 'quran-translation',
        shortDescription: 'Word-for-word and idiomatic Quranic translation with essential Arabic vocabulary.',
        level: 'All Levels',
        durationMinutes: 45,
        href: '/courses/quran-translation',
    },
    {
        id: 'islamic-studies',
        title: 'Islamic Studies',
        slug: 'islamic-studies',
        shortDescription: 'Aqeedah, Fiqh, Seerah, Duas, and Islamic manners tailored for kids and adults.',
        level: 'All Levels',
        durationMinutes: 45,
        href: '/courses/islamic-studies',
    },
];

export const BOOK_CATEGORIES = [
    'Holy Quran / Quran Pak',
    'Noorani Qaida',
    'Tajweed Books',
    'Hifz-ul-Quran Books',
    'Quran Translation',
    'Tafseer Books',
    'Islamic Studies',
    'Hadith Books',
    'Arabic Learning',
    "Children's Islamic Books",
    'Other Islamic Educational Books',
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export const PLAN_CADENCES = ['Weekly', 'Monthly', 'Yearly'] as const;
export type PlanCadence = (typeof PLAN_CADENCES)[number];

export const PAYMENT_GATEWAYS = [
    'JazzCash',
    'EasyPaisa',
    'Bank Transfer',
    'Online Card',
] as const;

export type PaymentGateway = (typeof PAYMENT_GATEWAYS)[number];

export const TEACHING_LANGUAGES = [
    'English',
    'Arabic',
    'Urdu',
    'Hindi',
    'Turkish',
    'French',
    'Malay',
] as const;

export const LEARNING_LEVELS = [
    'Beginner',
    'Elementary',
    'Intermediate',
    'Advanced',
    'Hifz Revision',
] as const;

export const CLASS_TIME_SLOTS = [
    '08:00 AM',
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '02:00 PM',
    '04:00 PM',
    '06:00 PM',
    '08:00 PM',
] as const;

export const WEEKLY_TIME_SLOTS = [
    'Mon & Wed · 09:00 AM UTC',
    'Mon & Wed · 04:00 PM UTC',
    'Tue & Thu · 11:00 AM UTC',
    'Tue & Thu · 06:00 PM UTC',
    'Sat & Sun · 10:00 AM UTC',
] as const;

export const DAYS_OF_WEEK = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
] as const;

export const BOOKING_STATUSES = [
    'Confirmed',
    'Completed',
    'Student Absent',
    'Tutor Absent',
    'Cancelled',
    'Rescheduled',
    'Needs Reschedule',
    'Replaced',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export function normalizeCourseName(course?: string | null): string {
    if (!course) return 'Quran Reading';
    const trimmed = course.trim();
    const lower = trimmed.toLowerCase();
    if (lower.includes('noorani') || lower.includes('qaida')) return 'Noorani Qaida';
    if (lower.includes('hifz')) return 'Hifz-ul-Quran';
    if (lower.includes('tajweed')) return 'Tajweed';
    if (lower.includes('tafseer') || lower.includes('tafsir')) return 'Tafseer';
    if (lower.includes('translation')) return 'Quran Translation';
    if (lower.includes('islamic')) return 'Islamic Studies';
    if (lower.includes('nazra') || lower.includes('reading')) return 'Quran Reading';
    return trimmed;
}
