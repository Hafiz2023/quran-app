"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    BookOpen,
    Inbox,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageSquare,
    Settings,
    Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";

interface AdminShellProps {
    adminName: string;
    adminEmail: string;
    children: React.ReactNode;
}

export function AdminShell({ adminName, adminEmail, children }: AdminShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const navItems = [
        { href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
        { href: "/admin/leads", label: "Leads & Brevo", icon: <Inbox size={20} /> },
        { href: "/admin/students", label: "Students", icon: <Users size={20} /> },
        { href: "/admin/tutors", label: "Tutors", icon: <BookOpen size={20} /> },
        { href: "/admin/messages", label: "Messages", icon: <MessageSquare size={20} /> },
        { href: "/admin/settings", label: "Settings", icon: <Settings size={20} /> },
    ];

    const handleLogout = async () => {
        await fetchWithTimeout("/api/auth/logout", { method: "POST" }).catch(() => null);
        window.location.assign("/login");
        router.refresh();
    };

    const pageTitle = pathname.split("/").filter(Boolean).pop() || "Dashboard";

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
            {/* Crisp White & Emerald Green Sidebar matching Home theme */}
            <motion.aside
                initial={{ width: 256 }}
                animate={{ width: isSidebarOpen ? 256 : 80 }}
                transition={{ duration: 0.25 }}
                className="bg-white border-r border-slate-200/80 text-slate-800 flex flex-col fixed h-full z-20 overflow-hidden shadow-xs"
            >
                <div className="h-20 px-6 border-b border-slate-100 flex items-center justify-between">
                    {isSidebarOpen ? (
                        <Link href="/" className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-sm shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                                <BookOpen size={19} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-lg font-bold text-slate-900 tracking-tight leading-none">
                                    Qutor
                                </span>
                                <span className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                                    Admin Panel
                                </span>
                            </div>
                        </Link>
                    ) : (
                        <Link
                            href="/"
                            className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white mx-auto shadow-sm shadow-emerald-600/20"
                        >
                            Q
                        </Link>
                    )}
                </div>

                <nav className="flex-1 p-3 space-y-1 mt-2">
                    {navItems.map((item) => {
                        const isActive =
                            item.href === "/admin"
                                ? pathname === "/admin"
                                : pathname.startsWith(item.href);
                        return (
                            <Link key={item.href} href={item.href} className="block group">
                                <div
                                    className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all relative ${
                                        isActive
                                            ? "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/80 shadow-2xs"
                                            : "text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/50 font-medium"
                                    }`}
                                >
                                    {isActive && (
                                        <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-emerald-600" />
                                    )}
                                    <span
                                        className={
                                            isActive
                                                ? "text-emerald-600"
                                                : "text-slate-400 group-hover:text-emerald-600"
                                        }
                                    >
                                        {item.icon}
                                    </span>
                                    {isSidebarOpen && (
                                        <span className="whitespace-nowrap text-sm">{item.label}</span>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-3 border-t border-slate-100">
                    <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="flex items-center gap-3.5 px-3.5 py-3 text-rose-600 hover:text-rose-700 hover:bg-rose-50 w-full rounded-xl transition-colors cursor-pointer font-medium text-sm"
                    >
                        <LogOut size={19} />
                        {isSidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </motion.aside>

            <motion.div
                animate={{ marginLeft: isSidebarOpen ? 256 : 80 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col min-h-screen min-w-0"
            >
                <header className="bg-white/95 backdrop-blur-md sticky top-0 z-10 border-b border-slate-200/80 px-8 h-20 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(!isSidebarOpen)}
                            className="p-2 hover:bg-emerald-50 rounded-xl text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer"
                            aria-label="Toggle sidebar"
                        >
                            <Menu size={20} />
                        </button>
                        <div>
                            <h2 className="text-slate-900 font-bold text-lg capitalize leading-tight">
                                {pageTitle === "admin" ? "Dashboard" : pageTitle}
                            </h2>
                            <p className="text-xs text-slate-500 hidden sm:block">
                                Qutor Academy Management
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
                        >
                            View Home
                        </Link>
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-bold text-slate-900">{adminName}</span>
                            <span className="text-xs text-emerald-600 font-medium">{adminEmail}</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm shadow-emerald-600/20">
                            {adminName.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>
                <main className="p-8 flex-1 bg-slate-50/70">{children}</main>
            </motion.div>
        </div>
    );
}
