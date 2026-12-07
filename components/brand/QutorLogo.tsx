import React from "react";

interface QutorLogoProps {
    size?: number;
    className?: string;
}

/**
 * Vector SVG emblem for Qutor Online Quran Academy:
 * Islamic 8-point star (Rub el Hizb) framing an open Mushaf and crescent.
 */
export function QutorLogo({ size = 48, className = "" }: QutorLogoProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-label="Qutor Academy Logo"
        >
            <defs>
                <linearGradient id="qutorEmerald" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#047857" />
                </linearGradient>
                <linearGradient id="qutorGold" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
            </defs>

            {/* Outer Rub el Hizb (two rotated squares) */}
            <rect
                x="13"
                y="13"
                width="38"
                height="38"
                rx="6"
                fill="url(#qutorEmerald)"
                stroke="url(#qutorGold)"
                strokeWidth="2.2"
            />
            <rect
                x="13"
                y="13"
                width="38"
                height="38"
                rx="6"
                transform="rotate(45 32 32)"
                fill="url(#qutorEmerald)"
                stroke="url(#qutorGold)"
                strokeWidth="2.2"
            />

            {/* Inner circular seal */}
            <circle cx="32" cy="32" r="18" fill="#064E3B" stroke="#FBBF24" strokeWidth="1.2" />

            {/* Crescent accent at top */}
            <path
                d="M34.6 18.2C32.4 18.4 30.8 20.1 30.8 22.3C30.8 24.5 32.5 26.2 34.7 26.4C32.1 27.1 29.3 25.4 28.9 22.7C28.5 20.0 30.7 17.6 33.4 17.8C33.8 17.8 34.2 18.0 34.6 18.2Z"
                fill="#FCD34D"
            />

            {/* Open Quran Book */}
            <path
                d="M19.5 28.5C23.5 27.2 28.2 28.1 32 30.6C35.8 28.1 40.5 27.2 44.5 28.5V41.5C40.5 40.2 35.8 41.0 32 43.4C28.2 41.0 23.5 40.2 19.5 41.5V28.5Z"
                fill="#FFFFFF"
                stroke="#FDE68A"
                strokeWidth="1.3"
                strokeLinejoin="round"
            />
            <line x1="32" y1="30.6" x2="32" y2="43.4" stroke="#059669" strokeWidth="1.4" />
            <path d="M22.5 32.5H28.5M22.5 35.5H28.5M35.5 32.5H41.5M35.5 35.5H41.5" stroke="#10B981" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
    );
}
