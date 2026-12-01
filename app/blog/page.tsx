"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Calendar, User, Clock, ArrowRight, Tag, Search } from "lucide-react";
import Link from "next/link";

export default function BlogPage() {
    const posts = [
        {
            title: "10 Tips for Memorizing the Quran",
            excerpt: "Memorization (Hifz) is a spiritual journey that requires dedication. Here are ten practical tips to help you retain what you learn.",
            author: "Sheikh Yusuf",
            date: "Dec 10, 2024",
            category: "Hifz",
            readTime: "5 min read",
            image: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=1000",
            featured: true
        },
        {
            title: "Understanding Tajweed Rules: Noon Saakin",
            excerpt: "A deep dive into the rules of Izhar, Iqlab, Idgham, and Ikhfa with examples from the Quran.",
            author: "Sister Fatima",
            date: "Dec 05, 2024",
            category: "Tajweed",
            readTime: "8 min read",
            image: "https://images.unsplash.com/photo-1585036156171-384164a8c675?q=80&w=1000",
            featured: false
        },
        {
            title: "The Importance of Arabic Grammar",
            excerpt: "Why learning Nahw and Sarf is crucial for understanding the true meaning of the Quranic verses.",
            author: "Ustadh Ali",
            date: "Nov 28, 2024",
            category: "Arabic",
            readTime: "6 min read",
            image: "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=1000",
            featured: false
        },
        {
            title: "Teaching Quran to Children at Home",
            excerpt: "Creative ways to make Quran learning fun and engaging for toddlers and young kids.",
            author: "Umm Zayd",
            date: "Nov 20, 2024",
            category: "Parenting",
            readTime: "4 min read",
            image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000",
            featured: false
        }
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <PageHeader
                title="Qutor Blog"
                description="Insights, tips, and resources for your Quran learning journey."
            />

            <section className="py-20 -mt-20 relative z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Search & Filter Bar */}
                    <div className="bg-white p-4 rounded-2xl shadow-lg border border-gray-100 flex flex-col md:flex-row gap-4 mb-12">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input type="text" placeholder="Search articles..." className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all placeholder-gray-400" />
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                            {['All', 'Hifz', 'Tajweed', 'Arabic', 'Parenting', 'Tafseer'].map((cat, i) => (
                                <button key={i} className={`px-5 py-3 rounded-xl font-bold whitespace-nowrap transition-colors ${i === 0 ? 'bg-emerald-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Featured Post */}
                    {posts.filter(p => p.featured).map((post, i) => (
                        <div key={i} className="bg-white rounded-3xl shadow-xl overflow-hidden mb-12 border border-gray-100 group cursor-pointer hover:shadow-2xl transition-all duration-300">
                            <div className="grid md:grid-cols-2">
                                <div className="h-64 md:h-auto overflow-hidden">
                                    <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                </div>
                                <div className="p-8 md:p-12 flex flex-col justify-center">
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">{post.category}</span>
                                        <span className="text-gray-400 text-sm flex items-center gap-1"><Clock size={14} /> {post.readTime}</span>
                                    </div>
                                    <h2 className="text-3xl font-bold text-gray-900 mb-4 group-hover:text-emerald-600 transition-colors">{post.title}</h2>
                                    <p className="text-gray-600 mb-6 line-clamp-3 text-lg">{post.excerpt}</p>
                                    <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900">{post.author}</p>
                                                <p className="text-xs text-gray-500">{post.date}</p>
                                            </div>
                                        </div>
                                        <span className="text-emerald-600 font-bold flex items-center gap-1">Read Article <ArrowRight size={16} /></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Post Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.filter(p => !p.featured).map((post, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden group hover:shadow-xl transition-all cursor-pointer hover:-translate-y-1">
                                <div className="h-48 overflow-hidden relative">
                                    <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-white/90 backdrop-blur text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm">{post.category}</span>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="flex items-center gap-4 text-xs text-gray-400 mb-3">
                                        <span className="flex items-center gap-1"><Calendar size={12} /> {post.date}</span>
                                        <span className="flex items-center gap-1"><Clock size={12} /> {post.readTime}</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors line-clamp-2">{post.title}</h3>
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{post.excerpt}</p>
                                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 group-hover:translate-x-1 transition-transform">
                                        Read More <ArrowRight size={16} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Newsletter */}
            <section className="py-20">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="bg-emerald-900 rounded-3xl p-10 md:p-16 text-center text-white relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                        <div className="relative z-10">
                            <h2 className="text-3xl font-bold mb-4">Subscribe to our Weekly Newsletter</h2>
                            <p className="text-emerald-200 mb-8 max-w-lg mx-auto">Get the best Quran learning tips, stories, and course updates delivered straight to your inbox.</p>
                            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                                <input type="email" placeholder="Your email address" className="flex-1 px-6 py-4 rounded-xl text-gray-900 outline-none focus:ring-2 focus:ring-emerald-400" />
                                <button className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-8 py-4 rounded-xl transition-colors">
                                    Subscribe
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
