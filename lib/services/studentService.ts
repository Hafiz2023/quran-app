import { NotFoundError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { getCurrentAbbreviatedDate } from '@/lib/utils/formatDate';
import { paginateByCursor, type CursorPage } from '@/lib/utils/pagination';
import type {
    BulkStudentInput,
    CreateStudentInput,
    FeeStatus,
    StudentStatus,
    UpdateStudentInput,
} from '@/lib/validators/studentValidator';
import { generateNextSerial } from './serialHelper';

export interface StudentRecord {
    id: number;
    serialNumber: string;
    name: string;
    email: string;
    course: string;
    phoneNumber?: string;
    address?: string;
    cnic?: string;
    country?: string;
    timezone?: string;
    preferredLanguage?: string;
    learningLevel?: string;
    progress: string;
    progressPercent?: number;
    status: StudentStatus | string;
    role?: string;
    assignedTutorId?: string;
    assignedTutorName?: string;
    preferredTimeSlot?: string;
    durationMinutes?: number;
    feeAmount: number;
    feeStatus: FeeStatus;
    feePaidAt?: string;
    remainingCredits: number;
    weeklyClassCount: number;
    joinDate: string;
    createdAt?: string;
    archivedAt?: string;
}

const studentRepo = new JsonRepository<StudentRecord>('students.json');

function normalizeStudent(raw: StudentRecord): StudentRecord {
    return {
        ...raw,
        feeAmount: typeof raw.feeAmount === 'number' ? raw.feeAmount : 85,
        feeStatus: raw.feeStatus === 'Paid' ? 'Paid' : 'Unpaid',
        durationMinutes: typeof raw.durationMinutes === 'number' ? raw.durationMinutes : 60,
        learningLevel: raw.learningLevel ?? 'Beginner',
        preferredLanguage: raw.preferredLanguage ?? 'English',
        country: raw.country ?? 'Global',
        timezone: raw.timezone ?? 'UTC',
        progressPercent: typeof raw.progressPercent === 'number' ? raw.progressPercent : 15,
        remainingCredits: typeof raw.remainingCredits === 'number' ? raw.remainingCredits : 4,
        weeklyClassCount: typeof raw.weeklyClassCount === 'number' ? raw.weeklyClassCount : 2,
        createdAt: raw.createdAt ?? new Date().toISOString(),
    };
}

export async function listStudents(): Promise<StudentRecord[]> {
    const all = await studentRepo.readAll();
    return all.filter((s) => !s.archivedAt).map(normalizeStudent);
}

export async function listStudentsPaginated(options: {
    cursor?: string | null;
    limit?: number;
    course?: string;
    feeStatus?: string;
    search?: string;
}): Promise<CursorPage<StudentRecord>> {
    let items = await listStudents();

    if (options.course && options.course !== 'All') {
        items = items.filter((s) => s.course === options.course);
    }

    if (options.feeStatus && options.feeStatus !== 'All') {
        items = items.filter((s) => s.feeStatus === options.feeStatus);
    }

    if (options.search?.trim()) {
        const q = options.search.toLowerCase().trim();
        items = items.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                s.email.toLowerCase().includes(q) ||
                (s.serialNumber ?? '').toLowerCase().includes(q) ||
                (s.course ?? '').toLowerCase().includes(q)
        );
    }

    return paginateByCursor(items, { cursor: options.cursor, limit: options.limit });
}

export async function getStudentById(id: string): Promise<StudentRecord> {
    const student = await studentRepo.findById(id);
    if (!student || student.archivedAt) {
        throw new NotFoundError('Student not found');
    }
    return normalizeStudent(student);
}

export async function findStudentByEmail(email: string): Promise<StudentRecord | null> {
    const normalizedEmail = email.toLowerCase().trim();
    const students = await listStudents();
    return students.find((s) => s.email.toLowerCase() === normalizedEmail) ?? null;
}

