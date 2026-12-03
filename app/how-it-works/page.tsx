"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Search, Calendar, Video, BookOpen, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function HowItWorksPage() {
    const steps = [
        {
            icon: <Search size={40} className="text-emerald-600" />,
            title: "1. Find Your Tutor",
            description: "Browse our list of qualified tutors. Filter by language, subject, and price to find the perfect match for your needs.",
        },
        {
            icon: <Calendar size={40} className="text-emerald-600" />,
            title: "2. Book a Free Trial",
            description: "Schedule a free trial session with your chosen tutor to discuss your goals and see if their teaching style works for you.",
        },
        {
            icon: <Video size={40} className="text-emerald-600" />,
            title: "3. Start Learning",
            description: "Connect via our virtual classroom. Enjoy one-on-one lessons with screen sharing, digital Quran, and interactive tools.",
        },
        {
            icon: <BookOpen size={40} className="text-emerald-600" />,
            title: "4. Track Progress",
            description: "Monitor your progress with regular feedback and reports. Achieve your Quranic goals at your own pace.",
        }
    ];

    return (
        <main className="min-h-screen bg-white">
            <Navbar />
            <PageHeader
                title="How It Works"
                description="Your journey to mastering the Quran is simple and structured."
                backgroundImage="https://images.unsplash.com/photo-1584286595398-a59f21d313f5?q=80&w=2000"
            />

            {/* Steps Section */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple 4-Step Process</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            We&apos;ve made it as easy as possible for you to start learning the Quran from the comfort of your home.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {steps.map((step, index) => (
                            <div key={index} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-lg transition-shadow border border-gray-100 relative group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 font-bold text-6xl text-emerald-900 select-none group-hover:opacity-20 transition-opacity">
                                    {index + 1}
                                </div>
                                <div className="bg-emerald-50 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 border border-emerald-100">
                                    {step.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Video / Demo Section */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm mb-2 block">The Classroom</span>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Designed for Quran Learning</h2>
                            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                                Our purpose-built classroom provides everything you need for an effective lesson. It&apos;s more than just a video call.
                            </p>
                            
                            <ul className="space-y-4 mb-8">
                                {[
                                    "High-quality video & audio",
                                    "Digital Quran with synchronized pages",
                                    "Interactive whiteboard & annotation tools",
                                    "Lesson recording for revision",
                                    "Mobile & Tablet friendly"
                                ].map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3">
                                        <CheckCircle className="text-emerald-500 fill-emerald-50 shrink-0" size={20} />
                                        <span className="text-gray-700 font-medium">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link href="/tutors" className="inline-block bg-emerald-600 text-white font-bold px-8 py-3 rounded-full hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
                                Try it out
                            </Link>
                        </div>
                        <div className="relative">
                            <div className="absolute -inset-4 bg-emerald-100 rounded-3xl transform rotate-3 opacity-50 blur-sm"></div>
                            <div className="relative bg-gray-900 rounded-2xl shadow-2xl overflow-hidden aspect-video flex items-center justify-center group cursor-pointer">
                                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000')] bg-cover bg-center opacity-70 group-hover:opacity-60 transition-opacity"></div>
                                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/50 group-hover:scale-110 transition-transform">
                                    <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-white border-b-[10px] border-b-transparent ml-1"></div>
                                </div>
                                <p className="absolute bottom-6 font-bold text-white tracking-wide text-lg">Watch Classroom Demo</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-emerald-600 py-20 relative overflow-hidden">
                 <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                 <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">Ready to Start?</h2>
                    <p className="text-emerald-50 text-xl mb-10">Find your perfect tutor today and join thousands of satisfied students.</p>
                    <Link href="/tutors" className="bg-white text-emerald-600 font-bold py-4 px-10 rounded-full hover:bg-emerald-50 transition-all shadow-xl hover:-translate-y-1 inline-block">
                        Find a Tutor
                    </Link>
                 </div>
            </section>

            <Footer />
        </main>
    );
}
