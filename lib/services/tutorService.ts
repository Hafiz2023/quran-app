import { NotFoundError } from '@/lib/errors';
import { sendBrevoEmail, type BrevoDispatchResult } from '@/lib/external/brevoClient';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { getCurrentAbbreviatedDate } from '@/lib/utils/formatDate';
import { paginateByCursor, type CursorPage } from '@/lib/utils/pagination';
import type {
    BulkTutorInput,
    CreateTutorInput,
    RateMode,
    TutorInviteStatus,
    TutorStatus,
    UpdateTutorInput,
    VerificationStatus,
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
    subjects: string[];
    languages: string[];
    qualifications: string;
    certificateTitle?: string;
    verificationStatus: VerificationStatus;
    experienceYears: number;
    bio: string;
    availabilitySlots: string[];
    isAvailable: boolean;
    specialization?: string;
    rating: number;
    students: number;
    hourlyRate: number;
    perClassRate: number;
    rateMode: RateMode;
    hoursWorked: number;
    warningCount: number;
    disciplineNote?: string;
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
    subjects: string[];
    languages: string[];
    qualifications: string;
    verificationStatus: VerificationStatus;
    experienceYears: number;
    bio: string;
    availabilitySlots: string[];
    isAvailable: boolean;
    specialization?: string;
    rating: number;
    hourlyRate: number;
    perClassRate: number;
    rateMode: RateMode;
    students: number;
    status: string;
}

const tutorRepo = new JsonRepository<TutorRecord>('tutors.json');

const DEFAULT_AVAILABILITY = [
    '08:00 AM',
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '02:00 PM',
    '04:00 PM',
    '06:00 PM',
    '08:00 PM',
];

function parseSubjects(raw: TutorRecord): string[] {
    if (Array.isArray(raw.subjects) && raw.subjects.length > 0) return raw.subjects;
    if (raw.courses) {
        return raw.courses
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }
    return ['Noorani Qaida', 'Quran Reading', 'Tajweed'];
}

function normalizeTutor(raw: TutorRecord): TutorRecord {
    const subjects = parseSubjects(raw);
    return {
        ...raw,
        subjects,
        courses: raw.courses ?? subjects.join(', '),
        languages: Array.isArray(raw.languages) && raw.languages.length > 0 ? raw.languages : ['English', 'Arabic'],
        qualifications: raw.qualifications ?? raw.specialization ?? 'Ijazah in Hafs an Asim',
        verificationStatus: raw.verificationStatus ?? (raw.status === 'Active' ? 'Verified' : 'Pending'),
        experienceYears: typeof raw.experienceYears === 'number' ? raw.experienceYears : 4,
        bio:
            raw.bio ??
            'Certified online Quran instructor dedicated to Tajweed accuracy, student confidence, and structured progress.',
        availabilitySlots:
            Array.isArray(raw.availabilitySlots) && raw.availabilitySlots.length > 0
                ? raw.availabilitySlots
                : DEFAULT_AVAILABILITY,
        isAvailable: typeof raw.isAvailable === 'boolean' ? raw.isAvailable : raw.status === 'Active',
        hourlyRate: typeof raw.hourlyRate === 'number' ? raw.hourlyRate : 15,
        perClassRate: typeof raw.perClassRate === 'number' ? raw.perClassRate : 12,
        rateMode: raw.rateMode === 'per_class' ? 'per_class' : 'hourly',
        hoursWorked: typeof raw.hoursWorked === 'number' ? raw.hoursWorked : 0,
        warningCount: typeof raw.warningCount === 'number' ? raw.warningCount : 0,
        rating: typeof raw.rating === 'number' ? raw.rating : 4.8,
        students: typeof raw.students === 'number' ? raw.students : 0,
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
            subjects: t.subjects,
            languages: t.languages,
            qualifications: t.qualifications,
            verificationStatus: t.verificationStatus,
            experienceYears: t.experienceYears,
            bio: t.bio,
            availabilitySlots: t.availabilitySlots,
            isAvailable: t.isAvailable,
            specialization: t.specialization,
            rating: t.rating,
            hourlyRate: t.hourlyRate,
            perClassRate: t.perClassRate,
            rateMode: t.rateMode,
            students: t.students,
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
                (t.serialNumber ?? '').toLowerCase().includes(q) ||
                t.subjects.some((s) => s.toLowerCase().includes(q))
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
    const subjects =
        input.subjects && input.subjects.length > 0
            ? input.subjects
            : input.courses
              ? input.courses
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
              : ['Noorani Qaida', 'Quran Reading', 'Tajweed'];

    const tutor: TutorRecord = {
        id: Date.now(),
        serialNumber,
        name: input.name,
        email: input.email,
        country: input.country,
        ...(input.phoneNumber ? { phoneNumber: input.phoneNumber } : {}),
        ...(input.address ? { address: input.address } : {}),
        ...(input.cnic ? { cnic: input.cnic } : {}),
        courses: input.courses ?? subjects.join(', '),
        subjects,
        languages: input.languages && input.languages.length > 0 ? input.languages : ['English', 'Arabic'],
        qualifications: input.qualifications ?? input.specialization ?? 'Certified Quran Tutor',
        ...(input.certificateTitle ? { certificateTitle: input.certificateTitle } : {}),
        verificationStatus: input.verificationStatus ?? (input.status === 'Active' ? 'Verified' : 'Pending'),
        experienceYears: input.experienceYears ?? 2,
        bio: input.bio ?? 'Qualified Quran instructor ready to teach 1-on-1 online classes.',
        availabilitySlots:
            input.availabilitySlots && input.availabilitySlots.length > 0
                ? input.availabilitySlots
                : DEFAULT_AVAILABILITY,
        isAvailable: input.isAvailable ?? (input.status === 'Active'),
        ...(input.specialization ? { specialization: input.specialization } : {}),
        rating: input.rating ?? 4.8,
        students: input.students ?? 0,
        hourlyRate: input.hourlyRate ?? 15,
        perClassRate: input.perClassRate ?? 12,
        rateMode: input.rateMode ?? 'hourly',
        hoursWorked: input.hoursWorked ?? 0,
        warningCount: 0,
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
                <p><strong>Rate:</strong> $${tutor.hourlyRate.toFixed(2)}/hr</p>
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
    const nextSubjects =
        updates.subjects ??
        (updates.courses
            ? updates.courses
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
            : existing.subjects);

    const updated: TutorRecord = {
        ...existing,
        ...updates,
        subjects: nextSubjects,
        courses: updates.courses ?? nextSubjects.join(', '),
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
        hoursWorked: Number(Math.max(0, existing.hoursWorked + hoursToAdd).toFixed(2)),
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
