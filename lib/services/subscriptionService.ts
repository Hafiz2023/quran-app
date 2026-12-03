import type { PlanCadence } from '@/lib/constants/academy';
import { NotFoundError, ValidationError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { upsertStudentAssignmentByEmail } from './studentService';

export interface SubscriptionPlanRecord {
    id: string;
    code: string;
    name: string;
    cadence: PlanCadence;
    price: number;
    creditsIncluded: number;
    classesPerWeek: number;
    sessionDurationMinutes: number;
    description: string;
    features: string[];
    isPopular: boolean;
    isActive: boolean;
    createdAt: string;
}

export interface StudentSubscriptionRecord {
    id: string;
    studentEmail: string;
    studentName: string;
    planId: string;
    planName: string;
    cadence: PlanCadence;
    course: string;
    price: number;
    totalCredits: number;
    remainingCredits: number;
    classesPerWeek: number;
    status: 'Active' | 'Pending Payment' | 'Expired' | 'Cancelled';
    startsAt: string;
    expiresAt: string;
    createdAt: string;
}

const planRepo = new JsonRepository<SubscriptionPlanRecord>('subscription_plans.json');
const subscriptionRepo = new JsonRepository<StudentSubscriptionRecord>('subscriptions.json');

const SEED_PLANS: SubscriptionPlanRecord[] = [
    {
        id: 'plan_weekly_starter',
        code: 'WEEKLY-STARTER',
        name: 'Weekly Starter',
        cadence: 'Weekly',
        price: 18,
        creditsIncluded: 2,
        classesPerWeek: 2,
        sessionDurationMinutes: 45,
        description: 'Flexible weekly plan for steady Quran reading and Tajweed practice.',
        features: ['2 live 1-on-1 classes per week', '45 mins per session', 'Free Qaida & Tajweed PDF access', 'Smart tutor replacement guarantee'],
        isPopular: false,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
        id: 'plan_monthly_standard',
        code: 'MONTHLY-STANDARD',
        name: 'Monthly Standard',
        cadence: 'Monthly',
        price: 65,
        creditsIncluded: 8,
        classesPerWeek: 2,
        sessionDurationMinutes: 45,
        description: 'Our most popular monthly plan for Tajweed, Nazra, and Islamic Studies.',
        features: ['8 classes per month (2/week)', '45 mins per session', 'Full Islamic PDF Library access', 'Weekly progress & attendance reports'],
        isPopular: true,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
        id: 'plan_monthly_hifz',
        code: 'MONTHLY-HIFZ',
        name: 'Monthly Hifz Intensive',
        cadence: 'Monthly',
        price: 115,
        creditsIncluded: 16,
        classesPerWeek: 4,
        sessionDurationMinutes: 60,
        description: 'High-frequency memorization and Tafseer track with senior Ijazah tutors.',
        features: ['16 classes per month (4/week)', '60 mins per session', 'Senior Huffaz & Ijazah tutors', 'Downloadable Hifz & Tafseer PDFs'],
        isPopular: false,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
        id: 'plan_yearly_scholar',
        code: 'YEARLY-SCHOLAR',
        name: 'Yearly Scholar',
        cadence: 'Yearly',
        price: 620,
        creditsIncluded: 104,
        classesPerWeek: 2,
        sessionDurationMinutes: 60,
        description: 'Best-value annual commitment with 20% savings and unlimited PDF Book Store access.',
        features: ['104 classes per year (2/week)', '60 mins per session', 'All Paid & Free PDF Books unlocked', 'Priority tutor matching & support'],
        isPopular: false,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
    },
];

export async function ensureSeedPlans(): Promise<SubscriptionPlanRecord[]> {
    const existing = await planRepo.readAll();
    if (existing.length > 0) return existing;
    await planRepo.writeAll(SEED_PLANS);
    return SEED_PLANS;
}

export async function listPlans(includeInactive = false): Promise<SubscriptionPlanRecord[]> {
    const plans = await ensureSeedPlans();
    return includeInactive ? plans : plans.filter((p) => p.isActive);
}

export async function getPlanById(id: string): Promise<SubscriptionPlanRecord> {
    const plans = await ensureSeedPlans();
    const found = plans.find((p) => p.id === id || p.code === id || p.name.toLowerCase() === id.toLowerCase());
    if (!found) {
        throw new NotFoundError('Subscription plan not found.');
    }
    return found;
}

export async function createPlan(input: Omit<SubscriptionPlanRecord, 'id' | 'createdAt'>): Promise<SubscriptionPlanRecord> {
    const plans = await ensureSeedPlans();
    const record: SubscriptionPlanRecord = {
        ...input,
        id: `plan_${Date.now()}`,
        createdAt: new Date().toISOString(),
    };
    await planRepo.writeAll([record, ...plans]);
    return record;
}

export async function updatePlan(
    id: string,
    updates: Partial<Omit<SubscriptionPlanRecord, 'id' | 'createdAt'>>
): Promise<SubscriptionPlanRecord> {
    const plans = await ensureSeedPlans();
    const index = plans.findIndex((p) => p.id === id);
    if (index === -1) {
        throw new NotFoundError('Subscription plan not found.');
    }
    const updated: SubscriptionPlanRecord = {
        ...plans[index],
        ...updates,
    };
    plans[index] = updated;
    await planRepo.writeAll(plans);
    return updated;
}

export function computeExpiryDate(cadence: PlanCadence, from = new Date()): string {
    const d = new Date(from.getTime());
    if (cadence === 'Weekly') d.setUTCDate(d.getUTCDate() + 7);
    else if (cadence === 'Monthly') d.setUTCMonth(d.getUTCMonth() + 1);
    else d.setUTCFullYear(d.getUTCFullYear() + 1);
    return d.toISOString();
}

export async function listAllSubscriptions(): Promise<StudentSubscriptionRecord[]> {
    const items = await subscriptionRepo.readAll();
    const now = Date.now();
    return items.map((sub) => {
        if (sub.status === 'Active' && Date.parse(sub.expiresAt) < now) {
            return { ...sub, status: 'Expired' };
        }
        return sub;
    });
}

export async function listSubscriptionsForStudent(email: string): Promise<StudentSubscriptionRecord[]> {
    const normalized = email.toLowerCase().trim();
    const subs = await listAllSubscriptions();
    return subs.filter((s) => s.studentEmail.toLowerCase() === normalized);
}

export async function getActiveSubscriptionForStudent(email: string): Promise<StudentSubscriptionRecord | null> {
    const subs = await listSubscriptionsForStudent(email);
    return subs.find((s) => s.status === 'Active') ?? null;
}

export async function createSubscriptionRecord(input: {
    studentEmail: string;
    studentName: string;
    plan: SubscriptionPlanRecord;
    course: string;
    status: StudentSubscriptionRecord['status'];
}): Promise<StudentSubscriptionRecord> {
    const all = await subscriptionRepo.readAll();
    const now = new Date();
    const record: StudentSubscriptionRecord = {
        id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentEmail: input.studentEmail.toLowerCase().trim(),
        studentName: input.studentName,
        planId: input.plan.id,
        planName: input.plan.name,
        cadence: input.plan.cadence,
        course: input.course,
        price: input.plan.price,
        totalCredits: input.plan.creditsIncluded,
        remainingCredits: input.status === 'Active' ? input.plan.creditsIncluded : 0,
        classesPerWeek: input.plan.classesPerWeek,
        status: input.status,
        startsAt: now.toISOString(),
        expiresAt: computeExpiryDate(input.plan.cadence, now),
        createdAt: now.toISOString(),
    };

    const updated = all.map((s) =>
        s.studentEmail.toLowerCase() === record.studentEmail && s.status === 'Active' && input.status === 'Active'
            ? { ...s, status: 'Expired' as const }
            : s
    );

    await subscriptionRepo.writeAll([record, ...updated]);

    if (input.status === 'Active') {
        await upsertStudentAssignmentByEmail(record.studentEmail, {
            name: record.studentName,
            course: record.course,
            feeAmount: record.price,
            feeStatus: 'Paid',
            remainingCredits: record.remainingCredits,
            weeklyClassCount: record.classesPerWeek,
            durationMinutes: input.plan.sessionDurationMinutes,
        });
    }

    return record;
}

export async function activateSubscriptionById(id: string): Promise<StudentSubscriptionRecord> {
    const all = await subscriptionRepo.readAll();
    const idx = all.findIndex((s) => s.id === id);
    if (idx === -1) {
        throw new NotFoundError('Subscription not found.');
    }
    const target = all[idx];
    const now = new Date();
    const plan = await getPlanById(target.planId).catch(() => null);
    const credits = plan?.creditsIncluded ?? target.totalCredits;
    const activated: StudentSubscriptionRecord = {
        ...target,
        status: 'Active',
        remainingCredits: credits,
        startsAt: now.toISOString(),
        expiresAt: computeExpiryDate(target.cadence, now),
    };

    const next = all.map((s, i) => {
        if (i === idx) return activated;
        if (s.studentEmail.toLowerCase() === activated.studentEmail.toLowerCase() && s.status === 'Active') {
            return { ...s, status: 'Expired' as const };
        }
        return s;
    });

    await subscriptionRepo.writeAll(next);

    await upsertStudentAssignmentByEmail(activated.studentEmail, {
        name: activated.studentName,
        course: activated.course,
        feeAmount: activated.price,
        feeStatus: 'Paid',
        remainingCredits: activated.remainingCredits,
        weeklyClassCount: activated.classesPerWeek,
        durationMinutes: plan?.sessionDurationMinutes ?? 45,
    });

    return activated;
}

export async function adjustSubscriptionCredits(
    email: string,
    delta: number
): Promise<StudentSubscriptionRecord | null> {
    const all = await subscriptionRepo.readAll();
    const normalized = email.toLowerCase().trim();
    const idx = all.findIndex((s) => s.studentEmail.toLowerCase() === normalized && s.status === 'Active');
    if (idx === -1) return null;

    const current = all[idx];
    const nextCredits = current.remainingCredits + delta;
    if (nextCredits < 0) {
        throw new ValidationError('No remaining class credits on your active subscription.');
    }
    const updated: StudentSubscriptionRecord = {
        ...current,
        remainingCredits: nextCredits,
    };
    all[idx] = updated;
    await subscriptionRepo.writeAll(all);
    return updated;
}
