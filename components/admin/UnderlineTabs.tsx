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
 * Clean underline tab bar with subtle badge counters and no heavy grey background blocks.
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
            className={`flex items-center gap-6 overflow-x-auto border-b border-slate-200 ${className}`}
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
                        className={`relative pb-3 pt-1 text-sm whitespace-nowrap inline-flex items-center gap-2 transition-colors border-b-2 -mb-px cursor-pointer ${
                            isActive
                                ? 'border-emerald-600 text-emerald-700 font-semibold'
                                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300 font-medium'
                        }`}
                    >
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                            <span
                                className={`px-2 py-0.5 text-[11px] font-semibold rounded-full tabular-nums ${
                                    isActive
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-100 text-slate-500'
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
