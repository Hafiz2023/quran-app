import { config } from 'dotenv';
import { JsonRepository } from '../lib/repositories/jsonRepository';
import { getPlatformSettings } from '../lib/services/settingsService';
import { BACKUP_DATA_FILES } from '../lib/services/auditService';

config({ path: '.env.local' });
config({ path: '.env' });

async function main(): Promise<void> {
    if (!process.env.DATABASE_URL?.trim()) {
        throw new Error('DATABASE_URL is not configured in .env.local.');
    }

    const imported: Array<{ table: string; count: number }> = [];
    for (const fileName of BACKUP_DATA_FILES) {
        if (fileName === 'settings.json') {
            await getPlatformSettings();
            continue;
        }

        const repository = new JsonRepository<{ id: string | number }>(fileName);
        imported.push(await repository.importLocalFileToDatabase());
    }

    console.log(JSON.stringify({ success: true, imported }, null, 2));
}

main().catch((error: unknown) => {
    console.error('Failed to import JSON records into PostgreSQL:', error);
    process.exitCode = 1;
});
