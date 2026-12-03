import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { getServerSession } from '@/lib/auth/session';
import { PLAN_CADENCES, type PlanCadence } from '@/lib/constants/academy';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { createPlan, listPlans, updatePlan } from '@/lib/services/subscriptionService';
import { optionalEnumValue, optionalFiniteNumber, optionalTrimmedString, requireTrimmedString } from '@/lib/validators/common';

export async function GET(request: Request) {
    try {
        const session = await getServerSession();
        const url = new URL(request.url);
        const includeInactive = url.searchParams.get('all') === '1' && session?.role === 'admin';
        const plans = await listPlans(includeInactive);
        return NextResponse.json({ plans });
    } catch (error) {
        return handleApiError(error, 'Failed to load subscription plans.');
    }
}

export async function POST(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const name = requireTrimmedString(payload.name, 'name', { min: 2, max: 80 });
        const code =
            optionalTrimmedString(payload.code, 'code', 40) ??
            name.toUpperCase().replace(/[^A-Z0-9]+/g, '-');
        const cadence =
            optionalEnumValue(payload.cadence, PLAN_CADENCES, 'cadence') ?? ('Monthly' as PlanCadence);
        const price = optionalFiniteNumber(payload.price, 'price', { min: 1, max: 50000 }) ?? 65;
        const creditsIncluded =
            optionalFiniteNumber(payload.creditsIncluded, 'creditsIncluded', { min: 1, max: 500 }) ?? 8;
        const classesPerWeek =
            optionalFiniteNumber(payload.classesPerWeek, 'classesPerWeek', { min: 1, max: 14 }) ?? 2;
        const sessionDurationMinutes =
            optionalFiniteNumber(payload.sessionDurationMinutes, 'sessionDurationMinutes', { min: 15, max: 180 }) ?? 45;
        const description = optionalTrimmedString(payload.description, 'description', 400) ?? '';
        const features = Array.isArray(payload.features)
            ? payload.features.filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
            : [];

        const plan = await createPlan({
            code,
            name,
            cadence,
            price,
            creditsIncluded,
            classesPerWeek,
            sessionDurationMinutes,
            description,
            features,
            isPopular: payload.isPopular === true,
            isActive: payload.isActive !== false,
        });

        return NextResponse.json({ success: true, plan }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to create subscription plan.');
    }
}

export async function PATCH(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const id = requireTrimmedString(payload.id, 'id', { min: 2, max: 80 });

        const updates: Record<string, unknown> = {};
        if ('name' in payload) updates.name = requireTrimmedString(payload.name, 'name', { min: 2, max: 80 });
        if ('cadence' in payload) updates.cadence = optionalEnumValue(payload.cadence, PLAN_CADENCES, 'cadence');
        if ('price' in payload) updates.price = optionalFiniteNumber(payload.price, 'price', { min: 1, max: 50000 });
        if ('creditsIncluded' in payload) {
            updates.creditsIncluded = optionalFiniteNumber(payload.creditsIncluded, 'creditsIncluded', { min: 1, max: 500 });
        }
        if ('classesPerWeek' in payload) {
            updates.classesPerWeek = optionalFiniteNumber(payload.classesPerWeek, 'classesPerWeek', { min: 1, max: 14 });
        }
        if ('sessionDurationMinutes' in payload) {
            updates.sessionDurationMinutes = optionalFiniteNumber(payload.sessionDurationMinutes, 'sessionDurationMinutes', { min: 15, max: 180 });
        }
        if ('description' in payload) updates.description = optionalTrimmedString(payload.description, 'description', 400) ?? '';
        if ('isPopular' in payload && typeof payload.isPopular === 'boolean') updates.isPopular = payload.isPopular;
        if ('isActive' in payload && typeof payload.isActive === 'boolean') updates.isActive = payload.isActive;

        const plan = await updatePlan(id, updates);
        return NextResponse.json({ success: true, plan });
    } catch (error) {
        return handleApiError(error, 'Failed to update subscription plan.');
    }
}
