import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dataFilePath = path.join(process.cwd(), 'data', 'messages.json');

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
        const newMessage = await request.json();

        let messages = [];
        try {
            const fileContents = await fs.readFile(dataFilePath, 'utf8');
            messages = JSON.parse(fileContents);
        } catch (e) {
            messages = [];
        }

        const updatedMessages = [newMessage, ...messages];

        await fs.writeFile(dataFilePath, JSON.stringify(updatedMessages, null, 2), 'utf8');

        return NextResponse.json({ success: true, messages: updatedMessages });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to save data' }, { status: 500 });
    }
}
