import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getServerSession } from "@/lib/auth/session";

/**
 * Server-side role guard for /admin: students and tutors are strictly blocked
 * and redirected to their isolated /dashboard before any admin UI renders.
 */
export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession();
    if (!session) {
        redirect("/login?reason=session");
    }
    if (session.role !== "admin") {
        redirect("/dashboard");
    }

    return (
        <AdminShell adminName={session.name} adminEmail={session.email}>
            {children}
        </AdminShell>
    );
}
