import { Search, X } from 'lucide-react';

interface TableSearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    className?: string;
}

/**
 * Prominent, softly rounded search bar with Islamic Emerald focus styling.
 */
export function TableSearchBar({
    value,
    onChange,
    placeholder,
    className = '',
}: TableSearchBarProps) {
    return (
        <div className={`relative w-full max-w-2xl ${className}`}>
            <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            />
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-3 pl-11 pr-10 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-xs transition-all focus:border-emerald-600 dark:focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-600/15"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => onChange('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                >
                    <X size={15} />
                </button>
            )}
        </div>
    );
}
