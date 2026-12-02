import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { ForbiddenError, handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import {
    listBookingsForStudent,
    listBookingsForTutor,
} from '@/lib/services/communicationService';
import { listLeadsForUser } from '@/lib/services/leadService';
import {
    findStudentByEmail,
    upsertStudentAssignmentByEmail,
} from '@/lib/services/studentService';
import {
    findTutorByEmail,
    listPublicTutors,
} from '@/lib/services/tutorService';
import { optionalTrimmedString } from '@/lib/validators/common';

export async function GET() {
    try {
        const session = await requireSession();

        if (session.role === 'admin') {
            return NextResponse.json({
                role: 'admin',
                user: session,
                redirectTo: '/admin',
            });
        }

        if (session.role === 'student') {
            const [studentProfile, bookings, leads, availableTutors] = await Promise.all([
                findStudentByEmail(session.email),
                listBookingsForStudent(session.email),
                listLeadsForUser(session.email),
                listPublicTutors(),
            ]);

            // Never return fee analytics, other students, or tutor salaries to a student.
            return NextResponse.json({
                role: 'student',
                user: session,
                schedule: {
                    assignedTutorId: studentProfile?.assignedTutorId ?? bookings[0]?.tutorId ?? null,
                    assignedTutorName: studentProfile?.assignedTutorName ?? bookings[0]?.tutorName ?? null,
                    preferredTimeSlot:
                        studentProfile?.preferredTimeSlot ??
                        (bookings[0] ? `${bookings[0].date} · ${bookings[0].time}` : null),
                    course: studentProfile?.course ?? bookings[0]?.course ?? 'Not Assigned',
                    durationMinutes: studentProfile?.durationMinutes ?? bookings[0]?.durationMinutes ?? 60,
                    status: studentProfile?.status ?? 'Active',
                },
                bookings,
                leads,
                availableTutors,
            });
        }

        // Tutor isolated view
        const tutorProfile = await findTutorByEmail(session.email);
        const [bookings, leads] = await Promise.all([
            tutorProfile
                ? listBookingsForTutor(String(tutorProfile.id), tutorProfile.name)
                : Promise.resolve([]),
            listLeadsForUser(session.email),
        ]);

        return NextResponse.json({
            role: 'tutor',
            user: session,
            tutorProfile: tutorProfile
                ? {
                      id: tutorProfile.id,
                      serialNumber: tutorProfile.serialNumber,
                      name: tutorProfile.name,
                      country: tutorProfile.country,
                      courses: tutorProfile.courses,
                      status: tutorProfile.status,
                      inviteStatus: tutorProfile.inviteStatus,
                      hoursWorked: tutorProfile.hoursWorked,
                      students: tutorProfile.students,
                  }
                : null,
            bookings,
            leads,
        });
    } catch (error) {
        return handleApiError(error, 'Failed to load dashboard.');
    }
}

export async function PUT(request: Request) {
    try {
        const session = await requireSession();
        if (session.role !== 'student') {
            throw new ForbiddenError('Only students can update their selected tutor and time slot.');
        }

        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const tutorId = optionalTrimmedString(payload.tutorId, 'tutorId', 60);
        const preferredTimeSlot = optionalTrimmedString(payload.preferredTimeSlot, 'preferredTimeSlot', 80);
        const course = optionalTrimmedString(payload.course, 'course', 80);

        if (!tutorId && !preferredTimeSlot && !course) {
            throw new ValidationError('Select a tutor, time slot, or course to update.');
        }

        let tutorName: string | undefined;
        if (tutorId) {
            const tutors = await listPublicTutors();
            const selected = tutors.find((t) => String(t.id) === tutorId);
            if (!selected) {
                throw new ValidationError('Selected tutor is not available.');
            }
            tutorName = selected.name;
        }

        const updated = await upsertStudentAssignmentByEmail(session.email, {
            name: session.name,
            course,
            assignedTutorId: tutorId,
            assignedTutorName: tutorName,
            preferredTimeSlot,
        });

        return NextResponse.json({
            success: true,
            schedule: {
                assignedTutorId: updated.assignedTutorId ?? null,
                assignedTutorName: updated.assignedTutorName ?? null,
                preferredTimeSlot: updated.preferredTimeSlot ?? null,
                course: updated.course,
                durationMinutes: updated.durationMinutes ?? 60,
                status: updated.status,
            },
        });
    } catch (error) {
        return handleApiError(error, 'Failed to update schedule selection.');
    }
}
