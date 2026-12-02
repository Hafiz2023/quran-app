const STATUS_STYLES: Record<string, string> = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Invited: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200/70',
    'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200/70',
    'Not Invited': 'bg-slate-100 text-slate-600 border-slate-200/80',
    New: 'bg-blue-50 text-blue-700 border-blue-200/70',
    Review: 'bg-blue-50 text-blue-700 border-blue-200/70',
    Contacted: 'bg-blue-50 text-blue-700 border-blue-200/70',
    Retrying: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Inactive: 'bg-rose-50 text-rose-700 border-rose-200/70',
    Unpaid: 'bg-rose-50 text-rose-700 border-rose-200/70',
    Failed: 'bg-rose-50 text-rose-700 border-rose-200/70',
    'Failed (DLQ)': 'bg-rose-50 text-rose-700 border-rose-200/70',
    student: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    tutor: 'bg-blue-50 text-blue-700 border-blue-200/70',
};

const DOT_STYLES: Record<string, string> = {
    Active: 'bg-emerald-500',
    Paid: 'bg-emerald-500',
    Confirmed: 'bg-emerald-500',
    Invited: 'bg-emerald-500',
    Accepted: 'bg-emerald-500',
    Resolved: 'bg-emerald-500',
    Pending: 'bg-amber-500',
    'Pending Approval': 'bg-amber-500',
    'Not Invited': 'bg-slate-400',
    New: 'bg-blue-500',
    Review: 'bg-blue-500',
    Contacted: 'bg-blue-500',
    Retrying: 'bg-amber-500',
    Inactive: 'bg-rose-500',
    Unpaid: 'bg-rose-500',
    Failed: 'bg-rose-500',
    'Failed (DLQ)': 'bg-rose-500',
    student: 'bg-emerald-500',
    tutor: 'bg-blue-500',
};

export function StatusChip({ status }: { status?: string }) {
    const label = status || 'Unknown';
    const pillClass = STATUS_STYLES[label] ?? 'bg-slate-100 text-slate-700 border-slate-200';
    const dotClass = DOT_STYLES[label] ?? 'bg-slate-400';

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap capitalize ${pillClass}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
            {label}
        </span>
    );
}
