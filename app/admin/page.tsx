"use client";

import { Users, DollarSign, BookOpen, TrendingUp, ArrowUpRight, ArrowDownRight, MoreVertical, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function AdminDashboard() {
    const [recentRegistrations, setRecentRegistrations] = useState<any[]>([]);
    const [recentMessages, setRecentMessages] = useState<any[]>([]);
    const [stats, setStats] = useState([
        { title: "Total Students", value: "12,450", icon: <Users size={24} />, color: "from-blue-500 to-blue-600", bg: "bg-blue-500", increase: "+12%", trend: "up" },
        { title: "Total Tutors", value: "1,203", icon: <BookOpen size={24} />, color: "from-purple-500 to-purple-600", bg: "bg-purple-500", increase: "+5%", trend: "up" },
        { title: "Revenue (Monthly)", value: "$45,230", icon: <DollarSign size={24} />, color: "from-emerald-500 to-emerald-600", bg: "bg-emerald-500", increase: "+22%", trend: "up" },
        { title: "Active Classes", value: "854", icon: <TrendingUp size={24} />, color: "from-amber-500 to-amber-600", bg: "bg-amber-500", increase: "-2%", trend: "down" },
    ]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Students
                const studentsRes = await fetch('/api/students');
                let studentsData = [];
                if (studentsRes.ok) {
                    studentsData = await studentsRes.json();
                }

                // Static Backup Data for Demo if API is empty/fails
                const initialStudents = [
                    { name: "Ahmed Ali", email: "ahmed@example.com", course: "Hifz Program", date: "Dec 10, 2024", status: "Active", img: "A" },
                    { name: "Sara Khan", email: "sara@example.com", course: "Tajweed Basics", date: "Dec 09, 2024", status: "Pending", img: "S" },
                    { name: "John Doe", email: "john@example.com", course: "Arabic Language", date: "Dec 09, 2024", status: "Active", img: "J" },
                    { name: "Fatima Noor", email: "fatima@example.com", course: "Islamic Studies", date: "Dec 08, 2024", status: "Active", img: "F" },
                    { name: "Omar Farooq", email: "omar@example.com", course: "Nazra Quran", date: "Dec 07, 2024", status: "Review", img: "O" },
                ];

                // Combine API data with initial fallback if API returns minimal data (for demo feel)
                // In production, you would only use API data.
                // Prioritize API data at the top.
                const allStudents = [...studentsData, ...initialStudents].slice(0, 5);
                setRecentRegistrations(allStudents);

                // Update Student Count Stats
                const totalStudents = 12450 + studentsData.length;
                setStats(prev => {
                    const newStats = [...prev];
                    newStats[0].value = totalStudents.toLocaleString();
                    return newStats;
                });


                // Fetch Messages
                const messagesRes = await fetch('/api/messages');
                let messagesData = [];
                if (messagesRes.ok) {
                    messagesData = await messagesRes.json();
                }

                const initialMessages = [
                    { sender: "User 123", subject: "Question about Pricing", time: "2h ago", unread: true },
                    { sender: "Tutor Application", subject: "Documents Submitted", time: "5h ago", unread: false },
                    { sender: "Support Ticket", subject: "Login Issue", time: "1d ago", unread: false },
                    { sender: "Fatima K.", subject: "Class Schedule", time: "2d ago", unread: true },
                ];

                const normalizedApiMessages = messagesData.map((m: any) => ({
                    name: m.sender,
                    subject: m.subject,
                    time: m.time || "Just now",
                    unread: m.unread
                }));

                const normalizedInitialMessages = initialMessages.map(m => ({
                    name: m.sender,
                    subject: m.subject,
                    time: m.time,
                    unread: m.unread
                }));

                const allMessages = [...normalizedApiMessages, ...normalizedInitialMessages].slice(0, 5);
                setRecentMessages(allMessages);

            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            }
        };

        fetchData();
    }, []);


    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8"
        >
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                    <p className="text-gray-500">Welcome back, here is what is happening today.</p>
                </div>
                <div className="flex bg-white rounded-lg p-1 border border-gray-200 shadow-sm">
                    <button className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded shadow-sm">Daily</button>
                    <button className="px-3 py-1 text-xs font-medium text-gray-500 hover:text-gray-700">Weekly</button>
                    <button className="px-3 py-1 text-xs font-medium text-gray-500 hover:text-gray-700">Monthly</button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <motion.div variants={item} key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`} />

                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-lg shadow-${stat.bg}/30`}>
                                {stat.icon}
                            </div>
                            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${stat.trend === 'up' ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'}`}>
                                {stat.trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                {stat.increase}
                            </div>
                        </div>
                        <div className="relative z-10">
                            <div className="text-3xl font-bold text-gray-900 mb-1 tracking-tight">{stat.value}</div>
                            <div className="text-sm text-gray-500 font-medium">{stat.title}</div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Revenue Chart Section (Simplified CSS Visual) */}
            <motion.div variants={item} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg text-gray-800">Revenue Analytics</h3>
                    <button className="text-gray-400 hover:text-gray-600"><MoreVertical size={20} /></button>
                </div>

                <div className="h-64 flex items-end justify-between gap-2 px-4">
                    {[35, 45, 30, 60, 75, 50, 65, 80, 55, 70, 45, 90].map((h, i) => (
                        <div key={i} className="w-full bg-gray-50 rounded-t-lg relative group h-full flex items-end overflow-hidden">
                            <div
                                className="w-full bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-lg transition-all duration-500 ease-out group-hover:opacity-80 relative"
                                style={{ height: `${h}%` }}
                            >
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                    ${h * 100}k
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex justify-between mt-4 text-xs text-gray-400 font-medium px-4">
                    <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
                    <span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
                </div>
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Recent Registrations Table */}
                <motion.div variants={item} className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg text-gray-800">Recent Registrations</h3>
                        <Link href="/admin/students" className="text-sm text-emerald-600 font-medium hover:underline">View All</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider">
                                    <th className="pb-4 font-medium pl-2">Student Name</th>
                                    <th className="pb-4 font-medium">Course</th>
                                    <th className="pb-4 font-medium">Date</th>
                                    <th className="pb-4 font-medium">Status</th>
                                    <th className="pb-4 font-medium text-right pr-2">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {recentRegistrations.map((row, i) => (
                                    <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-4 pl-2">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 font-bold flex items-center justify-center text-xs">
                                                    {row.name ? row.name.charAt(0) : "U"}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900">{row.name}</div>
                                                    <div className="text-xs text-gray-500">{row.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 text-gray-600 font-medium">{row.course}</td>
                                        <td className="py-4 text-gray-500 text-xs">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} />
                                                {row.date || row.joinDate}
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${row.status === "Active" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                                                row.status === "Pending" ? "bg-amber-50 text-amber-600 border-amber-100" :
                                                    "bg-blue-50 text-blue-600 border-blue-100"
                                                }`}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="py-4 text-right pr-2">
                                            <button className="text-gray-400 hover:text-emerald-600 transition-colors"><MoreVertical size={18} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* Recent Messages */}
                <motion.div variants={item} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
                    <h3 className="font-bold text-lg text-gray-800 mb-6">Messages</h3>
                    <div className="space-y-4 flex-1">
                        {recentMessages.map((msg, i) => (
                            <div key={i} className="flex items-start gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group border border-transparent hover:border-gray-100">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0 text-white shadow-sm ${i % 2 === 0 ? 'bg-indigo-500' : 'bg-pink-500'}`}>
                                    {msg.name ? msg.name.charAt(0) : "U"}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h4 className={`text-sm font-bold truncate ${msg.unread ? 'text-gray-900' : 'text-gray-600'}`}>{msg.subject}</h4>
                                        <span className="text-[10px] text-gray-400 whitespace-nowrap">{msg.time}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 truncate mt-1">{msg.name}</p>
                                </div>
                                {msg.unread && <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2" />}
                            </div>
                        ))}
                    </div>
                    <Link href="/admin/messages" className="w-full mt-6 py-3 rounded-xl bg-gray-50 text-gray-600 text-sm font-bold hover:bg-gray-100 transition-colors block text-center">View All Messages</Link>
                </motion.div>
            </div>
        </motion.div>
    );
}
