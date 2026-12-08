import { hashPassword, verifyPassword, type SessionPayload, type UserRole } from '@/lib/auth/session';
import { ConflictError, ServiceUnavailableError, UnauthorizedError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import type { LoginInput, SignupInput } from '@/lib/validators/authValidator';
import { createLead, type LeadRecord } from './leadService';
import { createStudent, findStudentByEmail } from './studentService';
import { createTutor, findTutorByEmail, listTutors } from './tutorService';

export interface UserRecord {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    passwordHash: string;
    createdAt: string;
}

const userRepo = new JsonRepository<UserRecord>('users.json');

async function ensureSeedUsers(): Promise<UserRecord[]> {
    const existing = await userRepo.readAll();
    if (existing.length > 0) return existing;

    const now = new Date().toISOString();
    const seeded: UserRecord[] = [
        {
            id: 'usr_admin_1',
            email: 'admin@qutor.com',
            name: 'Super Admin',
            role: 'admin',
            passwordHash: hashPassword('Admin@1234'),
            createdAt: now,
        },
        {
            id: 'usr_student_1',
            email: 'student@qutor.com',
            name: 'Amina Tariq',
            role: 'student',
            passwordHash: hashPassword('Student@1234'),
            createdAt: now,
        },
        {
            id: 'usr_tutor_1',
            email: 'ahmed@qutor.com',
            name: 'Sheikh Ahmed',
            role: 'tutor',
            passwordHash: hashPassword('Tutor@1234'),
            createdAt: now,
        },
    ];
    await userRepo.writeAll(seeded);

    // Ensure demo student has an assigned tutor & time slot for immediate /dashboard preview
    const existingStudent = await findStudentByEmail('student@qutor.com');
    if (!existingStudent) {
        const tutors = await listTutors();
        const primaryTutor = tutors[0];
        await createStudent({
            name: 'Amina Tariq',
            email: 'student@qutor.com',
            course: 'Tajweed',
            assignedTutorId: primaryTutor ? String(primaryTutor.id) : '1',
            assignedTutorName: primaryTutor?.name ?? 'Sheikh Ahmed',
            preferredTimeSlot: 'Mon & Wed · 04:00 PM UTC',
            durationMinutes: 60,
            feeAmount: 85,
            feeStatus: 'Paid',
            status: 'Active',
            role: 'student',
        });
    }

    return seeded;
}

export async function authenticateUser(input: LoginInput): Promise<Omit<SessionPayload, 'exp'>> {
    const users = await ensureSeedUsers();
    const normalizedEmail = input.email.toLowerCase().trim();
    const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user || !verifyPassword(input.password, user.passwordHash)) {
        throw new UnauthorizedError('Invalid email or password.');
    }

    return {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
    };
}

export async function registerUser(
    input: SignupInput,
    idempotencyKey?: string,
    options: { sendConfirmationEmail?: boolean; sendTutorInvite?: boolean } = {}
): Promise<{
    sessionUser: Omit<SessionPayload, 'exp'>;
    lead: LeadRecord;
}> {
    const users = await ensureSeedUsers();
    const normalizedEmail = input.email.toLowerCase().trim();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        throw new ConflictError('An account with this email already exists.');
    }

    const fullName = `${input.firstName} ${input.lastName}`.trim();
    const userId = `usr_${Date.now()}`;
    const newUser: UserRecord = {
        id: userId,
        email: normalizedEmail,
        name: fullName,
        role: input.role,
        passwordHash: hashPassword(input.password),
        createdAt: new Date().toISOString(),
    };

    await userRepo.writeAll([newUser, ...users]);
    const savedUser = await userRepo.findById(userId);
    if (!savedUser || savedUser.email !== normalizedEmail || savedUser.role !== input.role) {
        throw new ServiceUnavailableError('We could not confirm that your account was saved. Please try again.');
    }

    let selectedTutorName: string | undefined;
    if (input.role === 'student') {
        if (input.selectedTutorId) {
            const tutors = await listTutors();
            const match = tutors.find((t) => String(t.id) === input.selectedTutorId);
            selectedTutorName = match?.name;
        }
        const existingStudent = await findStudentByEmail(normalizedEmail);
        if (!existingStudent) {
            await createStudent({
                name: fullName,
                email: normalizedEmail,
                course: input.course || 'Not Assigned',
                assignedTutorId: input.selectedTutorId,
                assignedTutorName: selectedTutorName,
                preferredTimeSlot: input.preferredTimeSlot,
                progress: 'New',
                status: 'Active',
                role: 'student',
                feeStatus: 'Unpaid',
            });
        }
        if (!(await findStudentByEmail(normalizedEmail))) {
            throw new ServiceUnavailableError('We could not confirm that your student profile was saved. Please try again.');
        }
    } else {
        const existingTutor = await findTutorByEmail(normalizedEmail);
        if (!existingTutor) {
            await createTutor({
                name: fullName,
                email: normalizedEmail,
                country: input.country || 'Global',
                specialization: 'General',
                status: 'Pending Approval',
                sendInvite: options.sendTutorInvite ?? true,
            });
        }
        if (!(await findTutorByEmail(normalizedEmail))) {
            throw new ServiceUnavailableError('We could not confirm that your tutor profile was saved. Please try again.');
        }
    }

    const { lead } = await createLead(
        {
            fullName,
            email: normalizedEmail,
            submittedRole: input.role,
            roleConfirmed: true,
            course: input.course,
            selectedTutorId: input.selectedTutorId,
            selectedTutorName,
            preferredTime: input.preferredTimeSlot,
            durationMinutes: 60,
            source: 'signup',
        },
        {
            idempotencyKey,
            ...(options.sendConfirmationEmail === undefined
                ? {}
                : { sendConfirmationEmail: options.sendConfirmationEmail }),
        }
    );

    return {
        sessionUser: {
            userId,
            email: normalizedEmail,
            name: fullName,
            role: input.role,
        },
        lead,
    };
}
