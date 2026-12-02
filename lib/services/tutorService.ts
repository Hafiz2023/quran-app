import { NotFoundError } from '@/lib/errors';
import { sendBrevoEmail, type BrevoDispatchResult } from '@/lib/external/brevoClient';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { getCurrentAbbreviatedDate } from '@/lib/utils/formatDate';
import { paginateByCursor, type CursorPage } from '@/lib/utils/pagination';
import type {
    BulkTutorInput,
    CreateTutorInput,
    TutorInviteStatus,
    TutorStatus,
    UpdateTutorInput,
} from '@/lib/validators/tutorValidator';
import { generateNextSerial } from './serialHelper';

export interface TutorRecord {
    id: number;
    serialNumber?: string;
    name: string;
    email: string;
    country: string;
    phoneNumber?: string;
    address?: string;
    cnic?: string;
    courses?: string;
    specialization?: string;
    rating: number;
    students: number;
    hourlyRate: number;
    hoursWorked: number;
    status: TutorStatus | string;
    inviteStatus: TutorInviteStatus;
    invitedAt?: string;
    joinDate?: string;
    createdAt?: string;
    archivedAt?: string;
}

export interface PublicTutorView {
    id: number;
    serialNumber?: string;
    name: string;
    country: string;
    courses?: string;
    specialization?: string;
    rating: number;
    hourlyRate: number;
    status: string;
}

const tutorRepo = new JsonRepository<TutorRecord>('tutors.json');

function normalizeTutor(raw: TutorRecord): TutorRecord {
    return {
        ...raw,
        hourlyRate: typeof raw.hourlyRate === 'number' ? raw.hourlyRate : 15,
        hoursWorked: typeof raw.hoursWorked === 'number' ? raw.hoursWorked : 12,
        inviteStatus: raw.inviteStatus ?? 'Not Invited',
        createdAt: raw.createdAt ?? new Date().toISOString(),
    };
}

export async function listTutors(): Promise<TutorRecord[]> {
    const all = await tutorRepo.readAll();
    return all.filter((t) => !t.archivedAt).map(normalizeTutor);
}

export async function listPublicTutors(): Promise<PublicTutorView[]> {
    const tutors = await listTutors();
    return tutors
        .filter((t) => t.status === 'Active')
        .map((t) => ({
            id: t.id,
            serialNumber: t.serialNumber,
            name: t.name,
            country: t.country,
            courses: t.courses,
            specialization: t.specialization,
            rating: t.rating,
            hourlyRate: t.hourlyRate,
            status: t.status,
        }));
}

export async function listTutorsPaginated(options: {
    cursor?: string | null;
    limit?: number;
    status?: string;
    search?: string;
}): Promise<CursorPage<TutorRecord>> {
    let items = await listTutors();

    if (options.status && options.status !== 'All') {
        items = items.filter((t) => t.status === options.status);
    }

    if (options.search?.trim()) {
        const q = options.search.toLowerCase().trim();
        items = items.filter(
            (t) =>
                t.name.toLowerCase().includes(q) ||
                t.email.toLowerCase().includes(q) ||
                (t.country ?? '').toLowerCase().includes(q) ||
                (t.serialNumber ?? '').toLowerCase().includes(q)
        );
    }

    return paginateByCursor(items, { cursor: options.cursor, limit: options.limit });
}

export async function getTutorById(id: string): Promise<TutorRecord> {
    const tutor = await tutorRepo.findById(id);
    if (!tutor || tutor.archivedAt) {
        throw new NotFoundError('Tutor not found');
    }
    return normalizeTutor(tutor);
}

export async function findTutorByEmail(email: string): Promise<TutorRecord | null> {
    const normalizedEmail = email.toLowerCase().trim();
    const tutors = await listTutors();
    return tutors.find((t) => t.email.toLowerCase() === normalizedEmail) ?? null;
}

export async function createTutor(input: CreateTutorInput): Promise<{
    tutor: TutorRecord;
    inviteDispatch?: BrevoDispatchResult;
}> {
    const tutors = await tutorRepo.readAll();
    const serialNumber = generateNextSerial(tutors, 'TU');
    const nowIso = new Date().toISOString();

    const tutor: TutorRecord = {
        id: Date.now(),
        serialNumber,
        name: input.name,
        email: input.email,
        country: input.country,
        ...(input.phoneNumber ? { phoneNumber: input.phoneNumber } : {}),
        ...(input.address ? { address: input.address } : {}),
        ...(input.cnic ? { cnic: input.cnic } : {}),
        ...(input.courses ? { courses: input.courses } : {}),
        ...(input.specialization ? { specialization: input.specialization } : {}),
        rating: input.rating ?? 0,
        students: input.students ?? 0,
        hourlyRate: input.hourlyRate ?? 15,
        hoursWorked: input.hoursWorked ?? 0,
        status: input.status ?? 'Pending Approval',
        inviteStatus: 'Not Invited',
        joinDate: getCurrentAbbreviatedDate(),
        createdAt: nowIso,
    };

    await tutorRepo.writeAll([tutor, ...tutors]);

    if (input.sendInvite) {
        const result = await inviteTutorViaBrevo(String(tutor.id), `invite-${tutor.id}-${Date.now()}`);
        return { tutor: result.tutor, inviteDispatch: result.dispatch };
    }

    return { tutor };
}