export async function createStudent(input: CreateStudentInput): Promise<StudentRecord> {
    const students = await studentRepo.readAll();
    const serialNumber = generateNextSerial(students, 'ST');
    const nowIso = new Date().toISOString();

    const student: StudentRecord = {
        id: Date.now(),
        serialNumber,
        name: input.name,
        email: input.email,
        course: input.course,
        ...(input.phoneNumber ? { phoneNumber: input.phoneNumber } : {}),
        ...(input.address ? { address: input.address } : {}),
        ...(input.cnic ? { cnic: input.cnic } : {}),
        country: input.country ?? 'Global',
        timezone: input.timezone ?? 'UTC',
        preferredLanguage: input.preferredLanguage ?? 'English',
        learningLevel: input.learningLevel ?? 'Beginner',
        ...(input.role ? { role: input.role } : {}),
        ...(input.assignedTutorId ? { assignedTutorId: input.assignedTutorId } : {}),
        ...(input.assignedTutorName ? { assignedTutorName: input.assignedTutorName } : {}),
        ...(input.preferredTimeSlot ? { preferredTimeSlot: input.preferredTimeSlot } : {}),
        durationMinutes: input.durationMinutes ?? 60,
        feeAmount: input.feeAmount ?? 85,
        feeStatus: input.feeStatus ?? 'Unpaid',
        ...(input.feeStatus === 'Paid' ? { feePaidAt: nowIso } : {}),
        remainingCredits: input.remainingCredits ?? 4,
        weeklyClassCount: input.weeklyClassCount ?? 2,
        progress: input.progress ?? 'Not Started',
        progressPercent: input.progressPercent ?? 10,
        status: input.status ?? 'Active',
        joinDate: getCurrentAbbreviatedDate(),
        createdAt: nowIso,
    };

    await studentRepo.writeAll([student, ...students]);
    return student;
}

export async function updateStudent(id: string, updates: UpdateStudentInput): Promise<StudentRecord> {
    const students = await studentRepo.readAll();
    const index = students.findIndex((s) => String(s.id) === id && !s.archivedAt);
    if (index === -1) {
        throw new NotFoundError('Student not found');
    }

    const existing = normalizeStudent(students[index]);
    const feePaidAt =
        updates.feeStatus === 'Paid'
            ? existing.feePaidAt ?? new Date().toISOString()
            : updates.feeStatus === 'Unpaid'
              ? undefined
              : existing.feePaidAt;

    const updated: StudentRecord = {
        ...existing,
        ...updates,
        feePaidAt,
        id: existing.id,
        serialNumber: existing.serialNumber,
    };

    students[index] = updated;
    await studentRepo.writeAll(students);
    return updated;
}

export async function adjustStudentCreditsByEmail(
    email: string,
    delta: number
): Promise<StudentRecord | null> {
    const students = await studentRepo.readAll();
    const normalized = email.toLowerCase().trim();
    const index = students.findIndex((s) => s.email.toLowerCase() === normalized && !s.archivedAt);
    if (index === -1) return null;

    const existing = normalizeStudent(students[index]);
    const nextCredits = Math.max(0, existing.remainingCredits + delta);
    const updated: StudentRecord = {
        ...existing,
        remainingCredits: nextCredits,
    };
    students[index] = updated;
    await studentRepo.writeAll(students);
    return updated;
}

