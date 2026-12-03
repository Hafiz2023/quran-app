import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { ForbiddenError, handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import {
    listBookingsForStudent,
    listBookingsForTutor,
} from '@/lib/services/communicationService';
import { listLeadsForUser } from '@/lib/services/leadService';
import { listNotificationsForUser } from '@/lib/services/notificationService';
import { listPaymentsForStudent } from '@/lib/services/paymentService';
import { listReplacementHistory, listTutorLeaves } from '@/lib/services/replacementService';
import { getSalaryOverview } from '@/lib/services/salaryService';
import { getPlatformSettings } from '@/lib/services/settingsService';
import {
    findStudentByEmail,
    listStudents,
    upsertStudentAssignmentByEmail,
} from '@/lib/services/studentService';
import {
    getActiveSubscriptionForStudent,
    listPlans,
    listSubscriptionsForStudent,
} from '@/lib/services/subscriptionService';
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

        const notifications = await listNotificationsForUser(session.email, session.role);

        if (session.role === 'student') {
            const [
                studentProfile,
                bookings,
                leads,
                availableTutors,
                plans,
                subscriptions,
                activeSubscription,
                payments,
                replacements,
                settings,
            ] = await Promise.all([
                findStudentByEmail(session.email),
                listBookingsForStudent(session.email),
                listLeadsForUser(session.email),
                listPublicTutors(),
                listPlans(false),
                listSubscriptionsForStudent(session.email),
                getActiveSubscriptionForStudent(session.email),
                listPaymentsForStudent(session.email),
                listReplacementHistory(),
                getPlatformSettings(),
            ]);

            const completedCount = bookings.filter((b) => b.status === 'Completed').length;
            const totalAttendedOrScheduled = bookings.filter((b) => b.status !== 'Cancelled').length;
            const attendanceRate =
                totalAttendedOrScheduled > 0
                    ? Math.round((completedCount / totalAttendedOrScheduled) * 100)
                    : 100;

            return NextResponse.json({
                role: 'student',
                user: session,
                studentProfile,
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
                attendanceStats: {
                    completedCount,
                    upcomingCount: bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Rescheduled').length,
                    missedCount: bookings.filter((b) => b.status === 'Student Absent').length,
                    needsRescheduleCount: bookings.filter((b) => b.status === 'Needs Reschedule').length,
                    attendanceRate,
                },
                activeSubscription,
                subscriptions,
                plans,
                payments,
                gateways: settings.gateways,
                policy: {
                    cancellationWindowHours: settings.cancellationWindowHours,
                    rescheduleWindowHours: settings.rescheduleWindowHours,
                },
                replacements: replacements.filter(
                    (r) => r.studentEmail.toLowerCase() === session.email.toLowerCase()
                ),
                bookings,
                leads,
                availableTutors,
                notifications,
            });
        }

        // Tutor isolated view
        const tutorProfile = await findTutorByEmail(session.email);
        const [bookings, leads, salaryOverview, leaves, replacements, allStudents] = await Promise.all([
            tutorProfile
                ? listBookingsForTutor(String(tutorProfile.id), tutorProfile.name)
                : Promise.resolve([]),
            listLeadsForUser(session.email),
            getSalaryOverview(session.email),
            listTutorLeaves(session.email),
            listReplacementHistory(),
            listStudents(),
        ]);

        const tutorIdStr = tutorProfile ? String(tutorProfile.id) : '';
        const assignedStudents = allStudents.filter(
            (s) =>
                (s.assignedTutorId && String(s.assignedTutorId) === tutorIdStr) ||
                bookings.some((b) => b.email.toLowerCase() === s.email.toLowerCase())
        );

        return NextResponse.json({
            role: 'tutor',
            user: session,
            tutorProfile,
            assignedStudents: assignedStudents.map((s) => ({
                id: s.id,
                serialNumber: s.serialNumber,
                name: s.name,
                email: s.email,
                course: s.course,
                learningLevel: s.learningLevel,
                progress: s.progress,
                progressPercent: s.progressPercent,
                preferredTimeSlot: s.preferredTimeSlot,
            })),
            salary: {
                metrics: salaryOverview.calculations[0] ?? null,
                deductions: salaryOverview.deductions,
                payouts: salaryOverview.payouts,
                disputes: salaryOverview.disputes,
            },
            leaves,
            replacements: replacements.filter(
                (r) => r.originalTutorId === tutorIdStr || r.replacementTutorId === tutorIdStr
            ),
            bookings,
            leads,
            notifications,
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
