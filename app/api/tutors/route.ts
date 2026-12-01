import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dataFilePath = path.join(process.cwd(), 'data', 'tutors.json');

export async function GET() {
    try {
        const fileContents = await fs.readFile(dataFilePath, 'utf8');
        const data = JSON.parse(fileContents);
        return NextResponse.json(data);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to read data' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const newTutorData = await request.json();

        let tutors = [];
        try {
            const fileContents = await fs.readFile(dataFilePath, 'utf8');
            tutors = JSON.parse(fileContents);
        } catch (e) {
            tutors = [];
        }

        // Generate Serial Number
        let nextSerialNum = 1;
        if (tutors.length > 0) {
            const maxSerial = tutors.reduce((max: number, tutor: any) => {
                if (tutor.serialNumber && tutor.serialNumber.startsWith('TU-')) {
                    const num = parseInt(tutor.serialNumber.replace('TU-', ''));
                    return !isNaN(num) && num > max ? num : max;
                }
                return max;
            }, 0);
            nextSerialNum = maxSerial + 1;
        }

        const serialNumber = `TU-${String(nextSerialNum).padStart(4, '0')}`;

        const newTutor = {
            id: Date.now(),
            serialNumber,
            ...newTutorData,
            rating: newTutorData.rating || 0,
            students: newTutorData.students || 0,
            status: newTutorData.status || "Pending Approval",
            joinDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
        };

        const updatedTutors = [newTutor, ...tutors];

        await fs.writeFile(dataFilePath, JSON.stringify(updatedTutors, null, 2), 'utf8');

        return NextResponse.json({ success: true, tutor: newTutor });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to save data' }, { status: 500 });
    }
}
