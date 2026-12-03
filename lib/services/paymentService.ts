import type { PaymentGateway } from '@/lib/constants/academy';
import { NotFoundError, ValidationError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { logAuditEvent } from './auditService';
import { createNotification } from './notificationService';
import { generateNextSerial } from './serialHelper';
import { getPlatformSettings } from './settingsService';
import { upsertStudentAssignmentByEmail } from './studentService';
import {
    activateSubscriptionById,
    createSubscriptionRecord,
    getPlanById,
} from './subscriptionService';

export interface PaymentRecord {
    id: string;
    receiptNumber: string;
    studentEmail: string;
    studentName: string;
    subscriptionId?: string;
    planId: string;
    planName: string;
    course: string;
    gateway: PaymentGateway;
    amount: number;
    currency: string;
    transactionRef: string;
    senderAccount?: string;
    notes?: string;
    status: 'Pending' | 'Confirmed' | 'Rejected' | 'Refunded';
    verifiedBy?: string;
    verifiedAt?: string;
    refundedAt?: string;
    refundReason?: string;
    createdAt: string;
}

const paymentRepo = new JsonRepository<PaymentRecord>('payments.json');

export async function listPayments(): Promise<PaymentRecord[]> {
    return paymentRepo.readAll();
}

export async function listPaymentsForStudent(email: string): Promise<PaymentRecord[]> {
    const normalized = email.toLowerCase().trim();
    const all = await paymentRepo.readAll();
    return all.filter((p) => p.studentEmail.toLowerCase() === normalized);
}

export async function submitPayment(input: {
    studentEmail: string;
    studentName: string;
    planId: string;
    course: string;
    gateway: PaymentGateway;
    transactionRef?: string;
    senderAccount?: string;
    notes?: string;
    currency?: string;
}): Promise<{ payment: PaymentRecord; subscriptionId: string; autoActivated: boolean }> {
    const settings = await getPlatformSettings();
    const gatewayCfg = settings.gateways[input.gateway];
    if (!gatewayCfg?.enabled) {
        throw new ValidationError(`${input.gateway} payment gateway is currently disabled.`);
    }

    const plan = await getPlanById(input.planId);
    const payments = await paymentRepo.readAll();
    const receiptNumber = generateNextSerial(
        payments.map((p) => ({ serialNumber: p.receiptNumber })),
        'RCP'
    );

    const isInstantOnline = input.gateway === 'Online Card';
    const txRef =
        input.transactionRef?.trim() ||
        (isInstantOnline ? `CARD-${Date.now().toString(36).toUpperCase()}` : '');

    if (!txRef) {
        throw new ValidationError('Transaction reference / ID is required.');
    }

    const subscription = await createSubscriptionRecord({
        studentEmail: input.studentEmail,
        studentName: input.studentName,
        plan,
        course: input.course || 'Quran Reading',
        status: isInstantOnline ? 'Active' : 'Pending Payment',
    });

    const nowIso = new Date().toISOString();
    const payment: PaymentRecord = {
        id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        receiptNumber,
        studentEmail: input.studentEmail.toLowerCase().trim(),
        studentName: input.studentName,
        subscriptionId: subscription.id,
        planId: plan.id,
        planName: `${plan.name} (${plan.cadence})`,
        course: input.course || 'Quran Reading',
        gateway: input.gateway,
        amount: plan.price,
        currency: input.currency ?? 'USD',
        transactionRef: txRef,
        ...(input.senderAccount ? { senderAccount: input.senderAccount } : {}),
        ...(input.notes ? { notes: input.notes } : {}),
        status: isInstantOnline ? 'Confirmed' : 'Pending',
        ...(isInstantOnline ? { verifiedBy: 'auto-gateway', verifiedAt: nowIso } : {}),
        createdAt: nowIso,
    };

    await paymentRepo.writeAll([payment, ...payments]);

    await createNotification({
        recipientEmail: payment.studentEmail,
        recipientRole: 'student',
        title: isInstantOnline ? 'Subscription Activated' : 'Payment Submitted for Verification',
        message: isInstantOnline
            ? `Payment ${payment.receiptNumber} ($${payment.amount}) confirmed! Your ${payment.planName} plan is now active.`
            : `Payment ${payment.receiptNumber} via ${payment.gateway} ($${payment.amount}) is awaiting admin verification.`,
        category: 'payment',
        actionUrl: '/dashboard?tab=payments',
    });

    if (!isInstantOnline) {
        await createNotification({
            recipientEmail: 'all-admins',
            recipientRole: 'admin',
            title: 'New Payment Awaiting Verification',
            message: `${payment.studentName} submitted $${payment.amount} via ${payment.gateway} (${payment.transactionRef}).`,
            category: 'payment',
            actionUrl: '/admin/payments',
        });
    }

    await logAuditEvent({
        actorEmail: payment.studentEmail,
        actorRole: 'student',
        action: isInstantOnline ? 'payment_confirmed_instant' : 'payment_submitted',
        entityType: 'payment',
        entityId: payment.id,
        details: {
            receiptNumber: payment.receiptNumber,
            gateway: payment.gateway,
            amount: payment.amount,
            plan: payment.planName,
        },
    });

    return { payment, subscriptionId: subscription.id, autoActivated: isInstantOnline };
}

export async function verifyOrUpdatePayment(input: {
    paymentId: string;
    action: 'confirm' | 'reject' | 'refund';
    actorEmail: string;
    reason?: string;
}): Promise<PaymentRecord> {
    const payments = await paymentRepo.readAll();
    const idx = payments.findIndex((p) => p.id === input.paymentId);
    if (idx === -1) {
        throw new NotFoundError('Payment record not found.');
    }

    const current = payments[idx];
    const nowIso = new Date().toISOString();

    if (input.action === 'confirm') {
        if (current.status === 'Confirmed') return current;
        const updated: PaymentRecord = {
            ...current,
            status: 'Confirmed',
            verifiedBy: input.actorEmail,
            verifiedAt: nowIso,
        };
        payments[idx] = updated;
        await paymentRepo.writeAll(payments);

        if (current.subscriptionId) {
            await activateSubscriptionById(current.subscriptionId);
        } else {
            await upsertStudentAssignmentByEmail(current.studentEmail, {
                feeAmount: current.amount,
                feeStatus: 'Paid',
            });
        }

        await createNotification({
            recipientEmail: current.studentEmail,
            recipientRole: 'student',
            title: 'Payment Verified & Subscription Active',
            message: `Your ${current.gateway} payment (${current.receiptNumber}) for $${current.amount} is confirmed and your plan is active.`,
            category: 'payment',
            actionUrl: '/dashboard?tab=payments',
        });

        await logAuditEvent({
            actorEmail: input.actorEmail,
            actorRole: 'admin',
            action: 'payment_confirmed',
            entityType: 'payment',
            entityId: current.id,
            details: { receiptNumber: current.receiptNumber, studentEmail: current.studentEmail },
        });

        return updated;
    }

    if (input.action === 'reject') {
        const updated: PaymentRecord = {
            ...current,
            status: 'Rejected',
            verifiedBy: input.actorEmail,
            verifiedAt: nowIso,
            ...(input.reason ? { refundReason: input.reason } : {}),
        };
        payments[idx] = updated;
        await paymentRepo.writeAll(payments);

        await createNotification({
            recipientEmail: current.studentEmail,
            recipientRole: 'student',
            title: 'Payment Verification Issue',
            message: `Payment ${current.receiptNumber} could not be verified. ${input.reason ? `Note: ${input.reason}` : 'Please contact support.'}`,
            category: 'payment',
            actionUrl: '/dashboard?tab=payments',
        });

        await logAuditEvent({
            actorEmail: input.actorEmail,
            actorRole: 'admin',
            action: 'payment_rejected',
            entityType: 'payment',
            entityId: current.id,
            details: { reason: input.reason ?? 'Unverified transaction' },
        });

        return updated;
    }

    // Refund
    const updated: PaymentRecord = {
        ...current,
        status: 'Refunded',
        refundedAt: nowIso,
        refundReason: input.reason ?? 'Admin issued refund',
        verifiedBy: input.actorEmail,
    };
    payments[idx] = updated;
    await paymentRepo.writeAll(payments);

    await createNotification({
        recipientEmail: current.studentEmail,
        recipientRole: 'student',
        title: 'Payment Refunded',
        message: `A refund for receipt ${current.receiptNumber} ($${current.amount}) has been processed. ${updated.refundReason}`,
        category: 'payment',
        actionUrl: '/dashboard?tab=payments',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: 'admin',
        action: 'payment_refunded',
        entityType: 'payment',
        entityId: current.id,
        details: { amount: current.amount, reason: updated.refundReason },
    });

    return updated;
}
