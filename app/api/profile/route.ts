import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { handleApiError, NotFoundError, parseJsonBody } from '@/lib/errors';
import { findStudentByEmail, upsertStudentAssignmentByEmail } from '@/lib/services/studentService';
import { findTutorByEmail, updateTutor } from '@/lib/services/tutorService';
import { optionalFiniteNumber, optionalTrimmedString } from '@/lib/validators/common';

export async function GET() {
    try {
        const session = await requireSession();
        if (session.role === 'student') {
            const student = await findStudentByEmail(session.email);
            return NextResponse.json({ role: 'student', profile: student });
        }
        if (session.role === 'tutor') {
            const tutor = await findTutorByEmail(session.email);
            return NextResponse.json({ role: 'tutor', profile: tutor });
        }
        return NextResponse.json({ role: 'admin', profile: session });
    } catch (error) {
        return handleApiError(error, 'Failed to load profile.');
    }
}

export async function PATCH(request: Request) {
    try {
        const session = await requireSession();
        const payload = await parseJsonBody<Record<string, unknown>>(request);

        if (session.role === 'student') {
            const updated = await upsertStudentAssignmentByEmail(session.email, {
                name: optionalTrimmedString(payload.name, 'name', 120) ?? session.name,
                phoneNumber: optionalTrimmedString(payload.phoneNumber, 'phoneNumber', 30),
                country: optionalTrimmedString(payload.country, 'country', 80),
                timezone: optionalTrimmedString(payload.timezone, 'timezone', 60),
                preferredLanguage: optionalTrimmedString(payload.preferredLanguage, 'preferredLanguage', 60),
                learningLevel: optionalTrimmedString(payload.learningLevel, 'learningLevel', 60),
                course: optionalTrimmedString(payload.course, 'course', 80),
            });
            return NextResponse.json({ success: true, profile: updated });
        }

        if (session.role === 'tutor') {
            const tutor = await findTutorByEmail(session.email);
            if (!tutor) {
                throw new NotFoundError('Tutor profile not found.');
            }
            const updates: Record<string, unknown> = {};
            const name = optionalTrimmedString(payload.name, 'name', 120);
            const country = optionalTrimmedString(payload.country, 'country', 80);
            const phoneNumber = optionalTrimmedString(payload.phoneNumber, 'phoneNumber', 30);
            const qualifications = optionalTrimmedString(payload.qualifications, 'qualifications', 300);
            const certificateTitle = optionalTrimmedString(payload.certificateTitle, 'certificateTitle', 200);
            const bio = optionalTrimmedString(payload.bio, 'bio', 1000);
            const experienceYears = optionalFiniteNumber(payload.experienceYears, 'experienceYears', { min: 0, max: 60 });

            if (name) updates.name = name;
            if (country) updates.country = country;
            if (phoneNumber) updates.phoneNumber = phoneNumber;
            if (qualifications) updates.qualifications = qualifications;
            if (certificateTitle) updates.certificateTitle = certificateTitle;
            if (bio) updates.bio = bio;
            if (experienceYears !== undefined) updates.experienceYears = experienceYears;
            if (typeof payload.isAvailable === 'boolean') updates.isAvailable = payload.isAvailable;
            if (Array.isArray(payload.subjects)) {
                updates.subjects = payload.subjects.filter((s): s is string => typeof s === 'string' && s.trim().length > 0);
            }
            if (Array.isArray(payload.languages)) {
                updates.languages = payload.languages.filter((s): s is string => typeof s === 'string' && s.trim().length > 0);
            }
            if (Array.isArray(payload.availabilitySlots)) {
                updates.availabilitySlots = payload.availabilitySlots.filter((s): s is string => typeof s === 'string' && s.trim().length > 0);
            }

            const updated = await updateTutor(String(tutor.id), updates);
            return NextResponse.json({ success: true, profile: updated });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to update profile.');
    }
}
