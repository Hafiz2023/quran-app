import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { promises as fs } from 'node:fs';
import path from 'node:path';

import {
    createBooking,
    cancelBookingByActor,
    markBookingAttendance,
    listBookings,
} from '../lib/services/communicationService';
import {
    findBestMatchingTutor,
    replaceTutorForBooking,
    listReplacementHistory,
} from '../lib/services/replacementService';
import {
    applyTutorDeduction,
    computeTutorSalaryMetrics,
    resolveSalaryDispute,
    submitSalaryDispute,
} from '../lib/services/salaryService';
import {
    submitPayment,
    verifyOrUpdatePayment,
} from '../lib/services/paymentService';
import { getActiveSubscriptionForStudent } from '../lib/services/subscriptionService';
import {
    canUserAccessBook,
    ensureSeedBooks,
} from '../lib/services/bookService';
import { validatePdfUpload } from '../lib/services/uploadService';
import { listTutors } from '../lib/services/tutorService';

const DATA_DIR = path.join(process.cwd(), 'data');
const FILES_TO_BACKUP = [
    'bookings.json',
    'leads.json',
    'students.json',
    'tutors.json',
    'subscriptions.json',
    'payments.json',
    'replacement_history.json',
    'salary_deductions.json',
    'salary_disputes.json',
    'notifications.json',
    'audit_logs.json',
    'books.json',
    'book_activity.json',
];

const snapshots = new Map<string, string | null>();

before(async () => {
    for (const file of FILES_TO_BACKUP) {
        const full = path.join(DATA_DIR, file);
        try {
            snapshots.set(file, await fs.readFile(full, 'utf8'));
        } catch {
            snapshots.set(file, null);
        }
    }
});

after(async () => {
    for (const [file, content] of snapshots.entries()) {
        const full = path.join(DATA_DIR, file);
        if (content === null) {
            await fs.unlink(full).catch(() => undefined);
        } else {
            await fs.writeFile(full, content, 'utf8');
        }
    }
});

