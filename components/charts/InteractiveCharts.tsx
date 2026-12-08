"use client";

import { useState } from "react";
import type { ChartDatum } from "@/lib/services/analyticsService";

const PALETTE = ["#059669", "#064e3b", "#d97706", "#10b981", "#0d9488", "#047857", "#b45309"];

export function InteractiveBarChart({
    title,
    subtitle,
    data,
    primaryLabel = "Value",
    secondaryLabel,
    unitPrefix = "",
    unitSuffix = "",
}: {
    title: string;
    subtitle?: string;
    data: ChartDatum[];
    primaryLabel?: string;
    secondaryLabel?: string;
    unitPrefix?: string;
    unitSuffix?: string;
}) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const maxVal = Math.max(
        1,
        ...data.map((d) => Math.max(d.value, d.secondary ?? 0))
    );

    return (
        <div className="bg-card text-card-foreground min-w-0 rounded-2xl border border-border p-4 sm:p-5 shadow-xs qutor-card-hover space-y-4">
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 sm:flex-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                        {title}
                    </h3>
                    {subtitle && (
                        <p className="hidden text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:block">{subtitle}</p>
                    )}
                </div>
                {secondaryLabel && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold sm:shrink-0">
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                            {primaryLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
                            {secondaryLabel}
                        </span>
                    </div>
                )}
            </div>

            {data.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                    No data for selected range.
                </div>
            ) : (
                <div className="relative min-w-0">
                    {hoveredIndex !== null && data[hoveredIndex] && (
                        <div className="mb-2 rounded-lg bg-emerald-950 text-white px-3 py-1.5 text-xs flex items-center justify-between shadow-sm">
                            <span className="font-semibold">{data[hoveredIndex].label}</span>
                            <span className="tabular-nums">
                                {primaryLabel}:{" "}
                                <strong>
                                    {unitPrefix}
                                    {data[hoveredIndex].value.toLocaleString()}
                                    {unitSuffix}
                                </strong>
                                {secondaryLabel && data[hoveredIndex].secondary !== undefined && (
                                    <>
                                        {" · "}
                                        {secondaryLabel}:{" "}
                                        <strong>
                                            {unitPrefix}
                                            {data[hoveredIndex].secondary?.toLocaleString()}
                                            {unitSuffix}
                                        </strong>
                                    </>
                                )}
                            </span>
                        </div>
                    )}

                    <div className="h-44 min-w-0 flex items-end gap-2 pt-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                        {data.map((d, i) => {
                            const h1 = Math.max(4, Math.round((d.value / maxVal) * 100));
                            const h2 =
                                d.secondary !== undefined
                                    ? Math.max(4, Math.round((d.secondary / maxVal) * 100))
                                    : null;
                            return (
                                <div
                                    key={d.label + i}
                                    onMouseEnter={() => setHoveredIndex(i)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    className="flex-1 h-full flex flex-col justify-end items-center gap-1 group cursor-pointer min-w-0"
                                >
                                    <div className="w-full flex items-end justify-center gap-1 h-36">
                                        <div
                                            className="w-full max-w-[22px] rounded-t-md bg-emerald-600 group-hover:bg-emerald-500 transition-all duration-300"
                                            style={{ height: `${h1}%` }}
                                            title={`${d.label}: ${unitPrefix}${d.value}${unitSuffix}`}
                                        />
                                        {h2 !== null && (
                                            <div
                                                className="w-full max-w-[22px] rounded-t-md bg-amber-500 group-hover:bg-amber-400 transition-all duration-300"
                                                style={{ height: `${h2}%` }}
                                                title={`${d.label} (${secondaryLabel}): ${unitPrefix}${d.secondary}${unitSuffix}`}
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex min-w-0 items-center gap-2 pt-2">
                        {data.map((d, i) => (
                            <div
                                key={d.label + i}
                                className="flex-1 text-center text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate"
                                title={d.label}
                            >
                                {d.label}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export function InteractiveLineChart({
    title,
    subtitle,
    data,
    unitPrefix = "",
    unitSuffix = "",
    strokeColor = "#059669",
}: {
    title: string;
    subtitle?: string;
    data: ChartDatum[];
    unitPrefix?: string;
    unitSuffix?: string;
    strokeColor?: string;
}) {
    const [activeIdx, setActiveIdx] = useState<number | null>(null);
    const maxVal = Math.max(1, ...data.map((d) => d.value));
    const width = 420;
    const height = 150;
    const padX = 24;
    const padY = 18;

    const points = data.map((d, i) => {
        const x =
            data.length <= 1
                ? width / 2
                : padX + (i * (width - padX * 2)) / (data.length - 1);
        const y = height - padY - (d.value / maxVal) * (height - padY * 2);
        return { x, y, ...d };
    });

    const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");
    const area =
        points.length > 0
            ? `${points[0].x},${height - padY} ${polyline} ${points[points.length - 1].x},${height - padY}`
            : "";

    return (
        <div className="bg-card text-card-foreground min-w-0 rounded-2xl border border-border p-4 sm:p-5 shadow-xs qutor-card-hover space-y-3">
            <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                        {title}
                    </h3>
                    {subtitle && (
                        <p className="hidden text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:block">{subtitle}</p>
                    )}
                </div>
                {activeIdx !== null && points[activeIdx] && (
                    <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {points[activeIdx].label}: {unitPrefix}
                        {points[activeIdx].value.toLocaleString()}
                        {unitSuffix}
                    </span>
                )}
            </div>

            {data.length === 0 ? (
                <div className="h-40 flex items-center justify-center text-xs text-slate-400">
                    No data available.
                </div>
            ) : (
                <div className="min-w-0">
                    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-hidden">
                        <defs>
                            <linearGradient id={`area-${title.replace(/\W+/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
                                <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
                            </linearGradient>
                        </defs>
                        {area && (
                            <polygon
                                points={area}
                                fill={`url(#area-${title.replace(/\W+/g, "")})`}
                            />
                        )}
                        {polyline && (
                            <polyline
                                fill="none"
                                stroke={strokeColor}
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={polyline}
                            />
                        )}
                        {points.map((p, i) => (
                            <g key={p.label + i}>
                                <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r={activeIdx === i ? 6 : 4}
                                    fill="#ffffff"
                                    stroke={strokeColor}
                                    strokeWidth="2.5"
                                    className="cursor-pointer transition-all"
                                    onMouseEnter={() => setActiveIdx(i)}
                                    onMouseLeave={() => setActiveIdx(null)}
                                />
                                <text
                                    x={p.x}
                                    y={height - 2}
                                    textAnchor="middle"
                                    className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                                >
                                    {p.label}
                                </text>
                            </g>
                        ))}
                    </svg>
                </div>
            )}
        </div>
    );
}

export function InteractiveDonutChart({
    title,
    subtitle,
    data,
}: {
    title: string;
    subtitle?: string;
    data: ChartDatum[];
}) {
    const [hovered, setHovered] = useState<number | null>(null);
    const total = data.reduce((sum, d) => sum + d.value, 0);
    const safeTotal = total > 0 ? total : 1;

    const segments = data.map((d, i) => {
        const pct = (d.value / safeTotal) * 100;
        const offset = data
            .slice(0, i)
            .reduce((acc, prev) => acc + (prev.value / safeTotal) * 100, 0);
        return {
            ...d,
            pct,
            offset,
            color: d.color ?? PALETTE[i % PALETTE.length],
        };
    });

    return (
        <div className="bg-card text-card-foreground min-w-0 rounded-2xl border border-border p-4 sm:p-5 shadow-xs qutor-card-hover space-y-4">
            <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {title}
                </h3>
                {subtitle && (
                    <p className="hidden text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:block">{subtitle}</p>
                )}
            </div>

            <div className="flex min-w-0 flex-col sm:flex-row items-center gap-6">
                <div className="relative w-36 h-36 shrink-0">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                        <circle
                            cx="18"
                            cy="18"
                            r="15.915"
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth="4"
                            className="text-slate-100 dark:text-slate-800"
                        />
                        {total > 0 &&
                            segments.map((seg, i) => (
                                <circle
                                    key={seg.label + i}
                                    cx="18"
                                    cy="18"
                                    r="15.915"
                                    fill="transparent"
                                    stroke={seg.color}
                                    strokeWidth={hovered === i ? "5" : "4"}
                                    strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
                                    strokeDashoffset={-seg.offset}
                                    className="cursor-pointer transition-all"
                                    onMouseEnter={() => setHovered(i)}
                                    onMouseLeave={() => setHovered(null)}
                                />
                            ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                            {hovered !== null && segments[hovered] ? segments[hovered].value : total}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {hovered !== null && segments[hovered] ? segments[hovered].label : "Total"}
                        </span>
                    </div>
                </div>

                <div className="min-w-0 flex-1 w-full space-y-2">
                    {segments.map((seg, i) => (
                        <div
                            key={seg.label + i}
                            onMouseEnter={() => setHovered(i)}
                            onMouseLeave={() => setHovered(null)}
                            className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer transition-colors"
                        >
                            <div className="flex items-center gap-2 min-w-0">
                                <span
                                    className="w-3 h-3 rounded-full shrink-0"
                                    style={{ backgroundColor: seg.color }}
                                />
                                <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                                    {seg.label}
                                </span>
                            </div>
                            <span className="font-bold text-slate-900 dark:text-white tabular-nums ml-2">
                                {seg.value} ({total > 0 ? Math.round(seg.pct) : 0}%)
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
