import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";

/**
 * Server-side role guard for /dashboard:
 * - Unauthenticated visitors -> /login
 * - Admin -> /admin
 * - Students & Tutors -> isolated personal dashboard only
 */
export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession();
    if (!session) {
        redirect("/login?reason=session");
    }
    if (session.role === "admin") {
        redirect("/admin");
    }

    return <>{children}</>;
}
