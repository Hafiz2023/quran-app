"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    BookMarked,
    BookOpen,
    CalendarCheck,
    ClipboardCheck,
    CreditCard,
    DollarSign,
    GraduationCap,
    Inbox,
    Layers,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageSquare,
    Receipt,
    Settings,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { ThemeToggle } from "@/components/ThemeToggle";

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

    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMobileMenuOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isMobileMenuOpen]);

    const navItems = [
        { href: "/admin", label: "Dashboard & Analytics", icon: <LayoutDashboard size={19} /> },
        { href: "/admin/bookings", label: "Bookings & Replacements", icon: <CalendarCheck size={19} /> },
        { href: "/admin/exams", label: "Exams", icon: <ClipboardCheck size={19} /> },
        { href: "/admin/plans", label: "Plans & Subscriptions", icon: <Layers size={19} /> },
        { href: "/admin/payments", label: "Payments & Receipts", icon: <CreditCard size={19} /> },
        { href: "/admin/fee-vouchers", label: "Fee Vouchers", icon: <Receipt size={19} /> },
        { href: "/admin/salaries", label: "Salaries & Disputes", icon: <DollarSign size={19} /> },
        { href: "/admin/library", label: "PDF Book Store", icon: <BookMarked size={19} /> },
        { href: "/admin/students", label: "Students", icon: <Users size={19} /> },
        { href: "/admin/tutors", label: "Tutors", icon: <GraduationCap size={19} /> },
        { href: "/admin/leads", label: "Leads & Brevo", icon: <Inbox size={19} /> },
        { href: "/admin/messages", label: "Messages", icon: <MessageSquare size={19} /> },
        { href: "/admin/audit", label: "Audit & Backup", icon: <ShieldCheck size={19} /> },
        { href: "/admin/settings", label: "Settings", icon: <Settings size={19} /> },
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
                        title={collapsed ? item.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className="block group rounded-xl"
                    >
                        <div
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 relative min-h-[44px] ${
                                isActive
                                    ? "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200/80 dark:border-emerald-800 shadow-2xs"
                                    : "text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/35 hover:translate-x-0.5 font-medium"
                            }`}
                        >
                            {isActive && (
                                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-600 dark:bg-emerald-400" />
                            )}
                            <span
                                className={`shrink-0 transition-colors ${
                                    isActive
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : "text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                                }`}
                            >
                                {item.icon}
                            </span>
                            {!collapsed && <span className="whitespace-nowrap text-xs sm:text-sm truncate">{item.label}</span>}
                        </div>
                    </Link>
                );
            })}
        </>
    );

    return (
        <div className="min-h-screen bg-background text-foreground flex font-sans">
            {isMobileMenuOpen && (
                <div
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 bg-emerald-950/40 backdrop-blur-xs z-30 md:hidden qutor-animate-fade"
                    aria-hidden="true"
                />
            )}

            {/* Mobile Slide-Over Sidebar */}
            <aside
                aria-label="Admin Mobile Navigation"
                className={`fixed inset-y-0 left-0 z-40 w-[272px] max-w-[85vw] bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col transition-transform duration-200 ease-out md:hidden no-print shadow-2xl ${
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
                }`}
            >
                <div className="h-16 sm:h-20 px-5 border-b border-sidebar-border flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-sm group-hover:bg-emerald-700 transition-colors">
                            <BookOpen size={19} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-bold text-slate-900 dark:text-white leading-none">Qutor</span>
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                Master Admin
                            </span>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        aria-label="Close navigation menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">{renderNavLinks(false)}</nav>

                <div className="p-3 border-t border-sidebar-border space-y-2">
                    <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="flex items-center gap-3.5 px-3.5 py-3 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 w-full rounded-xl transition-all active:scale-[0.98] cursor-pointer font-medium text-sm min-h-[44px]"
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Desktop Persistent Sidebar */}
            <aside
                aria-label="Admin Navigation"
                className={`hidden md:flex bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex-col fixed inset-y-0 left-0 z-20 overflow-hidden shadow-xs transition-all duration-200 ease-out no-print ${
                    isSidebarCollapsed ? "w-20" : "w-64"
                }`}
            >
                <div className="h-20 px-5 border-b border-sidebar-border flex items-center justify-between">
                    {!isSidebarCollapsed ? (
                        <Link href="/" className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-sm group-hover:bg-emerald-700 group-hover:scale-105 transition-all">
                                <BookOpen size={19} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-none">
                                    Qutor
                                </span>
                                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                    Master Admin
                                </span>
                            </div>
                        </Link>
                    ) : (
                        <Link
                            href="/"
                            title="Qutor Academy Home"
                            className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center font-bold text-white mx-auto transition-colors"
                        >
                            Q
                        </Link>
                    )}
                </div>

                <nav className="flex-1 p-3 space-y-1 mt-1 overflow-y-auto">
                    {renderNavLinks(isSidebarCollapsed)}
                </nav>

                <div className="p-3 border-t border-sidebar-border">
                    <button
                        type="button"
                        onClick={() => void handleLogout()}
                        title={isSidebarCollapsed ? "Logout" : undefined}
                        className="flex items-center gap-3.5 px-3.5 py-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 w-full rounded-xl transition-all active:scale-[0.98] cursor-pointer font-medium text-sm min-h-[44px]"
                    >
                        <LogOut size={19} className="shrink-0" />
                        {!isSidebarCollapsed && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div
                className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-200 ease-out print:pl-0 ${
                    isSidebarCollapsed ? "md:pl-20" : "md:pl-64"
                }`}
            >
                <header className="bg-white/95 dark:bg-[#0c1713]/95 backdrop-blur-md sticky top-0 z-10 border-b border-border px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex justify-between items-center gap-2 sm:gap-3 no-print">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            className="p-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-xl text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
                            aria-label="Open navigation menu"
                        >
                            <Menu size={22} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
                            className="hidden md:flex p-2 min-h-[40px] min-w-[40px] items-center justify-center hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-xl text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer transition-colors"
                            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                        >
                            <Menu size={20} />
                        </button>
                        <div className="min-w-0">
                            <h2 className="text-slate-900 dark:text-white font-bold text-sm sm:text-lg capitalize leading-tight truncate">
                                {pageTitle === "admin" ? "Master Dashboard" : pageTitle}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block truncate">
                                Qutor Online Quran Academy Control Center
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <ThemeToggle />
                        <Link
                            href="/library"
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/60 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
                        >
                            PDF Library
                        </Link>
                        <div className="hidden lg:flex flex-col items-end">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">{adminName}</span>
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{adminEmail}</span>
                        </div>
                        <div
                            title={`${adminName} (${adminEmail})`}
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm ring-2 ring-emerald-100 dark:ring-emerald-900/60"
                        >
                            {adminName.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>
                <main className="p-3.5 sm:p-6 lg:p-8 flex-1 min-w-0 max-w-[1600px] w-full mx-auto print:p-0">{children}</main>
            </div>
        </div>
    );
}
