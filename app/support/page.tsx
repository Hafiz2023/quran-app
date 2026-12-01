"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Link from "next/link";
import { Search, MessageCircle, HelpCircle, FileText, Smartphone, Mail, Users, ChevronRight, Send, PlayCircle, Book, CreditCard, Monitor, Activity, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function SupportPage() {
    const [activeTab, setActiveTab] = useState("students");

    const categories = [
        { title: "Getting Started", icon: <FileText className="text-emerald-600" />, articles: ["How to book a trial?", "System requirements", "Creating an account"], role: "students" },
        { title: "Classes & Curriculum", icon: <Book className="text-blue-600" />, articles: ["Course syllabus details", "Rescheduling a class", "Changing your tutor"], role: "students" },
        { title: "Billing & Payments", icon: <CreditCard className="text-purple-600" />, articles: ["Payment methods", "Refund policy", "Upgrading your plan"], role: "students" },
        { title: "Tutor Guide", icon: <Users className="text-amber-600" />, articles: ["Managing your schedule", "Getting paid", "Classroom tools"], role: "tutors" },
        { title: "Technical Issues", icon: <Monitor className="text-rose-600" />, articles: ["Audio/Video troubleshooting", "Internet connection test", "Mobile app setup"], role: "all" },
    ];

    const faqs = [
        { q: "How do the classes work?", a: "Classes are held online via Zoom or Google Meet. You and your tutor connect at the scheduled time." },
        { q: "Can I choose my tutor?", a: "Yes! You can browse tutor profiles, watch their intro videos, and book a free trial with the one you prefer." },
        { q: "Is it suitable for kids?", a: "Absolutely. Most of our students are children. Our tutors are trained to make lessons engaging and fun." },
        { q: "What if I miss a class?", a: "You can reschedule classes up to 4 hours in advance. Missed classes without notice are usually charged." },
        { q: "Are there female tutors available?", a: "Yes, we have many qualified female tutors available for female students and children." },
    ];

    const tutorials = [
        { title: "How to join your class", duration: "2:15", thumbnail: "bg-emerald-100" },
        { title: "Booking your first trial", duration: "1:45", thumbnail: "bg-blue-100" },
        { title: "Using the digital whiteboard", duration: "3:30", thumbnail: "bg-purple-100" },
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            {/* Hero Section */}
            <section className="bg-slate-900 text-white pt-24 pb-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-slate-50 to-transparent z-10"></div>

                <div className="max-w-4xl mx-auto px-4 relative z-20 text-center">
                    <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full text-emerald-300 text-sm font-medium mb-6 backdrop-blur-sm">
                        <Activity size={14} className="animate-pulse" /> System Status: All Systems Operational
                    </div>

                    <h1 className="text-4xl md:text-5xl font-extrabold mb-6">How can we help you?</h1>

                    <div className="bg-white p-3 rounded-2xl shadow-2xl flex items-center transform transition-transform hover:scale-[1.01] max-w-2xl mx-auto">
                        <Search className="text-gray-400 ml-4 w-6 h-6" />
                        <input
                            type="text"
                            placeholder="Type your question here..."
                            className="w-full p-4 outline-none text-lg text-gray-700 placeholder-gray-400"
                        />
                        <button className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
                            Search
                        </button>
                    </div>

                    <div className="flex justify-center gap-6 mt-8 text-sm text-slate-300">
                        <span>Popular:</span>
                        <Link href="#" className="hover:text-white underline decoration-slate-500 hover:decoration-white">Reset Password</Link>
                        <Link href="#" className="hover:text-white underline decoration-slate-500 hover:decoration-white">Pricing</Link>
                        <Link href="#" className="hover:text-white underline decoration-slate-500 hover:decoration-white">Cancel Subscription</Link>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="relative z-20 -mt-20 pb-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Role Tabs */}
                    <div className="flex justify-center mb-10">
                        <div className="bg-white p-1.5 rounded-xl shadow-lg border border-gray-100 inline-flex">
                            {['students', 'tutors', 'parents'].map((Role) => (
                                <button
                                    key={Role}
                                    onClick={() => setActiveTab(Role)}
                                    className={`px-6 py-2.5 rounded-lg font-bold text-sm capitalize transition-all ${activeTab === Role ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
                                >
                                    For {Role}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {categories.filter(c => c.role === activeTab || c.role === 'all').map((cat, i) => (
                            <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                                <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center mb-6 text-2xl group-hover:bg-emerald-50 transition-colors">
                                    {cat.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-4">{cat.title}</h3>
                                <ul className="space-y-3">
                                    {cat.articles.map((article, j) => (
                                        <li key={j} className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 cursor-pointer transition-colors group/item">
                                            <ChevronRight size={16} className="opacity-0 group-hover/item:opacity-100 transition-opacity text-emerald-500" />
                                            <span className="group-hover/item:translate-x-1 transition-transform">{article}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Video Tutorials */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-10">
                        <div>
                            <span className="text-emerald-600 font-bold uppercase tracking-wide text-sm">Visual Guides</span>
                            <h2 className="text-3xl font-bold text-gray-900">Video Tutorials</h2>
                        </div>
                        <Link href="#" className="hidden sm:inline-flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700">
                            View all videos <ChevronRight size={20} />
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {tutorials.map((video, i) => (
                            <div key={i} className="group cursor-pointer">
                                <div className={`aspect-video rounded-2xl ${video.thumbnail} relative flex items-center justify-center mb-4 overflow-hidden shadow-sm`}>
                                    <div className="w-16 h-16 bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                                        <PlayCircle size={40} fill="currentColor" className="opacity-90" />
                                    </div>
                                    <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs font-bold px-2 py-1 rounded">
                                        {video.duration}
                                    </span>
                                </div>
                                <h3 className="font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">{video.title}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-3xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Frequently Asked Questions</h2>
                    <div className="grid gap-4">
                        {faqs.map((faq, i) => (
                            <details key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm group">
                                <summary className="p-6 font-bold text-lg text-gray-900 cursor-pointer list-none flex justify-between items-center bg-white group-open:text-emerald-700 transition-colors rounded-xl">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg shrink-0">
                                            <HelpCircle size={20} />
                                        </div>
                                        {faq.q}
                                    </div>
                                    <ChevronDownIcon />
                                </summary>
                                <div className="px-6 pb-6 pt-0 text-gray-600 leading-relaxed pl-[4.5rem] animate-in slide-in-from-top-2 duration-200">
                                    {faq.a}
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Options */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-emerald-900 rounded-3xl p-8 md:p-12 text-white overflow-hidden relative shadow-2xl">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[120px] opacity-20 -mr-20 -mt-20"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-400 rounded-full blur-[100px] opacity-10"></div>

                        <div className="relative z-10 grid lg:grid-cols-2 gap-16">
                            <div>
                                <span className="text-emerald-400 font-bold tracking-wide uppercase text-sm mb-4 block">Still Stuck?</span>
                                <h2 className="text-3xl md:text-4xl font-extrabold mb-6">Get in touch with us</h2>
                                <p className="text-emerald-100 text-lg mb-10 leading-relaxed">
                                    Can't find the answer you're looking for? Our friendly support team is here to help you 24/7.
                                </p>

                                <div className="grid sm:grid-cols-2 gap-6">
                                    <Link href="/contact?subject=Support Request" className="bg-white/10 backdrop-blur-sm border border-white/10 p-6 rounded-2xl hover:bg-white/20 transition-colors group">
                                        <Mail size={28} className="text-emerald-300 mb-4" />
                                        <h3 className="font-bold text-lg mb-1">Email Support</h3>
                                        <p className="text-sm text-emerald-200">Response within 24h</p>
                                    </Link>

                                    <div className="bg-white/10 backdrop-blur-sm border border-white/10 p-6 rounded-2xl hover:bg-white/20 transition-colors group cursor-pointer">
                                        <MessageCircle size={28} className="text-blue-300 mb-4" />
                                        <h3 className="font-bold text-lg mb-1">Live Chat</h3>
                                        <p className="text-sm text-emerald-200">Online Now</p>
                                    </div>
                                </div>

                                <div className="mt-10 p-6 rounded-2xl bg-black/20 border border-white/5 flex items-center justify-between">
                                    <div>
                                        <h4 className="font-bold text-white mb-1">Join Community Forums</h4>
                                        <p className="text-emerald-200 text-sm">Ask questions to other students.</p>
                                    </div>
                                    <Link href="/forums" className="bg-white text-emerald-900 px-6 py-2.5 rounded-lg font-bold hover:bg-emerald-50 transition-colors">
                                        Visit
                                    </Link>
                                </div>
                            </div>

                            <div className="bg-white text-slate-900 p-8 rounded-2xl shadow-xl">
                                <h3 className="font-bold text-xl mb-6">Send us a message</h3>
                                <form className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name</label>
                                            <input type="text" className="w-full p-3 bg-gray-50 rounded-lg border-2 border-gray-100 focus:border-emerald-500 outline-none transition-colors" placeholder="John Doe" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                            <input type="email" className="w-full p-3 bg-gray-50 rounded-lg border-2 border-gray-100 focus:border-emerald-500 outline-none transition-colors" placeholder="john@example.com" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Subject</label>
                                        <select className="w-full p-3 bg-gray-50 rounded-lg border-2 border-gray-100 focus:border-emerald-500 outline-none transition-colors">
                                            <option>General Inquiry</option>
                                            <option>Technical Issue</option>
                                            <option>Billing Question</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Message</label>
                                        <textarea rows={4} className="w-full p-3 bg-gray-50 rounded-lg border-2 border-gray-100 focus:border-emerald-500 outline-none transition-colors" placeholder="How can we help?"></textarea>
                                    </div>
                                    <button type="button" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-200">
                                        <Send size={18} /> Send Message
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}

function ChevronDownIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50 group-open:rotate-180 transition-transform"><path d="m6 9 6 6 6-6" /></svg>
    )
}
