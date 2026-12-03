import { promises as fs } from 'fs';
import path from 'path';

export interface GatewayConfig {
    enabled: boolean;
    accountTitle: string;
    accountNumber: string;
    instructions: string;
}

export interface PlatformSettings {
    id: string;
    platformName: string;
    supportEmail: string;
    supportPhone: string;
    description: string;
    cancellationWindowHours: number;
    rescheduleWindowHours: number;
    absenceDeductionDollars: number;
    maxPdfUploadMb: number;
    notifyNewStudent: boolean;
    notifyTutorApplication: boolean;
    weeklyReportsEnabled: boolean;
    gateways: {
        JazzCash: GatewayConfig;
        EasyPaisa: GatewayConfig;
        'Bank Transfer': GatewayConfig;
        'Online Card': GatewayConfig;
    };
    updatedAt: string;
}

const DEFAULT_SETTINGS: PlatformSettings = {
    id: 'platform_settings',
    platformName: 'Qutor Academy',
    supportEmail: 'support@qutor.com',
    supportPhone: '+92 300 1234567',
    description: 'Advanced Online Quran Academy & Islamic Digital Library.',
    cancellationWindowHours: 4,
    rescheduleWindowHours: 2,
    absenceDeductionDollars: 10,
    maxPdfUploadMb: 25,
    notifyNewStudent: true,
    notifyTutorApplication: true,
    weeklyReportsEnabled: true,
    gateways: {
        JazzCash: {
            enabled: true,
            accountTitle: 'Qutor Islamic Academy',
            accountNumber: '0300-1234567',
            instructions: 'Send payment to JazzCash mobile account and enter the 12-digit TID.',
        },
        EasyPaisa: {
            enabled: true,
            accountTitle: 'Qutor Islamic Academy',
            accountNumber: '0345-7654321',
            instructions: 'Transfer via EasyPaisa App and submit the Transaction ID for instant verification.',
        },
        'Bank Transfer': {
            enabled: true,
            accountTitle: 'Qutor Online Quran Academy Pvt Ltd',
            accountNumber: 'PK36MEZN0002810104567890 (Meezan Bank)',
            instructions: 'Transfer via IBFT / Wire and paste bank reference number.',
        },
        'Online Card': {
            enabled: true,
            accountTitle: 'Qutor Checkout Gateway',
            accountNumber: 'Visa / Mastercard / Stripe',
            instructions: 'Instant encrypted card checkout with immediate subscription activation.',
        },
    },
    updatedAt: new Date().toISOString(),
};

const SETTINGS_FILE = path.join(process.cwd(), 'data', 'settings.json');

export async function getPlatformSettings(): Promise<PlatformSettings> {
    try {
        const raw = await fs.readFile(SETTINGS_FILE, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PlatformSettings>;
        return {
            ...DEFAULT_SETTINGS,
            ...parsed,
            gateways: {
                ...DEFAULT_SETTINGS.gateways,
                ...(parsed.gateways ?? {}),
            },
        };
    } catch {
        await fs.mkdir(path.dirname(SETTINGS_FILE), { recursive: true });
        await fs.writeFile(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), 'utf8');
        return DEFAULT_SETTINGS;
    }
}

export async function updatePlatformSettings(
    updates: Partial<PlatformSettings>
): Promise<PlatformSettings> {
    const current = await getPlatformSettings();
    const next: PlatformSettings = {
        ...current,
        ...updates,
        gateways: {
            ...current.gateways,
            ...(updates.gateways ?? {}),
        },
        id: 'platform_settings',
        updatedAt: new Date().toISOString(),
    };
    await fs.mkdir(path.dirname(SETTINGS_FILE), { recursive: true });
    const tmp = `${SETTINGS_FILE}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(next, null, 2), 'utf8');
    await fs.rename(tmp, SETTINGS_FILE);
    return next;
}
