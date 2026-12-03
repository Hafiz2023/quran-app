export type { UserRecord } from '@/lib/services/authService';
export type { StudentRecord } from '@/lib/services/studentService';
export type { TutorRecord, PublicTutorView } from '@/lib/services/tutorService';
export type { BookingRecord, MessageRecord, NewsletterRecord } from '@/lib/services/communicationService';
export type {
    SubscriptionPlanRecord,
    StudentSubscriptionRecord,
} from '@/lib/services/subscriptionService';
export type { PaymentRecord } from '@/lib/services/paymentService';
export type {
    ReplacementHistoryRecord,
    TutorLeaveRecord,
} from '@/lib/services/replacementService';
export type {
    SalaryDeductionRecord,
    SalaryPayoutRecord,
    SalaryDisputeRecord,
    TutorSalaryCalculation,
} from '@/lib/services/salaryService';
export type { BookRecord, BookUserActivity } from '@/lib/services/bookService';
export type { NotificationRecord } from '@/lib/services/notificationService';
export type { AuditLogRecord, ErrorLogRecord } from '@/lib/services/auditService';
export type { PlatformSettings, GatewayConfig } from '@/lib/services/settingsService';
export type { AdminMasterAnalytics, AnalyticsRange, ChartDatum } from '@/lib/services/analyticsService';
