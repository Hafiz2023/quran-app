import React from 'react';
import { X } from 'lucide-react';

export interface BulkActionOption {
    id: string;
    label: string;
    icon: React.ReactNode;
    variant?: 'default' | 'success' | 'danger';
    onClick: () => void;
    disabled?: boolean;
}

interface BulkActionBarProps {
    selectedCount: number;
    onClearSelection: () => void;
    actions: BulkActionOption[];
}

const VARIANT_CLASSES: Record<NonNullable<BulkActionOption['variant']>, string> = {
    default:
        'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-400',
    success:
        'border-emerald-300 dark:border-emerald-700 bg-emerald-50/90 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/70',
    danger:
        'border-rose-300 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/70 text-rose-700 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-900/70',
};

/**
 * Distinct bordered pill buttons with icons for bulk table actions.
 */
export function BulkActionBar({
    selectedCount,
    onClearSelection,
    actions,
}: BulkActionBarProps) {
    if (selectedCount === 0) return null;

    return (
        <div className="qutor-animate-fade flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/90 dark:border-emerald-800/80 bg-emerald-50/80 dark:bg-emerald-950/50 px-4 py-3 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-600 px-2 text-xs font-bold text-white tabular-nums">
                    {selectedCount}
                </span>
                <span>{selectedCount === 1 ? 'record selected' : 'records selected'}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {actions.map((action) => (
                    <button
                        key={action.id}
                        type="button"
                        disabled={action.disabled}
                        onClick={action.onClick}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 min-h-[36px] text-xs font-semibold shadow-2xs transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                            VARIANT_CLASSES[action.variant ?? 'default']
                        }`}
                    >
                        {action.icon}
                        <span>{action.label}</span>
                    </button>
                ))}

                <button
                    type="button"
                    onClick={onClearSelection}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 min-h-[36px] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all active:scale-[0.98] cursor-pointer"
                >
                    <X size={13} />
                    <span>Clear</span>
                </button>
            </div>
        </div>
    );
}
