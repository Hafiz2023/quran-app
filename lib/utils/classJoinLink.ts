export type ClassCallPlatform =
    | "Zoom"
    | "Google Meet"
    | "Microsoft Teams"
    | "Qutor Classroom"
    | "Phone / WhatsApp";

export function getClassJoinHref(
    platform: ClassCallPlatform | undefined,
    link: string | undefined
): string | undefined {
    if (!link) return undefined;

    try {
        const url = new URL(link);
        if ((url.protocol === "https:" || url.protocol === "http:") && url.hostname) {
            return url.toString();
        }
    } catch {
        // A phone number is also a valid joining detail for phone and WhatsApp calls.
    }

    if (platform === "Phone / WhatsApp" && /^\+?[\d\s()-]{7,25}$/.test(link)) {
        const number = link.replace(/[^\d+]/g, "");
        const digits = number.replace(/\D/g, "");
        if (digits.length >= 7 && digits.length <= 15) {
            return `tel:${number}`;
        }
    }

    return undefined;
}
