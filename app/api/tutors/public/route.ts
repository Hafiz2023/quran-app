import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/errors';
import { listPublicTutors } from '@/lib/services/tutorService';

export async function GET() {
    try {
        const tutors = await listPublicTutors();
        return NextResponse.json(tutors);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch available tutors.');
    }
}
