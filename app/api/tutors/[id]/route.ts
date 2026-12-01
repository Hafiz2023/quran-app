
import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dataFilePath = path.join(process.cwd(), 'data', 'tutors.json');

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const fileContents = await fs.readFile(dataFilePath, 'utf8');
        const tutors = JSON.parse(fileContents);

        const tutor = tutors.find((s: any) => s.id.toString() === id);

        if (!tutor) {
            return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
        }

        return NextResponse.json(tutor);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch tutor' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const updates = await request.json();

        const fileContents = await fs.readFile(dataFilePath, 'utf8');
        let tutors = JSON.parse(fileContents);

        const index = tutors.findIndex((s: any) => s.id.toString() === id);

        if (index === -1) {
            return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
        }

        tutors[index] = { ...tutors[index], ...updates };

        await fs.writeFile(dataFilePath, JSON.stringify(tutors, null, 2), 'utf8');

        return NextResponse.json({ success: true, tutor: tutors[index] });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update tutor' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const fileContents = await fs.readFile(dataFilePath, 'utf8');
        let tutors = JSON.parse(fileContents);

        const initialLength = tutors.length;
        tutors = tutors.filter((s: any) => s.id.toString() !== id);

        if (tutors.length === initialLength) {
            return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
        }

        await fs.writeFile(dataFilePath, JSON.stringify(tutors, null, 2), 'utf8');

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete tutor' }, { status: 500 });
    }
}