export async function upsertStudentAssignmentByEmail(
    email: string,
    assignment: {
        name?: string;
        course?: string;
        phoneNumber?: string;
        country?: string;
        timezone?: string;
        preferredLanguage?: string;
        learningLevel?: string;
        progress?: string;
        progressPercent?: number;
        assignedTutorId?: string;
        assignedTutorName?: string;
        preferredTimeSlot?: string;
        durationMinutes?: number;
        feeAmount?: number;
        feeStatus?: FeeStatus;
        remainingCredits?: number;
        weeklyClassCount?: number;
    }
): Promise<StudentRecord> {
    const students = await studentRepo.readAll();
    const normalizedEmail = email.toLowerCase().trim();
    const idx = students.findIndex(
        (s) => s.email.toLowerCase() === normalizedEmail && !s.archivedAt
    );

    if (idx >= 0) {
        const current = normalizeStudent(students[idx]);
        const updated: StudentRecord = {
            ...current,
            ...(assignment.name ? { name: assignment.name } : {}),
            ...(assignment.course ? { course: assignment.course } : {}),
            ...(assignment.phoneNumber ? { phoneNumber: assignment.phoneNumber } : {}),
            ...(assignment.country ? { country: assignment.country } : {}),
            ...(assignment.timezone ? { timezone: assignment.timezone } : {}),
            ...(assignment.preferredLanguage ? { preferredLanguage: assignment.preferredLanguage } : {}),
            ...(assignment.learningLevel ? { learningLevel: assignment.learningLevel } : {}),
            ...(assignment.progress ? { progress: assignment.progress } : {}),
            ...(assignment.progressPercent !== undefined ? { progressPercent: assignment.progressPercent } : {}),
            ...(assignment.assignedTutorId ? { assignedTutorId: assignment.assignedTutorId } : {}),
            ...(assignment.assignedTutorName ? { assignedTutorName: assignment.assignedTutorName } : {}),
            ...(assignment.preferredTimeSlot ? { preferredTimeSlot: assignment.preferredTimeSlot } : {}),
            ...(assignment.durationMinutes ? { durationMinutes: assignment.durationMinutes } : {}),
            ...(assignment.feeAmount !== undefined ? { feeAmount: assignment.feeAmount } : {}),
            ...(assignment.feeStatus ? { feeStatus: assignment.feeStatus } : {}),
            ...(assignment.remainingCredits !== undefined ? { remainingCredits: assignment.remainingCredits } : {}),
            ...(assignment.weeklyClassCount !== undefined ? { weeklyClassCount: assignment.weeklyClassCount } : {}),
        };
        students[idx] = updated;
        await studentRepo.writeAll(students);
        return updated;
    }

    return createStudent({
        name: assignment.name ?? 'Student',
        email: normalizedEmail,
        course: assignment.course ?? 'Quran Reading',
        phoneNumber: assignment.phoneNumber,
        country: assignment.country,
        timezone: assignment.timezone,
        preferredLanguage: assignment.preferredLanguage,
        learningLevel: assignment.learningLevel,
        assignedTutorId: assignment.assignedTutorId,
        assignedTutorName: assignment.assignedTutorName,
        preferredTimeSlot: assignment.preferredTimeSlot,
        durationMinutes: assignment.durationMinutes,
        feeAmount: assignment.feeAmount,
        feeStatus: assignment.feeStatus ?? 'Unpaid',
        remainingCredits: assignment.remainingCredits,
        weeklyClassCount: assignment.weeklyClassCount,
        role: 'student',
        status: 'Active',
    });
}

export async function deleteStudent(id: string): Promise<void> {
    const students = await studentRepo.readAll();
    const index = students.findIndex((s) => String(s.id) === id && !s.archivedAt);
    if (index === -1) {
        throw new NotFoundError('Student not found');
    }
    students[index] = {
        ...students[index],
        archivedAt: new Date().toISOString(),
    };
    await studentRepo.writeAll(students);
}

export async function bulkUpdateStudents(input: BulkStudentInput): Promise<{ affected: number }> {
    const students = await studentRepo.readAll();
    const targetIds = new Set(input.ids);
    const nowIso = new Date().toISOString();
    let affected = 0;

    const updated = students.map((raw) => {
        if (!targetIds.has(String(raw.id)) || raw.archivedAt) return raw;
        const student = normalizeStudent(raw);
        affected += 1;

        if (input.action === 'delete') {
            return { ...student, archivedAt: nowIso };
        }
        if (input.action === 'set_fee_status' && input.feeStatus) {
            return {
                ...student,
                feeStatus: input.feeStatus,
                feePaidAt: input.feeStatus === 'Paid' ? student.feePaidAt ?? nowIso : undefined,
            };
        }
        return { ...student, status: input.status! };
    });

    await studentRepo.writeAll(updated);
    return { affected };
}
