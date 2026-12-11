import { NextResponse } from "next/server";
import { COURSE_SYLLABI } from "@/lib/constants/courseSyllabi";
import { buildValidPdfBuffer } from "@/lib/services/bookService";

export async function GET(
    _request: Request,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const syllabus = COURSE_SYLLABI[id];
    if (!syllabus) {
        return NextResponse.json({ error: "Course syllabus not found." }, { status: 404 });
    }

    const pdf = buildValidPdfBuffer({
        title: `${syllabus.title} Course Syllabus`,
        author: "Qutor Academy",
        category: `${syllabus.title} curriculum (${syllabus.level})`,
        language: "English",
        description: syllabus.summary,
        excerptLines: syllabus.modules,
        heading: "QUTOR ACADEMY COURSE SYLLABUS",
        footer: "Course outline. Your tutor may adjust lesson pace to your learning needs.",
    });

    return new NextResponse(new Uint8Array(pdf), {
        headers: {
            "Content-Type": "application/octet-stream",
            "Content-Disposition": `attachment; filename="${id}-syllabus.pdf"`,
            "Cache-Control": "public, max-age=3600",
        },
    });
}
