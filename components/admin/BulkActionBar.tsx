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
    default: 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400',
    success: 'border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100',
    danger: 'border-rose-200 bg-rose-50/80 text-rose-700 hover:bg-rose-100',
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-bold text-white tabular-nums">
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
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50 ${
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
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                    <X size={13} />
                    <span>Clear</span>
                </button>
            </div>
        </div>
    );
}
