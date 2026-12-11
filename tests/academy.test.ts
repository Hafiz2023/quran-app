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
import {
    readProtectedPdfFile,
    STORAGE_BOOKS_DIR,
    validatePdfUpload,
} from '../lib/services/uploadService';
import { listTutors } from '../lib/services/tutorService';
import {
    buildFeeVoucherPreview,
    issueFeeVoucher,
    updateFeeVoucher,
} from '../lib/services/feeVoucherService';
import { findStudentByEmail } from '../lib/services/studentService';
import { authenticateUser, registerUser } from '../lib/services/authService';
import { signSessionToken, verifySessionToken } from '../lib/auth/session';
import { runWithIdempotency } from '../lib/resilience/idempotency';
import {
    validateCreateExamInput,
    validateUpdateExamInput,
} from '../features/examinations/validators';
import {
    createExam,
    deleteExam,
    listExams,
    updateExam,
} from '../lib/services/examinationService';

const DATA_DIR = path.join(process.cwd(), 'data');
const FILES_TO_BACKUP = [
    'users.json',
    'bookings.json',
    'leads.json',
    'students.json',
    'tutors.json',
    'subscriptions.json',
    'payments.json',
    'fee_vouchers.json',
    'replacement_history.json',
    'salary_deductions.json',
    'salary_disputes.json',
    'notifications.json',
    'audit_logs.json',
    'books.json',
    'book_activity.json',
    'exams.json',
    'idempotency.json',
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
    it('coalesces concurrent requests with the same idempotency key', async () => {
        let callCount = 0;
        let releaseHandler: (() => void) | undefined;
        const handlerGate = new Promise<void>((resolve) => {
            releaseHandler = resolve;
        });
        const key = `concurrent-${process.pid}-${Date.now()}`;
        const handler = async () => {
            callCount += 1;
            await handlerGate;
            return { statusCode: 201, body: { created: true } };
        };

        const first = runWithIdempotency(key, 'concurrent-test', { value: 1 }, handler);
        const second = runWithIdempotency(key, 'concurrent-test', { value: 1 }, handler);
        releaseHandler?.();

        const [firstResult, secondResult] = await Promise.all([first, second]);
        assert.equal(callCount, 1);
        assert.equal(firstResult.replayed, false);
        assert.equal(secondResult.replayed, true);
        assert.deepEqual(firstResult.body, secondResult.body);
    });

    it('authenticates the seeded student, tutor, and admin accounts', async () => {
        const accounts = [
            { email: 'student@qutor.com', password: 'Student@1234', role: 'student' },
            { email: 'ahmed@qutor.com', password: 'Tutor@1234', role: 'tutor' },
            { email: 'admin@qutor.com', password: 'Admin@1234', role: 'admin' },
        ] as const;

        for (const account of accounts) {
            const user = await authenticateUser(account);
            assert.equal(user.role, account.role);
        }
    });

    it('requires a configured shared auth secret in production', () => {
        const originalAuthSecret = process.env.AUTH_SECRET;
        const originalNodeEnv = process.env.NODE_ENV;

        try {
            Reflect.set(process.env, 'NODE_ENV', 'production');
            delete process.env.AUTH_SECRET;
            assert.throws(
                () => signSessionToken({
                    userId: 'session-config-test',
                    email: 'session-config-test@qutor.com',
                    name: 'Session Config Test',
                    role: 'admin',
                }),
                /Authentication is not configured on the server/
            );

            process.env.AUTH_SECRET = 'test-secret-shared-between-production-functions';
            const token = signSessionToken({
                userId: 'session-config-test',
                email: 'session-config-test@qutor.com',
                name: 'Session Config Test',
                role: 'admin',
            });
            assert.equal(verifySessionToken(token)?.userId, 'session-config-test');
        } finally {
            if (originalAuthSecret === undefined) {
                delete process.env.AUTH_SECRET;
            } else {
                process.env.AUTH_SECRET = originalAuthSecret;
            }
            if (originalNodeEnv === undefined) {
                Reflect.deleteProperty(process.env, 'NODE_ENV');
            } else {
                Reflect.set(process.env, 'NODE_ENV', originalNodeEnv);
            }
        }
    });

    it('creates, lists, updates, and deletes an exam', async () => {
        const created = await createExam({
            title: 'Service CRUD Test',
            course: 'Tajweed',
            description: '',
            scheduledAt: '2027-01-15T05:00:00.000Z',
            durationMinutes: 45,
            totalMarks: 100,
            status: 'Draft',
        });

        assert.ok(created.id.startsWith('exam_'));
        assert.ok((await listExams()).some((exam) => exam.id === created.id));

        const updated = await updateExam(created.id, { status: 'Published' });
        assert.equal(updated.status, 'Published');

        await deleteExam(created.id);
        assert.ok(!(await listExams()).some((exam) => exam.id === created.id));
        await assert.rejects(() => deleteExam(created.id), /Exam not found/);
    });

    it('validates exam creation and partial updates', () => {
        const exam = validateCreateExamInput({
            title: 'Tajweed Assessment',
            course: 'Tajweed',
            scheduledAt: '2027-01-15T10:00:00+05:00',
            durationMinutes: 45,
            totalMarks: 100,
        });

        assert.equal(exam.scheduledAt, '2027-01-15T05:00:00.000Z');
        assert.equal(exam.status, 'Draft');
        assert.equal(exam.description, '');
        assert.deepEqual(validateUpdateExamInput({ status: 'Published' }), { status: 'Published' });
        assert.throws(
            () => validateCreateExamInput({
                title: 'Bad Exam',
                course: 'Unknown Course',
                scheduledAt: 'not-a-date',
                durationMinutes: 45,
                totalMarks: 100,
            }),
            /course must be one of/
        );
        assert.throws(() => validateUpdateExamInput({}), /at least one exam field/);
        assert.throws(() => validateUpdateExamInput({ durationMinutes: 4 }), /at least 5/);
    });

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

    it('reads PDFs from nested library folders and blocks paths outside protected storage', async () => {
        const testFolder = `test-folder-${process.pid}-${Date.now()}`;
        const folderPath = path.join(STORAGE_BOOKS_DIR, testFolder);
        const storageFile = path.join(testFolder, 'para.pdf');
        const pdf = Buffer.from('%PDF-1.4\n');

        await fs.mkdir(folderPath, { recursive: true });
        try {
            await fs.writeFile(path.join(folderPath, 'para.pdf'), pdf);
            assert.deepEqual(await readProtectedPdfFile(storageFile), pdf);
            assert.deepEqual(
                await readProtectedPdfFile(`${testFolder}\\para.pdf`),
                pdf
            );
            await assert.rejects(
                () => readProtectedPdfFile(path.join('..', 'outside.pdf')),
                /Invalid PDF storage path/
            );
        } finally {
            await fs.rm(folderPath, { recursive: true, force: true });
        }
    });

    it('syncs plan, normalized course, and tutor serial/auto assignment when creating a booking', async () => {
        const email = `sync.student.${Date.now()}@qutor.com`;
        const { booking, lead } = await createBooking({
            studentName: 'Synced Student',
            email,
            phone: '+923004445566',
            course: 'Noorani Qaida (Beginner)',
            plan: 'standard',
            planId: 'plan_monthly_standard',
            date: '28 Dec 2026',
            time: '06:00 PM',
            tutorId: 'TU-0002',
            durationMinutes: 45,
            submittedRole: 'student',
            roleConfirmed: true,
        });

        assert.equal(booking.course, 'Noorani Qaida');
        assert.equal(booking.planId, 'plan_monthly_standard');
        assert.equal(booking.plan, 'Monthly Standard (Monthly)');
        assert.equal(booking.tutorId, '2');
        assert.equal(booking.tutorName, 'Ustadha Maryam');
        assert.equal(lead.course, 'Noorani Qaida');
        assert.equal(lead.plan, 'Monthly Standard (Monthly)');
    });

    it('auto-calculates monthly tutor hours and fee voucher balances for a selected student', async () => {
        const student = await findStudentByEmail('student@qutor.com');
        assert.ok(student);

        const preview = await buildFeeVoucherPreview(String(student.id), '2026-12');
        assert.equal(preview.studentName, student.name);
        assert.ok(preview.tutorBreakdown.length >= 1);
        assert.ok(preview.totalHours > 0);
        assert.ok(preview.recommendedTotalFee > 0);

        const issued = await issueFeeVoucher(
            {
                studentId: String(student.id),
                billingMonth: '2026-12',
                totalFee: 100,
                submittedFee: 40,
                signatureName: 'Principal Admin',
            },
            { email: 'admin@qutor.com', name: 'Master Admin' }
        );
        assert.equal(issued.pendingFee, 60);
        assert.equal(issued.status, 'Partial');
        assert.equal(issued.signatureName, 'Principal Admin');

        const paid = await updateFeeVoucher(issued.id, { action: 'mark_paid' }, 'admin@qutor.com');
        assert.equal(paid.pendingFee, 0);
        assert.equal(paid.submittedFee, 100);
        assert.equal(paid.status, 'Paid');
    });

    it('saves new student and tutor accounts before permitting login', async () => {
        const studentEmail = `signup.student.${Date.now()}@qutor.com`;
        const studentPassword = 'NewStudent@1234';
        const student = await registerUser({
            firstName: 'New',
            lastName: 'Student',
            email: studentEmail,
            password: studentPassword,
            role: 'student',
            roleConfirmed: true,
            course: 'Tajweed',
            preferredTimeSlot: 'Mon & Wed · 04:00 PM UTC',
        }, undefined, { sendConfirmationEmail: false });

        assert.equal(student.sessionUser.email, studentEmail);
        assert.equal((await authenticateUser({ email: studentEmail, password: studentPassword })).role, 'student');
        assert.equal((await findStudentByEmail(studentEmail))?.email, studentEmail);

        const tutorEmail = `signup.tutor.${Date.now()}@qutor.com`;
        const tutorPassword = 'NewTutor@1234';
        const tutor = await registerUser({
            firstName: 'New',
            lastName: 'Tutor',
            email: tutorEmail,
            password: tutorPassword,
            role: 'tutor',
            roleConfirmed: true,
            country: 'Global',
        }, undefined, { sendConfirmationEmail: false, sendTutorInvite: false });

        assert.equal(tutor.sessionUser.email, tutorEmail);
        assert.equal((await authenticateUser({ email: tutorEmail, password: tutorPassword })).role, 'tutor');
    });
});
