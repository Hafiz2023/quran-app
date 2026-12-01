"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, BookOpen, Settings, LogOut, MessageSquare, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const navItems = [
        { href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
        { href: "/admin/students", label: "Students", icon: <Users size={20} /> },
        { href: "/admin/tutors", label: "Tutors", icon: <BookOpen size={20} /> },
        { href: "/admin/messages", label: "Messages", icon: <MessageSquare size={20} /> },
        { href: "/admin/settings", label: "Settings", icon: <Settings size={20} /> },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900">
            {/* Sidebar */}
            <motion.aside
                initial={{ width: 256 }}
                animate={{ width: isSidebarOpen ? 256 : 80 }}
                transition={{ duration: 0.3, type: "spring", stiffness: 100 }}
                className="bg-slate-900 text-white flex flex-col fixed h-full z-20 overflow-hidden shadow-2xl"
            >
                <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                    {isSidebarOpen ? (
                        <motion.h1
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500"
                        >
                            Qutor Admin
                        </motion.h1>
                    ) : (
                        <div className="w-8 h-8 rounded bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center font-bold text-white">Q</div>
                    )}
                </div>

                <nav className="flex-1 p-4 space-y-2 mt-4">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href} className="block relative group">
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute inset-0 bg-emerald-600/20 rounded-xl"
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                                <div className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-colors relative z-10 ${isActive ? "text-emerald-400" : "text-gray-400 group-hover:text-white"}`}>
                                    <span className={isActive ? "text-emerald-400" : "text-gray-400 group-hover:text-white"}>{item.icon}</span>
                                    {isSidebarOpen && (
                                        <motion.span
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.1 }}
                                            className="font-medium whitespace-nowrap"
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-800">
                    <button
                        onClick={() => {
                            // Clear any "auth" state if we were using it to track login status
                            // localStorage.removeItem('authToken'); // Example

                            // Redirect to login
                            window.location.href = '/login';
                        }}
                        className="flex items-center gap-4 px-4 py-3 text-red-400 hover:text-red-300 w-full hover:bg-gray-800/50 rounded-xl transition-colors group"
                    >
                        <LogOut size={20} className="group-hover:scale-110 transition-transform" />
                        {isSidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <motion.div
                animate={{ marginLeft: isSidebarOpen ? 256 : 80 }}
                transition={{ duration: 0.3, type: "spring", stiffness: 100 }}
                className="flex-1 flex flex-col min-h-screen"
            >
                <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-200/50 px-8 py-4 flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors">
                            <Menu size={20} />
                        </button>
                        <h2 className="text-gray-800 font-bold text-lg capitalize">{pathname.split('/').pop() || 'Dashboard'}</h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end mr-2">
                            <span className="text-sm font-bold text-gray-800">Admin User</span>
                            <span className="text-xs text-emerald-600 font-medium">Super Admin</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold shadow-lg shadow-emerald-200">
                            A
                        </div>
                    </div>
                </header>
                <main className="p-8 flex-1 bg-gray-50/50">
                    {children}
                </main>
            </motion.div>
        </div>
    );
}
