"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { BookOpen, Scale, Heart, History } from "lucide-react";

export default function IslamicStudiesPage() {
    const modules = [
        {
            title: "Fiqh (Jurisprudence)",
            desc: "Understand the practical rules of worship including Salah, Zakah, Fasting, and Hajj according to the Quran and Sunnah.",
            icon: <Scale className="w-6 h-6 text-purple-600" />,
            color: "bg-purple-100 text-purple-600"
        },
        {
            title: "Seerah (Prophetic Biography)",
            desc: "Study the life of Prophet Muhammad (PBUH) to derive lessons for character building and spiritual growth.",
            icon: <History className="w-6 h-6 text-amber-600" />,
            color: "bg-amber-100 text-amber-600"
        },
        {
            title: "Aqeedah (Theology)",
            desc: "Strengthen your faith by understanding the Oneness of Allah (Tawheed) and the articles of faith.",
            icon: <Heart className="w-6 h-6 text-rose-600" />,
            color: "bg-rose-100 text-rose-600"
        },
        {
            title: "Hadith Studies",
            desc: "Explore the sayings and actions of the Prophet (PBUH) through authentic compilations like Riyadh as-Saliheen.",
            icon: <BookOpen className="w-6 h-6 text-emerald-600" />,
            color: "bg-emerald-100 text-emerald-600"
        }
    ];

    return (
        <main className="min-h-screen bg-white">
            <Navbar />
            <PageHeader
                title="Islamic Studies Course"
                description="A comprehensive curriculum covering the essentials of the Islamic faith for children and adults."
                parent={{ name: "Courses", href: "/#courses" }}
                backgroundImage="https://images.unsplash.com/photo-1564121211835-e88c852648ab?q=80&w=2000&auto=format&fit=crop"
            />

            {/* Modules Grid */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-extrabold text-gray-900">What You Will Learn</h2>
                        <p className="mt-4 text-gray-600 text-lg">Our holistic approach ensures a well-rounded understanding of Islam.</p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
                        {modules.map((mod, idx) => (
                            <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 flex gap-6 border border-gray-100 items-start">
                                <div className={`${mod.color} p-4 rounded-xl flex-shrink-0`}>
                                    {mod.icon}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">{mod.title}</h3>
                                    <p className="text-gray-600 leading-relaxed">{mod.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* For Kids vs Adults */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-12">
                        <div className="space-y-6">
                            <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100 relative shadow-lg">
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                                    <h3 className="text-white text-3xl font-bold">For Kids</h3>
                                </div>
                                <img src="https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=1500" alt="Kids Learning" className="w-full h-full object-cover" />
                            </div>
                            <p className="text-gray-600 text-lg">
                                Engaging stories, interactive quizzes, and moral lessons designed to nurture a love for Islam in young hearts.
                            </p>
                            <button className="text-emerald-600 font-bold hover:underline">View Kids Syllabus &rarr;</button>
                        </div>

                        <div className="space-y-6">
                            <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100 relative shadow-lg">
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                                    <h3 className="text-white text-3xl font-bold">For Adults</h3>
                                </div>
                                <img src="https://images.unsplash.com/photo-1518175510696-3c070494dfa1?q=80&w=1500" alt="Adults Learning" className="w-full h-full object-cover" />
                            </div>
                            <p className="text-gray-600 text-lg">
                                In-depth study, logical reasoning, and practical application of Islamic rulings in modern life contexts.
                            </p>
                            <button className="text-emerald-600 font-bold hover:underline">View Adult Syllabus &rarr;</button>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
