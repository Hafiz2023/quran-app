import { sql } from 'drizzle-orm';
import { index, integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const DATA_TABLE_NAMES = [
    'users',
    'students',
    'tutors',
    'leads',
    'bookings',
    'messages',
    'newsletter',
    'subscription_plans',
    'subscriptions',
    'payments',
    'fee_vouchers',
    'replacement_history',
    'tutor_leaves',
    'salary_deductions',
    'salary_payouts',
    'salary_disputes',
    'books',
    'book_activity',
    'exams',
    'notifications',
    'audit_logs',
    'error_logs',
    'idempotency',
    'email_dlq',
] as const;

export type DataTableName = (typeof DATA_TABLE_NAMES)[number];

function createDataTable(tableName: DataTableName) {
    const databaseTableName = `qutor_data_${tableName}`;
    return pgTable(
        databaseTableName,
        {
            id: text('id').primaryKey(),
            label: text('label'),
            ownerEmail: text('owner_email'),
            status: text('status'),
            sortOrder: integer('sort_order').notNull().default(0),
            data: jsonb('data').$type<unknown>().notNull(),
            createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
                .notNull()
                .defaultNow(),
            updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' })
                .notNull()
                .defaultNow(),
        },
        (table) => [
            index(`idx_${databaseTableName}_sort`).on(table.sortOrder, table.createdAt),
            index(`idx_${databaseTableName}_owner_email`)
                .on(table.ownerEmail)
                .where(sql`${table.ownerEmail} IS NOT NULL`),
        ]
    ).enableRLS();
}

export const qutorDataUsers = createDataTable('users');
export const qutorDataStudents = createDataTable('students');
export const qutorDataTutors = createDataTable('tutors');
export const qutorDataLeads = createDataTable('leads');
export const qutorDataBookings = createDataTable('bookings');
export const qutorDataMessages = createDataTable('messages');
export const qutorDataNewsletter = createDataTable('newsletter');
export const qutorDataSubscriptionPlans = createDataTable('subscription_plans');
export const qutorDataSubscriptions = createDataTable('subscriptions');
export const qutorDataPayments = createDataTable('payments');
export const qutorDataFeeVouchers = createDataTable('fee_vouchers');
export const qutorDataReplacementHistory = createDataTable('replacement_history');
export const qutorDataTutorLeaves = createDataTable('tutor_leaves');
export const qutorDataSalaryDeductions = createDataTable('salary_deductions');
export const qutorDataSalaryPayouts = createDataTable('salary_payouts');
export const qutorDataSalaryDisputes = createDataTable('salary_disputes');
export const qutorDataBooks = createDataTable('books');
export const qutorDataBookActivity = createDataTable('book_activity');
export const qutorDataExams = createDataTable('exams');
export const qutorDataNotifications = createDataTable('notifications');
export const qutorDataAuditLogs = createDataTable('audit_logs');
export const qutorDataErrorLogs = createDataTable('error_logs');
export const qutorDataIdempotency = createDataTable('idempotency');
export const qutorDataEmailDlq = createDataTable('email_dlq');

export const storageTables = {
    users: qutorDataUsers,
    students: qutorDataStudents,
    tutors: qutorDataTutors,
    leads: qutorDataLeads,
    bookings: qutorDataBookings,
    messages: qutorDataMessages,
    newsletter: qutorDataNewsletter,
    subscription_plans: qutorDataSubscriptionPlans,
    subscriptions: qutorDataSubscriptions,
    payments: qutorDataPayments,
    fee_vouchers: qutorDataFeeVouchers,
    replacement_history: qutorDataReplacementHistory,
    tutor_leaves: qutorDataTutorLeaves,
    salary_deductions: qutorDataSalaryDeductions,
    salary_payouts: qutorDataSalaryPayouts,
    salary_disputes: qutorDataSalaryDisputes,
    books: qutorDataBooks,
    book_activity: qutorDataBookActivity,
    exams: qutorDataExams,
    notifications: qutorDataNotifications,
    audit_logs: qutorDataAuditLogs,
    error_logs: qutorDataErrorLogs,
    idempotency: qutorDataIdempotency,
    email_dlq: qutorDataEmailDlq,
} satisfies { [Name in DataTableName]: ReturnType<typeof createDataTable> };

export const platformSettings = pgTable('platform_settings', {
    key: text('key').primaryKey(),
    value: jsonb('value').$type<unknown>().notNull(),
    updatedBy: text('updated_by'),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' })
        .notNull()
        .defaultNow(),
}).enableRLS();

export const schema = {
    ...storageTables,
    platformSettings,
};
