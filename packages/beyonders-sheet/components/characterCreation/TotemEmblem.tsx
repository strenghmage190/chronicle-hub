import React from "react";

const engravings = {
    body: (
        <>
            <path d="m25 41 22-25 4-1-1 6-21 23m-7-9 13 11m-12-5-5 6 3 2 5-6" />
            <circle cx="22" cy="26" r="8" strokeDasharray="4 2" />
            <path d="M12 26h6l2-5 3 10 2-5h6" />
        </>
    ),
    masks: (
        <>
            <path d="M13 22q12 5 25-2 1 20-12 24-12-4-13-22Zm5 6 5 1m6-1 5-2m-12 9q4 4 8-1" />
            <path d="m39 42 8-14m-7 10q6 0 9-4m-5-10-1-5 5-3 5 4-2 7-6 2-4-4Zm2-3 4-2 1 4-4 1Z" />
        </>
    ),
    ether: (
        <>
            <circle cx="32" cy="31" r="17" />
            <ellipse cx="32" cy="31" rx="21" ry="9" transform="rotate(-45 32 31)" />
            <path d="M17 31q15-16 30 0-15 16-30 0Zm15-22v7m0 31v8" />
            <circle cx="32" cy="31" r="4" />
        </>
    ),
    steel: (
        <>
            <path d="M11 20h30v5H27l-4 6-3 9-6-3 4-12h-7Zm13 5q0 9 7 4l1-4" />
            <circle cx="23" cy="22" r="4" />
            <path d="m29 43 18-20 4-3-2 7-17 19m-7-7 11 10m-8-5-5 6" />
        </>
    ),
    court: (
        <>
            <path d="m14 20 6 5 5-9 5 9 6-5-3 13H17Zm3 16h16M18 40h15q0 9-8 9-7 0-7-9Zm7 9v4m-5 0h10" />
            <path d="m35 44 14-26q-12-1-14 17l5-2m0-3 7-4" />
        </>
    ),
    archive: (
        <>
            <path d="M10 36q8-3 17 1 8-4 17-1v12q-9-2-17 2-9-4-17-2Zm17 1v13" />
            <circle cx="33" cy="24" r="9" />
            <path d="m40 31 9 9" />
            <circle cx="15" cy="20" r="3" />
            <path d="m17 23 7 8m-4-5-3 3" />
        </>
    ),
};
export type Emblem = keyof typeof engravings;

export function TotemEmblem({ emblem, className }: { emblem: Emblem; className?: string }) {
    return (
        <svg
            viewBox="0 0 64 64"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <circle cx="32" cy="32" r="29" />
            <circle cx="32" cy="32" r="26" strokeDasharray="1 4" />
            {engravings[emblem]}
        </svg>
    );
}
