import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { handleApiError } from '@/lib/errors';
import { listReplacementHistory } from '@/lib/services/replacementService';
import { findTutorByEmail } from '@/lib/services/tutorService';

export async function GET() {
    try {
        const session = await requireSession();
        const all = await listReplacementHistory();

        if (session.role === 'admin') {
            return NextResponse.json({ replacements: all });
        }
        if (session.role === 'student') {
            const normalized = session.email.toLowerCase();
            return NextResponse.json({
                replacements: all.filter((r) => r.studentEmail.toLowerCase() === normalized),
            });
        }

        const tutor = await findTutorByEmail(session.email);
        const tid = tutor ? String(tutor.id) : '';
        return NextResponse.json({
            replacements: all.filter(
                (r) => r.originalTutorId === tid || r.replacementTutorId === tid
            ),
        });
    } catch (error) {
        return handleApiError(error, 'Failed to load replacement history.');
    }
}
