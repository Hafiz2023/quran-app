"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Search, Book, CreditCard, Video, Settings, MessageCircle, FileText } from "lucide-react";

export default function HelpCenterPage() {
    const categories = [
        { name: "Getting Started", icon: <Book />, desc: "New to Qutor? Start here." },
        { name: "My Account", icon: <Settings />, desc: "Managing profile and settings." },
        { name: "Billing & Plans", icon: <CreditCard />, desc: "Invoices, payments & subscriptions." },
        { name: "Classroom", icon: <Video />, desc: "Troubleshooting video & audio." },
        { name: "For Tutors", icon: <FileText />, desc: "Guides for teaching on Qutor." },
        { name: "Contact Support", icon: <MessageCircle />, desc: "Get in touch with us." },
    ];

    const faqs = [
        { q: "How do I book a trial class?", a: "You can book a free trial by signing up and clicking 'Free Trial' on any tutor's profile." },
        { q: "Can I choose my own schedule?", a: "Yes, our tutors have flexible schedules. You can book slots that work for you." },
        { q: "What if I am not satisfied with a tutor?", a: "You can switch tutors at any time. We want ensuring you have the best learning experience." }
    ];

    return (
        <main className="min-h-screen bg-white">
            <Navbar />
            <PageHeader
                title="Help Center"
                description="How can we help you today?"
                backgroundImage="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=2000"
            />

            {/* Search Bar */}
            <div className="max-w-4xl mx-auto px-4 -mt-8 relative z-20 mb-16">
                <div className="bg-white p-2 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-4 pl-6">
                    <Search className="text-gray-400 w-6 h-6" />
                    <input type="text" placeholder="Search articles, guides, or FAQs..." className="w-full py-4 bg-transparent outline-none text-lg text-gray-700 placeholder-gray-400" />
                    <button className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
                        Search
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 pb-20">
                <div className="grid md:grid-cols-3 gap-6 mb-20">
                    {categories.map((cat, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-2xl border border-gray-100 hover:border-emerald-500 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
                            <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-gray-600 mb-4 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                                {cat.icon}
                            </div>
                            <h3 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-emerald-700">{cat.name}</h3>
                            <p className="text-gray-500 text-sm">{cat.desc}</p>
                        </div>
                    ))}
                </div>

                <div className="max-w-3xl mx-auto">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Top Questions</h2>
                    <div className="space-y-4">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="bg-slate-50 p-6 rounded-xl cursor-pointer hover:bg-emerald-50 transition-colors">
                                <h4 className="font-bold text-gray-900 mb-2">{faq.q}</h4>
                                <p className="text-gray-600 text-sm">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <Footer />
        </main>
    );
}
