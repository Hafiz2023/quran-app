import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dataFilePath = path.join(process.cwd(), 'data', 'students.json');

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
        const newStudentData = await request.json();

        // Read existing
        let students = [];
        try {
            const fileContents = await fs.readFile(dataFilePath, 'utf8');
            students = JSON.parse(fileContents);
        } catch (e) {
            students = [];
        }

        // Generate Serial Number
        let nextSerialNum = 1;
        if (students.length > 0) {
            // Find max serial number logic
            // Assuming format ST-XXXX
            // We can just count length + 1, but what if we deleted some?
            // Safer to find the max index from existing serials if possible, or just append timestamp/random components to be safe?
            // User asked for "Serial Number", usually implies sequential.
            // Let's try to parse the last one or just use Length + 1 if simple.
            // Let's look for the highest ST-number.

            const maxSerial = students.reduce((max: number, student: any) => {
                if (student.serialNumber && student.serialNumber.startsWith('ST-')) {
                    const num = parseInt(student.serialNumber.replace('ST-', ''));
                    return !isNaN(num) && num > max ? num : max;
                }
                return max;
            }, 0);
            nextSerialNum = maxSerial + 1;
        }

        const serialNumber = `ST-${String(nextSerialNum).padStart(4, '0')}`;

        const student = {
            id: Date.now(), // Keep using timestamp as unique internal ID
            serialNumber,
            ...newStudentData,
            progress: newStudentData.progress || "Not Started",
            status: newStudentData.status || "Active",
            joinDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
        };

        // Add new
        const updatedStudents = [student, ...students];

        // Write back
        await fs.writeFile(dataFilePath, JSON.stringify(updatedStudents, null, 2), 'utf8');

        return NextResponse.json({ success: true, student });
    } catch (error) {
        console.error("Error saving student:", error);
        return NextResponse.json({ error: 'Failed to save data' }, { status: 500 });
    }
}
