import { NotFoundError } from '@/lib/errors';
import { sendBrevoEmail, type BrevoDispatchResult } from '@/lib/external/brevoClient';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { getCurrentAbbreviatedDate } from '@/lib/utils/formatDate';
import { paginateByCursor, type CursorPage } from '@/lib/utils/pagination';
import type {
    CreateLeadInput,
    LeadRole,
    LeadSource,
    LeadStatus,
    UpdateLeadInput,
} from '@/lib/validators/leadValidator';
import { generateNextSerial } from './serialHelper';

export interface LeadRecord {
    id: number;
    serialNumber: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    submittedRole: LeadRole;
    roleConfirmed: true;
    course?: string;
    plan?: string;
    selectedTutorId?: string;
    selectedTutorName?: string;
    preferredDate?: string;
    preferredTime?: string;
    durationMinutes: number;
    source: LeadSource;
    status: LeadStatus;
    notes?: string;
    submittedLabel: string;
    createdAt: string;
    archivedAt?: string;
}

const leadRepo = new JsonRepository<LeadRecord>('leads.json');

export async function listLeads(): Promise<LeadRecord[]> {
    const all = await leadRepo.readAll();
    return all.filter((l) => !l.archivedAt && l.status !== 'Archived');
}

export async function listLeadsPaginated(options: {
    cursor?: string | null;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
}): Promise<CursorPage<LeadRecord>> {
    let items = await listLeads();

    if (options.role && options.role !== 'All') {
        items = items.filter((l) => l.submittedRole === options.role);
    }
    if (options.status && options.status !== 'All') {
        items = items.filter((l) => l.status === options.status);
    }
    if (options.search?.trim()) {
        const q = options.search.toLowerCase().trim();
        items = items.filter(
            (l) =>
                l.fullName.toLowerCase().includes(q) ||
                l.email.toLowerCase().includes(q) ||
                l.serialNumber.toLowerCase().includes(q) ||
                (l.selectedTutorName ?? '').toLowerCase().includes(q)
        );
    }

    return paginateByCursor(items, { cursor: options.cursor, limit: options.limit });
}

export async function listLeadsForUser(email: string): Promise<LeadRecord[]> {
    const normalized = email.toLowerCase().trim();
    const leads = await listLeads();
    return leads.filter((l) => l.email.toLowerCase() === normalized);
}

export async function createLead(
    input: CreateLeadInput,
    options: { idempotencyKey?: string; sendConfirmationEmail?: boolean } = {}
): Promise<{ lead: LeadRecord; emailDispatch?: BrevoDispatchResult }> {
    const leads = await leadRepo.readAll();
    const serialNumber = generateNextSerial(leads, 'LD');
    const nowIso = new Date().toISOString();

    const record: LeadRecord = {
        id: Date.now(),
        serialNumber,
        fullName: input.fullName,
        email: input.email,
        ...(input.phoneNumber ? { phoneNumber: input.phoneNumber } : {}),
        submittedRole: input.submittedRole,
        roleConfirmed: true,
        ...(input.course ? { course: input.course } : {}),
        ...(input.plan ? { plan: input.plan } : {}),
        ...(input.selectedTutorId ? { selectedTutorId: input.selectedTutorId } : {}),
        ...(input.selectedTutorName ? { selectedTutorName: input.selectedTutorName } : {}),
        ...(input.preferredDate ? { preferredDate: input.preferredDate } : {}),
        ...(input.preferredTime ? { preferredTime: input.preferredTime } : {}),
        durationMinutes: input.durationMinutes,
        source: input.source,
        status: 'New',
        ...(input.notes ? { notes: input.notes } : {}),
        submittedLabel: getCurrentAbbreviatedDate(),
        createdAt: nowIso,
    };

    await leadRepo.writeAll([record, ...leads]);

    let emailDispatch: BrevoDispatchResult | undefined;
    if (options.sendConfirmationEmail !== false) {
        emailDispatch = await sendBrevoEmail({
            toEmail: record.email,
            toName: record.fullName,
            templateType: 'lead_confirmation',
            idempotencyKey: options.idempotencyKey ?? `lead-${record.serialNumber}-${record.email}`,
            subject: `Qutor Lead Confirmation (${record.serialNumber})`,
            htmlContent: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
                    <h2 style="color: #059669;">Assalamu Alaikum ${record.fullName},</h2>
                    <p>Thank you for confirming your registration as a <strong>${record.submittedRole}</strong>.</p>
                    <p><strong>Reference:</strong> ${record.serialNumber}</p>
                    ${record.selectedTutorName ? `<p><strong>Selected Tutor:</strong> ${record.selectedTutorName}</p>` : ''}
                    ${record.preferredTime ? `<p><strong>Selected Time:</strong> ${record.preferredTime}</p>` : ''}
                </div>
            `.trim(),
        });
    }

    return { lead: record, emailDispatch };
}

export async function updateLeadStatus(id: string, input: UpdateLeadInput): Promise<LeadRecord> {
    const leads = await leadRepo.readAll();
    const index = leads.findIndex((l) => String(l.id) === id && !l.archivedAt);
    if (index === -1) {
        throw new NotFoundError('Lead not found');
    }
    const updated: LeadRecord = {
        ...leads[index],
        ...(input.status ? { status: input.status } : {}),
        ...(input.status === 'Archived' ? { archivedAt: new Date().toISOString() } : {}),
    };
    leads[index] = updated;
    await leadRepo.writeAll(leads);
    return updated;
}
