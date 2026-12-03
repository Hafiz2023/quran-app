import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export type SortDirection = 'asc' | 'desc';

interface SortableHeaderProps {
    label: string;
    active: boolean;
    direction: SortDirection;
    onClick: () => void;
    align?: 'left' | 'right';
}

/**
 * Table column header with Islamic Emerald sort indicators.
 */
export function SortableHeader({
    label,
    active,
    direction,
    onClick,
    align = 'left',
}: SortableHeaderProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-xs text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer ${
                align === 'right' ? 'flex-row-reverse ml-auto' : ''
            }`}
        >
            <span>{label}</span>
            {active ? (
                direction === 'asc' ? (
                    <ArrowUp size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                    <ArrowDown size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                )
            ) : (
                <ArrowUpDown size={14} className="text-emerald-600/60 dark:text-emerald-400/60 shrink-0" />
            )}
        </button>
    );
}
