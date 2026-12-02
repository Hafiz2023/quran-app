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
 * Table column header with contrasting primary-blue sort icons.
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
            className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-xs text-slate-600 hover:text-slate-900 transition-colors cursor-pointer ${
                align === 'right' ? 'flex-row-reverse ml-auto' : ''
            }`}
        >
            <span>{label}</span>
            {active ? (
                direction === 'asc' ? (
                    <ArrowUp size={14} className="text-blue-600 shrink-0" />
                ) : (
                    <ArrowDown size={14} className="text-blue-600 shrink-0" />
                )
            ) : (
                <ArrowUpDown size={14} className="text-blue-500/80 shrink-0" />
            )}
        </button>
    );
}
