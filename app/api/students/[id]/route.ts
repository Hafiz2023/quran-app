
import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dataFilePath = path.join(process.cwd(), 'data', 'students.json');

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const fileContents = await fs.readFile(dataFilePath, 'utf8');
        const students = JSON.parse(fileContents);

        // Find by ID (string or number comparison)
        const student = students.find((s: any) => s.id.toString() === id);

        if (!student) {
            return NextResponse.json({ error: 'Student not found' }, { status: 404 });
        }

        return NextResponse.json(student);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch student' }, { status: 500 });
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
        let students = JSON.parse(fileContents);

        const index = students.findIndex((s: any) => s.id.toString() === id);

        if (index === -1) {
            return NextResponse.json({ error: 'Student not found' }, { status: 404 });
        }

        // Update preserving strict ID and Serial Number (unless forcing update)
        students[index] = { ...students[index], ...updates };

        await fs.writeFile(dataFilePath, JSON.stringify(students, null, 2), 'utf8');

        return NextResponse.json({ success: true, student: students[index] });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update student' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const fileContents = await fs.readFile(dataFilePath, 'utf8');
        let students = JSON.parse(fileContents);

        const initialLength = students.length;
        students = students.filter((s: any) => s.id.toString() !== id);

        if (students.length === initialLength) {
            return NextResponse.json({ error: 'Student not found' }, { status: 404 });
        }

        await fs.writeFile(dataFilePath, JSON.stringify(students, null, 2), 'utf8');

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
    }
}