export async function inviteTutorViaBrevo(
    id: string,
    idempotencyKey?: string
): Promise<{ tutor: TutorRecord; dispatch: BrevoDispatchResult }> {
    const tutors = await tutorRepo.readAll();
    const index = tutors.findIndex((t) => String(t.id) === id && !t.archivedAt);
    if (index === -1) {
        throw new NotFoundError('Tutor not found');
    }

    const tutor = normalizeTutor(tutors[index]);
    const key = idempotencyKey?.trim() || `tutor-invite-${tutor.id}-${tutor.email}`;
    const portalUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || 'http://localhost:3000';

    const dispatch = await sendBrevoEmail({
        toEmail: tutor.email,
        toName: tutor.name,
        templateType: 'tutor_invite',
        idempotencyKey: key,
        subject: 'You are invited to teach at Qutor Academy',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
                <h2 style="color: #059669;">Assalamu Alaikum ${tutor.name},</h2>
                <p>You have been invited to join <strong>Qutor Academy</strong> as a Quran Tutor (${tutor.courses || 'Quran & Tajweed'}).</p>
                <p><strong>Hourly Rate:</strong> $${tutor.hourlyRate.toFixed(2)}/hr</p>
                <p>Sign in to your Tutor Dashboard to view your schedule and assigned students:</p>
                <p><a href="${portalUrl}/login?role=tutor" style="display:inline-block;padding:10px 20px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">Open Tutor Dashboard</a></p>
            </div>
        `.trim(),
    });

    const nextInviteStatus: TutorInviteStatus = dispatch.delivered
        ? 'Invited'
        : dispatch.mode === 'queued_dlq'
          ? 'Failed (DLQ)'
          : tutor.inviteStatus;

    const updated: TutorRecord = {
        ...tutor,
        inviteStatus: nextInviteStatus,
        invitedAt: new Date().toISOString(),
    };

    tutors[index] = updated;
    await tutorRepo.writeAll(tutors);

    return { tutor: updated, dispatch };
}

export async function updateTutor(id: string, updates: UpdateTutorInput): Promise<TutorRecord> {
    const tutors = await tutorRepo.readAll();
    const index = tutors.findIndex((t) => String(t.id) === id && !t.archivedAt);
    if (index === -1) {
        throw new NotFoundError('Tutor not found');
    }

    const existing = normalizeTutor(tutors[index]);
    const updated: TutorRecord = {
        ...existing,
        ...updates,
        id: existing.id,
        serialNumber: existing.serialNumber,
    };

    tutors[index] = updated;
    await tutorRepo.writeAll(tutors);
    return updated;
}

export async function logTutorHours(id: string, hoursToAdd: number): Promise<TutorRecord> {
    const tutors = await tutorRepo.readAll();
    const index = tutors.findIndex((t) => String(t.id) === id && !t.archivedAt);
    if (index === -1) {
        throw new NotFoundError('Tutor not found');
    }
    const existing = normalizeTutor(tutors[index]);
    const updated: TutorRecord = {
        ...existing,
        hoursWorked: Number((existing.hoursWorked + hoursToAdd).toFixed(2)),
    };
    tutors[index] = updated;
    await tutorRepo.writeAll(tutors);
    return updated;
}

export async function deleteTutor(id: string): Promise<void> {
    const tutors = await tutorRepo.readAll();
    const index = tutors.findIndex((t) => String(t.id) === id && !t.archivedAt);
    if (index === -1) {
        throw new NotFoundError('Tutor not found');
    }
    tutors[index] = {
        ...tutors[index],
        archivedAt: new Date().toISOString(),
    };
    await tutorRepo.writeAll(tutors);
}

export async function bulkUpdateTutors(input: BulkTutorInput): Promise<{ affected: number }> {
    const tutors = await tutorRepo.readAll();
    const targetIds = new Set(input.ids);
    const nowIso = new Date().toISOString();
    let affected = 0;

    const updated = tutors.map((raw) => {
        if (!targetIds.has(String(raw.id)) || raw.archivedAt) return raw;
        const tutor = normalizeTutor(raw);
        affected += 1;
        if (input.action === 'delete') {
            return { ...tutor, archivedAt: nowIso };
        }
        return { ...tutor, status: input.status! };
    });

    await tutorRepo.writeAll(updated);
    return { affected };
}
