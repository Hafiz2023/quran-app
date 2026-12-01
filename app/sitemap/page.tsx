"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Map, ChevronRight, Home, Book, Users, MessageCircle, Info } from "lucide-react";
import Link from "next/link";

export default function SitemapPage() {
    const siteStructure = [
        {
            category: "Main",
            icon: <Home size={20} className="text-emerald-600" />,
            links: [
                { name: "Home", href: "/" },
                { name: "About Us", href: "/about" },
                { name: "How it Works", href: "/how-it-works" },
                { name: "Pricing & Plans", href: "/plans" },
                { name: "Contact Us", href: "/contact" },
                { name: "Become a Tutor", href: "/become-tutor" },
            ]
        },
        {
            category: "Courses",
            icon: <Book size={20} className="text-blue-600" />,
            links: [
                { name: "Noorani Qaida", href: "/courses/noorani-qaida" },
                { name: "Quran Reading (Nazra)", href: "/courses/quran-reading" },
                { name: "Quran Memorization (Hifz)", href: "/courses/hifz" },
                { name: "Arabic Language", href: "/courses/arabic" },
                { name: "Tajweed Rules", href: "/courses/tajweed" },
                { name: "Islamic Studies", href: "/courses/islamic-studies" },
            ]
        },
        {
            category: "Support & Community",
            icon: <MessageCircle size={20} className="text-purple-600" />,
            links: [
                { name: "Help Center", href: "/support" },
                { name: "Community Forums", href: "/forums" },
                { name: "Blog", href: "/blog" },
                { name: "Book a Trial", href: "/book-trial" },
                { name: "Watch Intro", href: "/watch-intro" },
            ]
        },
        {
            category: "Legal",
            icon: <Info size={20} className="text-gray-600" />,
            links: [
                { name: "Privacy Policy", href: "/legal/privacy" },
                { name: "Terms of Service", href: "/legal/terms" },
                { name: "Cookie Policy", href: "/legal/cookies" },
                { name: "Acceptable Use Policy", href: "/legal/acceptable-use" },
            ]
        },
        {
            category: "Resources",
            icon: <Users size={20} className="text-amber-600" />,
            links: [
                { name: "Find a Tutor", href: "/tutors" },
                { name: "Student Dashboard", href: "/dashboard" },
                { name: "Tutor Login", href: "/login?role=tutor" },
                { name: "Parent Login", href: "/login?role=parent" },
            ]
        }
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <PageHeader
                title="Sitemap"
                description="Overview of the pages on our website."
            />

            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
                            {siteStructure.map((section, i) => (
                                <div key={i}>
                                    <h3 className="flex items-center gap-3 text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">
                                        <div className="bg-gray-50 p-2 rounded-lg">
                                            {section.icon}
                                        </div>
                                        {section.category}
                                    </h3>
                                    <ul className="space-y-3">
                                        {section.links.map((link, j) => (
                                            <li key={j}>
                                                <Link
                                                    href={link.href}
                                                    className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 hover:translate-x-1 transition-all group"
                                                >
                                                    <ChevronRight size={14} className="text-gray-300 group-hover:text-emerald-500" />
                                                    {link.name}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
