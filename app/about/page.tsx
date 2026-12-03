"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Users, Target, Globe, Award, Heart, BookOpen, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function AboutPage() {
    const stats = [
        { label: "Active Students", value: "12,000+", icon: <Users className="text-emerald-400" />, delay: "0" },
        { label: "Expert Tutors", value: "500+", icon: <Award className="text-blue-400" />, delay: "100" },
        { label: "Countries Reached", value: "85+", icon: <Globe className="text-purple-400" />, delay: "200" },
        { label: "Classes Conducted", value: "1M+", icon: <BookOpen className="text-orange-400" />, delay: "300" },
    ];

    const values = [
        {
            title: "Excellence (Ihsan)",
            desc: "We strive for perfection in our teaching methods, platform technology, and student support. Every interaction is an opportunity to excel.",
            icon: <Award size={32} />,
            color: "emerald"
        },
        {
            title: "Sincerity (Ikhlas)",
            desc: "Our primary goal is to spread the knowledge of the Quran for the sake of Allah alone. This spiritual foundation guides every decision we make.",
            icon: <Heart size={32} />,
            color: "rose"
        },
        {
            title: "Accessibility",
            desc: "Making high-quality Quran education available to anyone, anywhere, at any time. Breaking down barriers of distance and cost.",
            icon: <Globe size={32} />,
            color: "blue"
        }
    ];

    const milestones = [
        { year: "2015", title: "The Beginning", desc: "Launched with just 5 tutors and a vision to connect students globally." },
        { year: "2018", title: "Global Expansion", desc: "Reached students in over 20 countries and introduced specialized Tajweed courses." },
        { year: "2021", title: "Tech Innovation", desc: "Released our custom video classroom built specifically for Quran teaching." },
        { year: "2024", title: "1 Million Classes", desc: "Celebrated the milestone of one million successful learning sessions conducted." }
    ];

    return (
        <main className="min-h-screen bg-white font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-slate-900">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/20 rounded-full blur-[120px] -mr-400 -mt-200"></div>
                    <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-teal-600/10 rounded-full blur-[100px] -ml-200"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-emerald-300 text-sm font-medium mb-8 backdrop-blur-sm border border-white/10">
                        <Sparkles size={16} />
                        <span>Bridging Tradition & Technology</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8 leading-tight">
                        Connecting Hearts to <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">The Holy Quran</span>
                    </h1>

                    <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-12 leading-relaxed">
                        We are building the worlds most effective online Quran school, combining expert Arab tutors with cutting-edge technology to deliver a seamless learning experience.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/book-trial" className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full font-bold text-lg transition-all transform hover:-translate-y-1 shadow-lg hover:shadow-emerald-500/25">
                            Start Your Journey
                        </Link>
                        <Link href="#our-story" className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-full font-bold text-lg backdrop-blur-sm border border-white/10 transition-all">
                            Read Our Story
                        </Link>
                    </div>
                </div>
            </section>

            {/* Stats Section - Floating */}
            <div className="relative -mt-16 z-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="bg-white p-6 md:p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 hover:-translate-y-1 transition-transform duration-300">
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="p-3 bg-slate-50 rounded-xl relative overflow-hidden group">
                                        <div className="relative z-10">{stat.icon}</div>
                                    </div>
                                    <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider">{stat.label}</span>
                                </div>
                                <div className="text-3xl md:text-4xl font-extrabold text-slate-900">{stat.value}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Our Story Section */}
            <section id="our-story" className="py-24 lg:py-32 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div className="relative">
                            <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-all duration-700">
                                <Image
                                    src="https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=1200"
                                    alt="Quran Reading"
                                    className="w-full object-cover aspect-[4/5] object-center transform hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
                                <div className="absolute bottom-8 left-8 right-8 text-white">
                                    <p className="text-lg font-medium italic opacity-90">&ldquo;The best of you are those who learn the Quran and teach it.&rdquo;</p>
                                    <p className="text-sm mt-2 font-bold">— Prophet Muhammad (PBUH)</p>
                                </div>
                            </div>
                            {/* Decorative elements */}
                            <div className="absolute -top-10 -left-10 w-40 h-40 bg-emerald-100 rounded-full blur-3xl -z-10"></div>
                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-100 rounded-full blur-3xl -z-10"></div>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <h2 className="text-emerald-600 font-bold tracking-wide uppercase text-sm mb-2">Who We Are</h2>
                                <h3 className="text-4xl font-extrabold text-slate-900 leading-tight">Driven by Faith, <br />Powered by Tech.</h3>
                            </div>

                            <div className="space-y-6 text-lg text-slate-600 leading-relaxed">
                                <p>
                                    Founded in 2015, Qutor began with a simple yet profound realization: for millions of Muslims living outside the Arab world, finding a qualified, compatible Quran tutor was a significant challenge.
                                </p>
                                <p>
                                    We saw students struggling with mismatched schedules, language barriers, and lack of structured progress. We knew there had to be a better way to connect eager learners with the rich tradition of Quranic education.
                                </p>
                                <p>
                                    So, we built it. A platform that removes geographical boundaries, bringing the classroom to your home. Today, we are a global community of lifelong learners, united by our love for the Divine Word.
                                </p>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4 pt-4">
                                {["Certified Tutors", "Custom Classroom", "Structured Curriculum", "24/7 Support"].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <CheckCircle2 className="text-emerald-500 shrink-0" size={20} />
                                        <span className="font-medium text-slate-700">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Core Values Section */}
            <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arches.png')] opacity-5"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] bg-emerald-600/20 rounded-full blur-[120px]"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Our Core Values</h2>
                        <p className="text-slate-400 max-w-2xl mx-auto text-lg">The principles that guide our interactions with students, tutors, and team members.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {values.map((val, i) => (
                            <div key={i} className="group bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-all duration-300 hover:-translate-y-2">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg transition-transform group-hover:scale-110 bg-gradient-to-br ${val.color === 'emerald' ? 'from-emerald-500 to-emerald-700 shadow-emerald-900/50' :
                                        val.color === 'rose' ? 'from-rose-500 to-rose-700 shadow-rose-900/50' :
                                            'from-blue-500 to-blue-700 shadow-blue-900/50'
                                    }`}>
                                    {val.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-4">{val.title}</h3>
                                <p className="text-slate-300 leading-relaxed border-t border-white/5 pt-4">{val.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Timeline Section */}
            <section className="py-24 bg-slate-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-extrabold text-slate-900">Our Journey</h2>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8">
                        {milestones.map((item, i) => (
                            <div key={i} className="relative group">
                                <div className="md:hidden absolute left-0 top-0 bottom-0 w-1 bg-slate-200"></div>
                                <div className="hidden md:block absolute top-6 left-0 right-0 h-1 bg-slate-200"></div>

                                <div className="relative z-10 pl-6 md:pl-0 pt-0 md:pt-12">
                                    <div className="md:absolute top-0 left-1/2 md:-translate-x-1/2 w-12 h-12 bg-white border-4 border-emerald-500 rounded-full flex items-center justify-center text-sm font-bold text-emerald-700 shadow-sm z-20 mb-4 md:mb-0">
                                        {item.year.slice(2)}
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                                    <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section className="py-24 bg-white border-t border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Meet Our Leadership</h2>
                    <p className="text-slate-600 mb-16 max-w-2xl mx-auto">The dedicated team working behind the scenes to deliver the best possible learning experience.</p>

                    <div className="grid md:grid-cols-4 gap-8">
                        {[1, 2, 3, 4].map((_, i) => (
                            <div key={i} className="group relative">
                                <div className="aspect-square rounded-2xl overflow-hidden mb-6 bg-slate-100 relative">
                                    <Image
                                        src={`https://i.pravatar.cc/400?img=${i + 12}`}
                                        alt="Team Member"
                                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 transform group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                                        <div className="flex gap-4">
                                            {/* Social icons could go here */}
                                        </div>
                                    </div>
                                </div>
                                <h3 className="font-bold text-xl text-slate-900">Member Name</h3>
                                <p className="text-emerald-600 font-medium">Position Title</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-900">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-800 to-slate-900"></div>
                    <Image src="https://www.transparenttextures.com/patterns/cubes.png" className="absolute inset-0 opacity-5 mix-blend-overlay" alt="" />
                </div>

                <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">Ready to Start Learning?</h2>
                    <p className="text-xl text-emerald-100 mb-10 font-light">Join our community today and take the first step towards mastering the Quran.</p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/book-trial"
                            className="inline-flex items-center justify-center px-8 py-4 bg-white text-emerald-900 font-bold text-lg rounded-full hover:bg-emerald-50 transition-all transform hover:-translate-y-1 shadow-lg"
                        >
                            Get Started Free
                            <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            href="/courses"
                            className="inline-flex items-center justify-center px-8 py-4 bg-transparent border-2 border-emerald-400 text-emerald-100 font-bold text-lg rounded-full hover:bg-emerald-900/50 hover:text-white transition-all backdrop-blur-sm"
                        >
                            Explore Courses
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
