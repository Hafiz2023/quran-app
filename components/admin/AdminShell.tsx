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
    X,
} from "lucide-react";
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
    const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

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

    const renderNavLinks = (collapsed: boolean) => (
        <>
            {navItems.map((item) => {
                const isActive =
                    item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname.startsWith(item.href);
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block group"
                    >
                        <div
                            className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all relative min-h-[44px] ${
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
                            {!collapsed && <span className="whitespace-nowrap text-sm">{item.label}</span>}
                        </div>
                    </Link>
                );
            })}
        </>
    );

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900 overflow-x-hidden">
            {/* Mobile Drawer Backdrop */}
            {isMobileMenuOpen && (
                <div
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-30 md:hidden"
                    aria-hidden="true"
                />
            )}

            {/* Mobile Slide-Over Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-250 md:hidden ${
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="h-20 px-5 border-b border-slate-100 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white">
                            <BookOpen size={19} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-bold text-slate-900 leading-none">Qutor</span>
                            <span className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                                Admin Panel
                            </span>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                        aria-label="Close navigation menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">{renderNavLinks(false)}</nav>

                <div className="p-3 border-t border-slate-100 space-y-2">
                    <Link
                        href="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-center w-full rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-700"
                    >
                        View Home
                    </Link>
                    <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="flex items-center gap-3.5 px-3.5 py-3 text-rose-600 hover:text-rose-700 hover:bg-rose-50 w-full rounded-xl transition-colors cursor-pointer font-medium text-sm min-h-[44px]"
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Desktop Persistent White & Emerald Sidebar */}
            <aside
                className={`hidden md:flex bg-white border-r border-slate-200/80 text-slate-800 flex-col fixed inset-y-0 left-0 z-20 overflow-hidden shadow-xs transition-all duration-250 ${
                    isSidebarCollapsed ? "w-20" : "w-64"
                }`}
            >
                <div className="h-20 px-6 border-b border-slate-100 flex items-center justify-between">
                    {!isSidebarCollapsed ? (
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

                <nav className="flex-1 p-3 space-y-1 mt-2 overflow-y-auto">
                    {renderNavLinks(isSidebarCollapsed)}
                </nav>

                <div className="p-3 border-t border-slate-100">
                    <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="flex items-center gap-3.5 px-3.5 py-3 text-rose-600 hover:text-rose-700 hover:bg-rose-50 w-full rounded-xl transition-colors cursor-pointer font-medium text-sm min-h-[44px]"
                    >
                        <LogOut size={19} />
                        {!isSidebarCollapsed && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div
                className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-250 ${
                    isSidebarCollapsed ? "md:pl-20" : "md:pl-64"
                }`}
            >
                <header className="bg-white/95 backdrop-blur-md sticky top-0 z-10 border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex justify-between items-center gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            className="p-2 hover:bg-emerald-50 rounded-xl text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center"
                            aria-label="Open navigation menu"
                        >
                            <Menu size={22} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
                            className="hidden md:flex p-2 hover:bg-emerald-50 rounded-xl text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer"
                            aria-label="Toggle sidebar"
                        >
                            <Menu size={20} />
                        </button>
                        <div className="min-w-0">
                            <h2 className="text-slate-900 font-bold text-base sm:text-lg capitalize leading-tight truncate">
                                {pageTitle === "admin" ? "Dashboard" : pageTitle}
                            </h2>
                            <p className="text-xs text-slate-500 hidden sm:block">
                                Qutor Academy Management
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Link
                            href="/"
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
                        >
                            View Home
                        </Link>
                        <div className="hidden sm:flex flex-col items-end">
                            <span className="text-sm font-bold text-slate-900">{adminName}</span>
                            <span className="text-xs text-emerald-600 font-medium">{adminEmail}</span>
                        </div>
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm shadow-emerald-600/20">
                            {adminName.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>
                <main className="p-4 sm:p-6 lg:p-8 flex-1 bg-slate-50/70 min-w-0">{children}</main>
            </div>
        </div>
    );
}
