const TONE_MAP = {
    emerald: {
        pill: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800',
        dot: 'bg-emerald-500',
    },
    amber: {
        pill: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800',
        dot: 'bg-amber-500',
    },
    rose: {
        pill: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800',
        dot: 'bg-rose-500',
    },
    blue: {
        pill: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/70 dark:border-blue-800',
        dot: 'bg-blue-500',
    },
    slate: {
        pill: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700',
        dot: 'bg-slate-400',
    },
} as const;

type Tone = keyof typeof TONE_MAP;

const STATUS_TONE: Record<string, Tone> = {
    Active: 'emerald',
    Paid: 'emerald',
    Confirmed: 'emerald',
    Completed: 'emerald',
    Verified: 'emerald',
    Approved: 'emerald',
    Invited: 'emerald',
    Accepted: 'emerald',
    Resolved: 'emerald',
    Free: 'emerald',
    student: 'emerald',

    Pending: 'amber',
    'Pending Approval': 'amber',
    'Pending Payment': 'amber',
    Retrying: 'amber',
    'Needs Reschedule': 'amber',
    Rescheduled: 'blue',
    Replaced: 'amber',
    Disputed: 'amber',
    Waived: 'blue',

    New: 'blue',
    Review: 'blue',
    Contacted: 'blue',
    tutor: 'blue',

    Inactive: 'rose',
    Unpaid: 'rose',
    Failed: 'rose',
    'Failed (DLQ)': 'rose',
    Cancelled: 'rose',
    Rejected: 'rose',
    Refunded: 'rose',
    Suspended: 'rose',
    Blocked: 'rose',
    'Student Absent': 'amber',
    'Tutor Absent': 'rose',
    Applied: 'rose',
    Expired: 'slate',
    'Not Invited': 'slate',
};

export function StatusChip({ status }: { status?: string }) {
    const label = status || 'Unknown';
    const tone = STATUS_TONE[label] ?? 'slate';
    const styles = TONE_MAP[tone];

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap capitalize ${styles.pill}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
            {label}
        </span>
    );
}
