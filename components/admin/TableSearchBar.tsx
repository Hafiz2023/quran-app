import { Search, X } from 'lucide-react';

interface TableSearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    className?: string;
}

/**
 * Prominent, softly rounded search bar with magnifying glass icon and clear button.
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
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-sm text-slate-800 placeholder:text-slate-400 shadow-xs transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => onChange('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                    <X size={15} />
                </button>
            )}
        </div>
    );
}
