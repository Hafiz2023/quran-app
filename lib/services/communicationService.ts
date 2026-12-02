import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { getCurrentAbbreviatedDate } from '@/lib/utils/formatDate';
import type { CreateBookingInput, CreateMessageInput } from '@/lib/validators/communicationValidator';
import { createLead, type LeadRecord } from './leadService';
import { generateNextSerial } from './serialHelper';
import { upsertStudentAssignmentByEmail } from './studentService';

export interface MessageRecord {
    id: number;
    sender: string;
    email: string;
    phone?: string;
    address?: string;
    subject: string;
    preview: string;
    fullMessage: string;
    time: string;
    unread: boolean;
    createdAt?: string;
}

export interface BookingRecord {
    id: number;
    bookingRef: string;
    serialNumber?: string;
    studentName: string;
    email: string;
    phone: string;
    course: string;
    plan: string;
    date: string;
    time: string;
    durationMinutes: number;
    tutorId?: string;
    tutorName?: string;
    submittedRole: 'student' | 'tutor';
    roleConfirmed: true;
    status: string;
    createdAt: string;
}

export interface NewsletterRecord {
    id: number;
    email: string;
    subscribedAt: string;
}

const messageRepo = new JsonRepository<MessageRecord>('messages.json');
const bookingRepo = new JsonRepository<BookingRecord>('bookings.json');
const newsletterRepo = new JsonRepository<NewsletterRecord>('newsletter.json');

export async function listMessages(): Promise<MessageRecord[]> {
    return messageRepo.readAll();
}

export async function createMessage(input: CreateMessageInput): Promise<MessageRecord[]> {
    const messages = await messageRepo.readAll();
    const preview =
        input.fullMessage.length > 90
            ? `${input.fullMessage.slice(0, 90)}...`
            : input.fullMessage;

    const record: MessageRecord = {
        id: Date.now(),
        sender: input.sender,
        email: input.email,
        ...(input.phone ? { phone: input.phone } : {}),
        ...(input.address ? { address: input.address } : {}),
        subject: input.subject,
        preview,
        fullMessage: input.fullMessage,
        time: getCurrentAbbreviatedDate(),
        unread: true,
        createdAt: new Date().toISOString(),
    };

    const updated = [record, ...messages];
    await messageRepo.writeAll(updated);

    if (input.submittedRole && input.roleConfirmed) {
        await createLead({
            fullName: input.sender,
            email: input.email,
            phoneNumber: input.phone,
            submittedRole: input.submittedRole,
            roleConfirmed: true,
            source: 'contact',
            durationMinutes: 60,
            notes: `${input.subject}: ${input.fullMessage}`,
        });
    }

    return updated;
}

export async function listBookings(): Promise<BookingRecord[]> {
    return bookingRepo.readAll();
}

export async function listBookingsForStudent(email: string): Promise<BookingRecord[]> {
    const normalized = email.toLowerCase().trim();
    const bookings = await bookingRepo.readAll();
    return bookings.filter((b) => b.email.toLowerCase() === normalized);
}

export async function listBookingsForTutor(tutorId: string, tutorName: string): Promise<BookingRecord[]> {
    const bookings = await bookingRepo.readAll();
    const normalizedName = tutorName.toLowerCase().trim();
    return bookings.filter(
        (b) =>
            (b.tutorId && b.tutorId === tutorId) ||
            (b.tutorName && b.tutorName.toLowerCase().trim() === normalizedName)
    );
}

export async function createBooking(
    input: CreateBookingInput,
    idempotencyKey?: string
): Promise<{ booking: BookingRecord; lead: LeadRecord }> {
    const bookings = await bookingRepo.readAll();
    const bookingRef = generateNextSerial(
        bookings.map((b) => ({ serialNumber: b.bookingRef })),
        'BK'
    );

    const record: BookingRecord = {
        id: Date.now(),
        bookingRef,
        studentName: input.studentName,
        email: input.email,
        phone: input.phone,
        course: input.course,
        plan: input.plan,
        date: input.date,
        time: input.time,
        durationMinutes: input.durationMinutes,
        ...(input.tutorId ? { tutorId: input.tutorId } : {}),
        ...(input.tutorName ? { tutorName: input.tutorName } : {}),
        submittedRole: input.submittedRole,
        roleConfirmed: true,
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
    };

    await bookingRepo.writeAll([record, ...bookings]);

    const { lead } = await createLead(
        {
            fullName: input.studentName,
            email: input.email,
            phoneNumber: input.phone,
            submittedRole: input.submittedRole,
            roleConfirmed: true,
            course: input.course,
            selectedTutorId: input.tutorId,
            selectedTutorName: input.tutorName,
            preferredDate: input.date,
            preferredTime: input.time,
            durationMinutes: input.durationMinutes,
            source: 'book_trial',
        },
        { idempotencyKey }
    );

    if (input.submittedRole === 'student') {
        await upsertStudentAssignmentByEmail(input.email, {
            name: input.studentName,
            course: input.course,
            phoneNumber: input.phone,
            assignedTutorId: input.tutorId,
            assignedTutorName: input.tutorName,
            preferredTimeSlot: `${input.date} · ${input.time}`,
            durationMinutes: input.durationMinutes,
        });
    }

    return { booking: record, lead };
}

export async function subscribeNewsletter(email: string): Promise<NewsletterRecord> {
    const items = await newsletterRepo.readAll();
    const normalized = email.toLowerCase().trim();
    const existing = items.find((item) => item.email.toLowerCase() === normalized);
    if (existing) return existing;

    const record: NewsletterRecord = {
        id: Date.now(),
        email: normalized,
        subscribedAt: new Date().toISOString(),
    };
    await newsletterRepo.writeAll([record, ...items]);
    return record;
}
