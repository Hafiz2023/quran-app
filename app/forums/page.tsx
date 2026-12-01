"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { MessageSquare, Users, Tag, TrendingUp, Search, Lock, MoreHorizontal, MessageCircle, Heart, Eye, Award, Pin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function ForumsPage() {
    const [activeTab, setActiveTab] = useState("latest");

    const stats = [
        { label: "Members", value: "12.5k" },
        { label: "Discussions", value: "8.4k" },
        { label: "Daily Posts", value: "450+" },
    ];

    const discussions = [
        {
            id: 1,
            title: "Welcome to the new Qutor Community!",
            excerpt: "Please read the community guidelines before posting. This is a safe space for learning...",
            author: "Admin Team",
            authorRole: "Admin",
            category: "Announcements",
            categoryColor: "bg-emerald-100 text-emerald-700",
            replies: 124,
            views: "5.2k",
            time: "Pinned",
            isPinned: true,
            avatar: "Q"
        },
        {
            id: 2,
            title: "Tips for memorizing Surah Al-Baqarah",
            excerpt: "I've been struggling with the last few pages. Does anyone have a good revision schedule?",
            author: "Abdullah K.",
            authorRole: "Student",
            category: "Hifz Tips",
            categoryColor: "bg-purple-100 text-purple-700",
            replies: 45,
            views: "1.2k",
            time: "2 hours ago",
            isPinned: false,
            avatar: "A"
        },
        {
            id: 3,
            title: "Tajweed Rule: Ikhfa vs Idgham",
            excerpt: "Can someone explain the difference simply? I keep getting confused when reciting.",
            author: "Sarah M.",
            authorRole: "Student",
            category: "Tajweed",
            categoryColor: "bg-blue-100 text-blue-700",
            replies: 12,
            views: "340",
            time: "5 hours ago",
            isPinned: false,
            avatar: "S"
        },
        {
            id: 4,
            title: "Best time for kids to start Quran?",
            excerpt: "My son is 4 years old. Is it too early to start Noorani Qaida online?",
            author: "Umm Zayd",
            authorRole: "Parent",
            category: "Parenting",
            categoryColor: "bg-amber-100 text-amber-700",
            replies: 89,
            views: "3.5k",
            time: "1 day ago",
            isPinned: false,
            avatar: "U"
        }
    ];

    const topContributors = [
        { name: "Hafiz Ali", points: 1540, badge: "Mentor" },
        { name: "Sister Fatima", points: 1200, badge: "Guide" },
        { name: "Yusuf Ahmed", points: 980, badge: "Star" },
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            {/* Hero Section */}
            <section className="bg-slate-900 text-white pt-24 pb-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] opacity-20 -mr-20 -mt-20"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                        <div>
                            <span className="text-emerald-400 font-bold uppercase tracking-wider text-sm mb-2 block">Community Forums</span>
                            <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Join the Conversation</h1>
                            <p className="text-slate-300 text-lg max-w-2xl">
                                Connect with students, tutors, and parents. Share your journey, ask questions, and grow together.
                            </p>
                        </div>

                        <div className="flex gap-8 text-center bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                            {stats.map((stat, i) => (
                                <div key={i}>
                                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                                    <div className="text-xs text-slate-400 uppercase tracking-wide">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-12 bg-white p-2 rounded-2xl shadow-xl flex items-center max-w-3xl">
                        <Search className="text-gray-400 ml-4 w-6 h-6 shrink-0" />
                        <input
                            type="text"
                            placeholder="Search discussions, topics, or users..."
                            className="w-full p-4 outline-none text-lg text-gray-900 placeholder-gray-400 bg-transparent"
                        />
                        <button className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-emerald-700 transition-colors hidden sm:block">
                            Search
                        </button>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-20 pb-20">
                <div className="grid lg:grid-cols-12 gap-8">

                    {/* Discussion List Column */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Tabs */}
                        <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-sm flex gap-2 overflow-x-auto">
                            {['Latest', 'Top', 'Unanswered', 'My Posts'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab.toLowerCase())}
                                    className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${activeTab === tab.toLowerCase() ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* List */}
                        <div className="space-y-4">
                            {discussions.map((item) => (
                                <div key={item.id} className={`bg-white p-6 rounded-2xl border transition-all duration-300 hover:shadow-lg group ${item.isPinned ? 'border-emerald-200 bg-emerald-50/10' : 'border-gray-100'}`}>
                                    <div className="flex items-start gap-4">
                                        {/* Avatar */}
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-lg shrink-0 shadow-sm ${item.isPinned ? 'bg-emerald-600' : 'bg-slate-400'}`}>
                                            {item.avatar}
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                {item.isPinned && <Pin size={14} className="text-emerald-600 fill-current" />}
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.categoryColor}`}>
                                                    {item.category}
                                                </span>
                                                <span className="text-xs text-gray-400">• {item.time}</span>
                                            </div>

                                            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-emerald-700 transition-colors">
                                                {item.title}
                                            </h3>
                                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                                {item.excerpt}
                                            </p>

                                            <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                                                <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                                                    <span>{item.author}</span>
                                                    {item.authorRole === "Admin" && (
                                                        <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px]">ADMIN</span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-4 text-gray-400 text-sm">
                                                    <div className="flex items-center gap-1.5" title="Views">
                                                        <Eye size={16} /> {item.views}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-emerald-600 font-medium" title="Replies">
                                                        <MessageCircle size={16} /> {item.replies}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        <div className="flex justify-center pt-8">
                            <button className="px-6 py-2 border border-gray-200 bg-white rounded-lg text-gray-600 font-bold hover:bg-gray-50 transition-colors">
                                Load More Discussions
                            </button>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Categories Widget */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                                <h3 className="font-bold text-lg text-gray-900">Categories</h3>
                            </div>
                            <div className="p-2">
                                {[
                                    { name: "General Discussion", color: "text-blue-600", bg: "bg-blue-50" },
                                    { name: "Tajweed & Recitation", color: "text-emerald-600", bg: "bg-emerald-50" },
                                    { name: "Hifz (Memorization)", color: "text-purple-600", bg: "bg-purple-50" },
                                    { name: "Arabic Language", color: "text-amber-600", bg: "bg-amber-50" },
                                    { name: "Q&A Help", color: "text-rose-600", bg: "bg-rose-50" },
                                ].map((cat, i) => (
                                    <Link href="#" key={i} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-lg ${cat.bg} ${cat.color} flex items-center justify-center`}>
                                                <Tag size={16} />
                                            </div>
                                            <span className="font-medium text-slate-700 group-hover:text-slate-900">{cat.name}</span>
                                        </div>
                                        <span className="text-gray-400 text-sm group-hover:text-emerald-600 transition-colors">120+</span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Top Contributors */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                                    <Award className="text-amber-500" /> Top Contributors
                                </h3>
                            </div>
                            <div className="p-6 space-y-6">
                                {topContributors.map((user, i) => (
                                    <div key={i} className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-white shadow-sm">
                                                {i + 1}
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-sm text-gray-900">{user.name}</h4>
                                            <div className="text-xs text-emerald-600 font-medium">{user.points} Points</div>
                                        </div>
                                        <span className="px-2 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded border border-amber-100">
                                            {user.badge}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* CTA */}
                        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 text-white text-center shadow-lg relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="font-bold text-xl mb-3">Start a New Topic</h3>
                                <p className="text-slate-300 text-sm mb-6">Have a question or something to share? Start a discussion now.</p>
                                <button className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl transition-colors shadow-lg shadow-emerald-900/20">
                                    Create Post
                                </button>
                            </div>
                            <MessageSquare className="absolute -bottom-6 -right-6 w-32 h-32 text-white/5 rotate-12" />
                        </div>
                    </div>

                </div>
            </section>

            <Footer />
        </main>
    );
}
