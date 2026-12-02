import { NotFoundError } from '@/lib/errors';
import { sendBrevoEmail } from '@/lib/external/brevoClient';
import {
    listEmailDlq,
    markDlqResolved,
    updateDlqFailure,
    type EmailDlqRecord,
} from '@/lib/resilience/dlq';
import { listLeads } from './leadService';
import { listStudents, type StudentRecord } from './studentService';
import { listTutors, type TutorRecord } from './tutorService';

export interface StudentFeeRow {
    id: number;
    serialNumber: string;
    name: string;
    email: string;
    course: string;
    feeAmount: number;
    feeStatus: 'Paid' | 'Unpaid';
    feePaidAt?: string;
    joinDate: string;
}

export interface TutorSalaryRow {
    id: number;
    serialNumber: string;
    name: string;
    email: string;
    hourlyRate: number;
    hoursWorked: number;
    totalSalary: number;
    students: number;
    inviteStatus: string;
    status: string;
}

export interface AdminFinanceOverview {
    feeSummary: {
        totalStudents: number;
        paidCount: number;
        unpaidCount: number;
        paidTotal: number;
        unpaidTotal: number;
        collectionRatePercent: number;
    };
    tutorSalarySummary: {
        totalTutors: number;
        totalHours: number;
        totalSalaryDue: number;
    };
    studentFees: StudentFeeRow[];
    tutorSalaries: TutorSalaryRow[];
    leadsCount: number;
    dlqPendingCount: number;
}

export async function getAdminFinanceOverview(): Promise<AdminFinanceOverview> {
    const [students, tutors, leads, dlq] = await Promise.all([
        listStudents(),
        listTutors(),
        listLeads(),
        listEmailDlq(),
    ]);

    const studentFees: StudentFeeRow[] = students.map((s: StudentRecord) => ({
        id: s.id,
        serialNumber: s.serialNumber,
        name: s.name,
        email: s.email,
        course: s.course,
        feeAmount: s.feeAmount,
        feeStatus: s.feeStatus,
        feePaidAt: s.feePaidAt,
        joinDate: s.joinDate,
    }));

    const paidRows = studentFees.filter((s) => s.feeStatus === 'Paid');
    const unpaidRows = studentFees.filter((s) => s.feeStatus === 'Unpaid');
    const paidTotal = paidRows.reduce((sum, s) => sum + s.feeAmount, 0);
    const unpaidTotal = unpaidRows.reduce((sum, s) => sum + s.feeAmount, 0);
    const totalAmount = paidTotal + unpaidTotal;

    const tutorSalaries: TutorSalaryRow[] = tutors.map((t: TutorRecord) => {
        const totalSalary = Number((t.hourlyRate * t.hoursWorked).toFixed(2));
        return {
            id: t.id,
            serialNumber: t.serialNumber ?? `TU-${String(t.id).slice(-4)}`,
            name: t.name,
            email: t.email,
            hourlyRate: t.hourlyRate,
            hoursWorked: t.hoursWorked,
            totalSalary,
            students: t.students,
            inviteStatus: t.inviteStatus,
            status: t.status,
        };
    });

    const totalHours = Number(
        tutorSalaries.reduce((sum, t) => sum + t.hoursWorked, 0).toFixed(2)
    );
    const totalSalaryDue = Number(
        tutorSalaries.reduce((sum, t) => sum + t.totalSalary, 0).toFixed(2)
    );

    return {
        feeSummary: {
            totalStudents: studentFees.length,
            paidCount: paidRows.length,
            unpaidCount: unpaidRows.length,
            paidTotal,
            unpaidTotal,
            collectionRatePercent:
                totalAmount > 0 ? Math.round((paidTotal / totalAmount) * 100) : 0,
        },
        tutorSalarySummary: {
            totalTutors: tutorSalaries.length,
            totalHours,
            totalSalaryDue,
        },
        studentFees,
        tutorSalaries,
        leadsCount: leads.length,
        dlqPendingCount: dlq.filter((d) => d.status !== 'Resolved').length,
    };
}

export async function retryDlqEmail(dlqId: string): Promise<{
    record: EmailDlqRecord;
    delivered: boolean;
    detail: string;
}> {
    const items = await listEmailDlq();
    const target = items.find((item) => item.id === dlqId);
    if (!target) {
        throw new NotFoundError('DLQ record not found');
    }

    const result = await sendBrevoEmail({
        toEmail: target.recipientEmail,
        toName: target.recipientName,
        subject: target.subject,
        htmlContent: target.htmlContent,
        templateType: target.templateType,
        idempotencyKey: `${target.idempotencyKey}-retry-${target.attemptCount + 1}`,
    });

    if (result.delivered) {
        const resolved = await markDlqResolved(dlqId);
        return { record: resolved ?? target, delivered: true, detail: result.detail };
    }

    const updated = await updateDlqFailure(dlqId, result.detail);
    return { record: updated ?? target, delivered: false, detail: result.detail };
}
