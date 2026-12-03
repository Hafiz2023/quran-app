import React from 'react';

export interface UnderlineTabItem<T extends string = string> {
    id: T;
    label: string;
    count?: number;
}

interface UnderlineTabsProps<T extends string = string> {
    tabs: UnderlineTabItem<T>[];
    activeTab: T;
    onChange: (id: T) => void;
    className?: string;
}

/**
 * Clean underline tab bar with Islamic Emerald active indicators and dark mode support.
 */
export function UnderlineTabs<T extends string = string>({
    tabs,
    activeTab,
    onChange,
    className = '',
}: UnderlineTabsProps<T>) {
    return (
        <div
            role="tablist"
            className={`flex items-center gap-4 sm:gap-6 overflow-x-auto border-b border-slate-200 dark:border-slate-800 ${className}`}
        >
            {tabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab.id)}
                        className={`relative pb-3 pt-1.5 min-h-[44px] text-xs sm:text-sm whitespace-nowrap inline-flex items-center gap-2 transition-colors border-b-2 -mb-px cursor-pointer ${
                            isActive
                                ? 'border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-300 font-semibold'
                                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:border-emerald-300 dark:hover:border-emerald-700 font-medium'
                        }`}
                    >
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                            <span
                                className={`px-2 py-0.5 text-[11px] font-semibold rounded-full tabular-nums transition-colors ${
                                    isActive
                                        ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}
                            >
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
