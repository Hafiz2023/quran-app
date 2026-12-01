"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { PlayCircle, CheckCircle, Clock, Calendar, Shield } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function WatchIntroPage() {
    const [isPlaying, setIsPlaying] = useState(false);

    const benefits = [
        "See our live classroom environment",
        "Introduction to our teaching methodology",
        "Meet some of our expert tutors",
        "Student success stories"
    ];

    return (
        <main className="min-h-screen bg-slate-900 font-sans text-white">
            <Navbar />

            <div className="relative pt-32 pb-20 overflow-hidden">
                {/* Background effects - Added pointer-events-none to prevent blocking clicks */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[120px] opacity-20 -mr-20 -mt-20 pointer-events-none"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="relative z-20">
                            <span className="text-emerald-400 font-bold tracking-wide uppercase text-sm mb-4 block">Platform Overview</span>
                            <h1 className="text-4xl md:text-5xl font-extrabold mb-6">
                                Experience the Future of <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">Quran Learning</span>
                            </h1>
                            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
                                Join us for a quick tour of our platform. See how we combine traditional teaching methods with modern technology to create the best learning experience.
                            </p>

                            <ul className="space-y-4 mb-10">
                                {benefits.map((benefit, i) => (
                                    <li key={i} className="flex items-center gap-3 text-slate-200">
                                        <div className="bg-emerald-500/20 p-1 rounded-full text-emerald-400">
                                            <CheckCircle size={16} />
                                        </div>
                                        {benefit}
                                    </li>
                                ))}
                            </ul>

                            <Link href="/book-trial" className="relative z-30 inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-emerald-950 bg-white hover:bg-emerald-50 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                                Book Your Free Trial Now
                            </Link>
                        </div>

                        {/* Video Player Wrapper */}
                        <div className="relative group z-20">
                            <div className="bg-gradient-to-tr from-emerald-600 to-teal-400 p-1 rounded-3xl shadow-2xl transform rotate-2 group-hover:rotate-0 transition-transform duration-500">
                                <div className="bg-black rounded-[22px] overflow-hidden relative aspect-video shadow-inner">
                                    {!isPlaying ? (
                                        <div className="absolute inset-0 flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1594244646700-1c05d761665e?q=80&w=1000')] bg-cover bg-center group/video">
                                            <div className="absolute inset-0 bg-black/50 group-hover/video:bg-black/40 transition-colors duration-300"></div>
                                            <button
                                                onClick={() => setIsPlaying(true)}
                                                className="relative z-30 w-20 h-20 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center text-white transition-transform hover:scale-110 shadow-lg shadow-emerald-500/40 pl-1 cursor-pointer"
                                            >
                                                <PlayCircle size={40} fill="currentColor" />
                                            </button>
                                            <div className="absolute bottom-6 left-6 right-6 pointer-events-none">
                                                <h3 className="font-bold text-xl mb-1">Platform Tour 2024</h3>
                                                <p className="text-slate-300 text-sm">2 min 45 sec</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <iframe
                                            className="w-full h-full"
                                            src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                                            title="YouTube video player"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                            allowFullScreen
                                        ></iframe>
                                    )}
                                </div>
                            </div>

                            {/* Decorative background blur */}
                            <div className="absolute -bottom-10 -right-10 w-full h-full bg-emerald-600 rounded-3xl -z-10 blur-3xl opacity-20 group-hover:opacity-30 transition-opacity pointer-events-none"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <section className="bg-slate-50 py-24 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Why Choose Us?</h2>
                        <p className="text-slate-600 max-w-2xl mx-auto text-lg">We provide a comprehensive learning environment tailored to your needs.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Clock size={32} className="text-indigo-500" />,
                                title: "Flexible Timing",
                                desc: "Choose classes 24/7 according to your timezone. Learning fits your schedule, not the other way around.",
                                color: "border-indigo-100 hover:border-indigo-200"
                            },
                            {
                                icon: <Shield size={32} className="text-emerald-500" />,
                                title: "Certified Tutors",
                                desc: "Learn from qualified teachers from Al-Azhar & Madinah. Expert guidance for every step of your journey.",
                                color: "border-emerald-100 hover:border-emerald-200"
                            },
                            {
                                icon: <Calendar size={32} className="text-purple-500" />,
                                title: "Easy Scheduling",
                                desc: "Book, reschedule, or cancel classes with one click. Managing your diverse learning path has never been easier.",
                                color: "border-purple-100 hover:border-purple-200"
                            }
                        ].map((item, i) => (
                            <div key={i} className={`text-left p-8 rounded-3xl bg-white border ${item.color} shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 group`}>
                                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    {item.icon}
                                </div>
                                <h3 className="font-bold text-xl mb-3 text-slate-900">{item.title}</h3>
                                <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 bg-gradient-to-br from-emerald-600 to-teal-700 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                {/* Decorative blobs */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-400 opacity-20 blur-[128px] rounded-full translate-x-1/3 -translate-y-1/3"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-300 opacity-20 blur-[128px] rounded-full -translate-x-1/3 translate-y-1/3"></div>

                <div className="max-w-5xl mx-auto px-4 relative z-10 text-center text-white">
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-8 tracking-tight leading-tight">
                        Start Your Quran <br className="hidden md:block" /> Journey Today
                    </h2>
                    <p className="text-xl md:text-2xl text-emerald-50 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
                        Join thousands of students learning from the comfort of their homes. Sign up now and get a free trial session.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
                        <Link
                            href="/book-trial"
                            className="w-full sm:w-auto min-w-[200px] px-8 py-4 bg-white text-emerald-700 font-bold text-lg rounded-full hover:bg-emerald-50 transition-all duration-300 transform hover:-translate-y-1 shadow-[0_10px_20px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_25px_rgba(0,0,0,0.15)] flex items-center justify-center"
                        >
                            Get Started for Free
                        </Link>
                        <Link
                            href="/become-tutor"
                            className="w-full sm:w-auto min-w-[200px] px-8 py-4 bg-transparent border-2 border-white/30 hover:border-white text-white font-bold text-lg rounded-full hover:bg-white/10 transition-all duration-300 flex items-center justify-center backdrop-blur-sm"
                        >
                            Become a Tutor
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