describe('Online Quran Academy Core System', () => {
    it('prevents double booking and auto-assigns best matching verified tutor', async () => {
        const uniqueDate = '29 Dec 2026';
        const uniqueTime = '10:00 AM';
        const email = `test.student.${Date.now()}@qutor.com`;

        const { booking } = await createBooking({
            studentName: 'Test Learner',
            email,
            phone: '+923001112233',
            course: 'Tajweed',
            plan: 'Free Trial',
            date: uniqueDate,
            time: uniqueTime,
            tutorId: 'auto',
            durationMinutes: 45,
            submittedRole: 'student',
            roleConfirmed: true,
        });

        assert.ok(booking.bookingRef.startsWith('BK-'));
        assert.ok(booking.tutorId, 'Auto-assign should select an active tutor');

        // Student double-booking same date & time must be rejected
        await assert.rejects(
            async () => {
                await createBooking({
                    studentName: 'Test Learner',
                    email,
                    phone: '+923001112233',
                    course: 'Noorani Qaida',
                    plan: 'Free Trial',
                    date: uniqueDate,
                    time: uniqueTime,
                    tutorId: 'auto',
                    durationMinutes: 45,
                    submittedRole: 'student',
                    roleConfirmed: true,
                });
            },
            (err: Error) => err.message.includes('already have a confirmed class')
        );
    });

    it('replaces unavailable tutor automatically while preserving paid class credits', async () => {
        const email = `rep.student.${Date.now()}@qutor.com`;
        const { booking } = await createBooking({
            studentName: 'Replacement Student',
            email,
            phone: '+923002223344',
            course: 'Tajweed',
            plan: 'Free Trial',
            date: '30 Dec 2026',
            time: '02:00 PM',
            tutorId: '1',
            tutorName: 'Sheikh Ahmed',
            durationMinutes: 45,
            submittedRole: 'student',
            roleConfirmed: true,
        });

        const match = await findBestMatchingTutor({
            course: 'Tajweed',
            date: '30 Dec 2026',
            time: '02:00 PM',
            excludeTutorIds: ['1'],
        });
        assert.ok(match, 'Should find another matching Tajweed tutor');

        const result = await replaceTutorForBooking({
            bookingId: booking.id,
            reason: 'Tutor medical leave',
            actorEmail: 'ahmed@qutor.com',
        });

        assert.equal(result.outcome, 'Replaced');
        assert.notEqual(result.replacementRecord.replacementTutorId, '1');
        assert.equal(result.replacementRecord.creditsPreserved, true);

        const history = await listReplacementHistory();
        assert.ok(history.some((r) => r.bookingRef === booking.bookingRef));
    });

    it('calculates tutor salary from verified completed classes only and resolves disputes', async () => {
        const tutors = await listTutors();
        const tutor = tutors[0];
        assert.ok(tutor);

        const { booking } = await createBooking({
            studentName: 'Salary Check Student',
            email: `sal.student.${Date.now()}@qutor.com`,
            phone: '+923003334455',
            course: 'Quran Reading',
            plan: 'Free Trial',
            date: '31 Dec 2026',
            time: '11:00 AM',
            tutorId: String(tutor.id),
            durationMinutes: 60,
            submittedRole: 'student',
            roleConfirmed: true,
        });

        const beforeCompleted = computeTutorSalaryMetrics(tutor, await listBookings(), []);

        await markBookingAttendance({
            bookingId: booking.id,
            status: 'Completed',
            actorEmail: tutor.email,
            actorRole: 'tutor',
            lessonNotes: 'Completed Surah Al-Mulk verses 1-15',
        });

        // Cancelled booking must NOT count toward completed classes
        const { booking: cancelledBooking } = await createBooking({
            studentName: 'Cancelled Student',
            email: `cancel.student.${Date.now()}@qutor.com`,
            phone: '+923003334456',
            course: 'Quran Reading',
            plan: 'Free Trial',
            date: '31 Dec 2026',
            time: '08:00 AM',
            tutorId: String(tutor.id),
            durationMinutes: 60,
            submittedRole: 'student',
            roleConfirmed: true,
        });
        await cancelBookingByActor({
            bookingId: cancelledBooking.id,
            actorEmail: 'admin@qutor.com',
            actorRole: 'admin',
        });

        const deduction = await applyTutorDeduction({
            tutorId: String(tutor.id),
            amount: 10,
            reason: 'Test deduction',
            actorEmail: 'admin@qutor.com',
        });

        const afterCompleted = computeTutorSalaryMetrics(tutor, await listBookings(), [deduction]);
        assert.equal(
            afterCompleted.verifiedCompletedClasses,
            beforeCompleted.verifiedCompletedClasses + 1
        );
        assert.equal(afterCompleted.totalDeductions, 10);

        const dispute = await submitSalaryDispute({
            tutorEmail: tutor.email,
            disputeType: 'Salary Deduction',
            referenceId: deduction.id,
            reason: 'Network outage reported in advance',
        });
        const resolved = await resolveSalaryDispute({
            disputeId: dispute.id,
            decision: 'Approved',
            adminNotes: 'Verified support ticket',
            actorEmail: 'admin@qutor.com',
        });
        assert.equal(resolved.status, 'Approved');
    });

    it('auto-activates student subscription and credits when JazzCash payment is confirmed', async () => {
        const email = `pay.student.${Date.now()}@qutor.com`;
        const submitted = await submitPayment({
            studentEmail: email,
            studentName: 'Payment Tester',
            planId: 'plan_monthly_standard',
            course: 'Tajweed',
            gateway: 'JazzCash',
            transactionRef: 'TID-TEST-998877',
        });

        assert.equal(submitted.payment.status, 'Pending');
        assert.equal(submitted.autoActivated, false);

        const confirmed = await verifyOrUpdatePayment({
            paymentId: submitted.payment.id,
            action: 'confirm',
            actorEmail: 'admin@qutor.com',
        });
        assert.equal(confirmed.status, 'Confirmed');

        const activeSub = await getActiveSubscriptionForStudent(email);
        assert.ok(activeSub);
        assert.equal(activeSub.status, 'Active');
        assert.equal(activeSub.remainingCredits, 8);
    });

    it('validates PDF uploads and enforces Free vs Paid book access permissions', async () => {
        assert.throws(
            () => validatePdfUpload(Buffer.from('not-a-pdf'), 'fake.pdf'),
            /PDF signature/
        );
        assert.throws(
            () => validatePdfUpload(Buffer.from('%PDF-1.4\n'), 'malware.exe'),
            /Only .pdf files/
        );
        const safeName = validatePdfUpload(Buffer.from('%PDF-1.4\nhello'), 'Noorani Qaida.pdf');
        assert.equal(safeName, 'Noorani_Qaida.pdf');

        const books = await ensureSeedBooks();
        const freeBook = books.find((b) => b.accessType === 'Free');
        const paidBook = books.find((b) => b.accessType === 'Paid');
        assert.ok(freeBook && paidBook);

        const freeCheck = await canUserAccessBook({
            book: freeBook,
            userEmail: 'unsubscribed@qutor.com',
            userRole: 'student',
        });
        assert.equal(freeCheck.allowed, true);

        const paidCheckUnsubscribed = await canUserAccessBook({
            book: paidBook,
            userEmail: 'unsubscribed@qutor.com',
            userRole: 'student',
        });
        assert.equal(paidCheckUnsubscribed.allowed, false);

        const paidCheckSubscribed = await canUserAccessBook({
            book: paidBook,
            userEmail: 'student@qutor.com',
            userRole: 'student',
        });
        assert.equal(paidCheckSubscribed.allowed, true);
    });
});
