"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Mail, MapPin, Phone, MessageSquare, Send, Clock, Globe } from "lucide-react";
import Link from "next/link";

export default function ContactPage() {
    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <PageHeader
                title="Get in Touch"
                description="We're here to help you on your Quran learning journey. Reach out to us anytime."
                backgroundImage="https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=2000"
            />

            <section className="py-20 -mt-20 relative z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-3 gap-8">

                        {/* Contact Info Cards */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
                                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <MessageSquare className="text-emerald-500" /> Contact Info
                                </h3>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600 shrink-0">
                                            <Mail size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Email Us</p>
                                            <p className="text-gray-500 text-sm">support@qutor.com</p>
                                            <p className="text-gray-500 text-sm">partners@qutor.com</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-blue-50 p-3 rounded-xl text-blue-600 shrink-0">
                                            <Phone size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Call Us</p>
                                            <p className="text-gray-500 text-sm">+1 (555) 123-4567 (USA)</p>
                                            <p className="text-gray-500 text-sm">+44 20 1234 5678 (UK)</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-purple-50 p-3 rounded-xl text-purple-600 shrink-0">
                                            <MapPin size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Global HQ</p>
                                            <p className="text-gray-500 text-sm">123 Knowledge Ave,<br />Tech Park, Dubai, UAE</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
                                <div className="relative z-10">
                                    <h3 className="text-xl font-bold mb-4">Support Hours</h3>
                                    <ul className="space-y-3 text-slate-300 text-sm">
                                        <li className="flex justify-between border-b border-white/10 pb-2">
                                            <span>Weekdays</span>
                                            <span className="font-bold text-emerald-400">24 Hours</span>
                                        </li>
                                        <li className="flex justify-between border-b border-white/10 pb-2">
                                            <span>Saturdays</span>
                                            <span className="font-bold text-emerald-400">9 AM - 6 PM EST</span>
                                        </li>
                                        <li className="flex justify-between">
                                            <span>Sundays</span>
                                            <span className="font-bold text-emerald-400">Closed</span>
                                        </li>
                                    </ul>
                                </div>
                                <Clock className="absolute -bottom-4 -right-4 w-32 h-32 text-white/5" />
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="lg:col-span-2">
                            <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100">
                                <div className="mb-8">
                                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Send us a message</h2>
                                    <p className="text-gray-500">Normally we respond within 24 hours.</p>
                                </div>

                                <form className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700">Full Name</label>
                                            <input type="text" placeholder="John Doe" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700">Email Address</label>
                                            <input type="email" placeholder="john@example.com" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all" />
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700">Phone Number</label>
                                            <input type="tel" placeholder="+1 (555) 000-0000" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700">Subject</label>
                                            <select className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all">
                                                <option>General Inquiry</option>
                                                <option>Course Information</option>
                                                <option>Technical Support</option>
                                                <option>Partnership</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-700">Message</label>
                                        <textarea rows={5} placeholder="How can we help you?" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"></textarea>
                                    </div>

                                    <button className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex justify-center items-center gap-2">
                                        <Send size={20} /> Send Message
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Map Placeholder */}
            <section className="h-96 w-full bg-slate-200 relative">
                <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                    <div className="text-center">
                        <Globe size={48} className="mx-auto mb-2 opacity-50" />
                        <p className="font-bold">Interactive Map Component</p>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
