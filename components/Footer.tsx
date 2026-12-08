"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    BookOpen,
    CheckCircle,
    Facebook,
    Instagram,
    Mail,
    MapPin,
    Phone,
    Send,
    Twitter,
    Youtube,
} from "lucide-react";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";

export default function Footer() {
    const [email, setEmail] = useState("");
    const [subStatus, setSubStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;
        setSubStatus("loading");
        try {
            const res = await fetchWithTimeout("/api/newsletter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            if (res.ok) {
                setSubStatus("success");
                setEmail("");
            } else {
                setSubStatus("error");
            }
        } catch {
            setSubStatus("error");
        }
    };

    return (
        <footer className="bg-white text-slate-600 pt-16 pb-10 border-t border-slate-200/80 relative overflow-hidden">
            <div className="max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
                {/* Clean White & Emerald Newsletter Card */}
                <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-3xl p-6 sm:p-8 mb-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                            Weekly Updates
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">
                            Subscribe to our newsletter
                        </h3>
                        <p className="text-sm text-slate-600">
                            Get practical Quran learning tips, Tajweed guides, and class updates.
                        </p>
                    </div>
                    <div className="w-full md:w-auto">
                        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row w-full md:w-auto gap-2.5">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email address"
                                className="bg-white text-slate-900 placeholder:text-slate-400 px-4 py-3 rounded-xl border border-emerald-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none w-full md:w-72 text-sm"
                            />
                            <button
                                type="submit"
                                disabled={subStatus === "loading"}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 shrink-0 disabled:opacity-60 cursor-pointer shadow-xs"
                            >
                                {subStatus === "loading" ? (
                                    "Sending..."
                                ) : (
                                    <>
                                        Subscribe <Send size={16} />
                                    </>
                                )}
                            </button>
                        </form>
                        {subStatus === "success" && (
                            <p className="text-emerald-700 text-xs mt-2 flex items-center gap-1.5 font-medium">
                                <CheckCircle size={14} /> Subscribed! Thank you for joining.
                            </p>
                        )}
                        {subStatus === "error" && (
                            <p className="text-rose-600 text-xs mt-2 font-medium">
                                Please enter a valid email address.
                            </p>
                        )}
                    </div>
                </div>

                {/* Main 4-Column Footer Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
                    <div>
                        <Link href="/" className="inline-flex items-center gap-2.5 mb-5 text-slate-900 group">
                            <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-xs group-hover:scale-105 transition-transform">
                                <BookOpen size={22} />
                            </div>
                            <span className="text-2xl font-bold tracking-tight">Noor ul Quran</span>
                        </Link>
                        <p className="text-slate-500 text-sm leading-relaxed mb-6">
                            Connecting hearts to the Quran through structured 1-on-1 online classes with certified male and female tutors.
                        </p>
                        <div className="flex gap-2.5">
                            {[
                                { label: "Facebook", icon: <Facebook size={17} />, href: "/about" },
                                { label: "Twitter", icon: <Twitter size={17} />, href: "/about" },
                                { label: "Instagram", icon: <Instagram size={17} />, href: "/about" },
                                { label: "YouTube", icon: <Youtube size={17} />, href: "/watch-intro" },
                            ].map((social) => (
                                <Link
                                    key={social.label}
                                    href={social.href}
                                    aria-label={social.label}
                                    className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center hover:bg-emerald-600 text-slate-500 hover:text-white transition-colors"
                                >
                                    {social.icon}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="text-slate-900 font-bold mb-5 text-sm uppercase tracking-wider">
                            Explore Courses
                        </h4>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: "Noorani Qaida", href: "/courses/noorani-qaida" },
                                { name: "Quran Reading", href: "/courses/quran-reading" },
                                { name: "Hifz Program", href: "/courses/hifz" },
                                { name: "Arabic Language", href: "/courses/arabic" },
                                { name: "Tajweed Rules", href: "/courses/tajweed" },
                            ].map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-700 transition-colors group"
                                    >
                                        <ArrowRight
                                            size={13}
                                            className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all text-emerald-600"
                                        />
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-slate-900 font-bold mb-5 text-sm uppercase tracking-wider">
                            Platform &amp; Support
                        </h4>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: "Student & Tutor Login", href: "/login" },
                                { name: "Book Free Trial", href: "/book-trial" },
                                { name: "Pricing Plans", href: "/plans" },
                                { name: "Become a Tutor", href: "/become-tutor" },
                                { name: "Help Center", href: "/support" },
                            ].map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-slate-600 hover:text-emerald-700 transition-colors"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-slate-900 font-bold mb-5 text-sm uppercase tracking-wider">
                            Get in Touch
                        </h4>
                        <ul className="space-y-3.5 text-sm">
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5 bg-emerald-50 border border-emerald-200/70 p-1.5 rounded-lg text-emerald-600">
                                    <MapPin size={15} />
                                </div>
                                <span className="leading-relaxed text-slate-600">
                                    123 Knowledge Ave, Tech Park, Dubai, UAE
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="bg-emerald-50 border border-emerald-200/70 p-1.5 rounded-lg text-emerald-600">
                                    <Phone size={15} />
                                </div>
                                <span className="text-slate-600 tabular-nums">+1 (555) 123-4567</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="bg-emerald-50 border border-emerald-200/70 p-1.5 rounded-lg text-emerald-600">
                                    <Mail size={15} />
                                </div>
                                <span className="text-slate-600">support@qutor.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-slate-100 pt-7 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
                    <p>&copy; {new Date().getFullYear()} Qutor Academy. All rights reserved.</p>
                    <div className="flex gap-6 font-medium">
                        <Link href="/legal/privacy" className="hover:text-emerald-700 transition-colors">
                            Privacy Policy
                        </Link>
                        <Link href="/legal/terms" className="hover:text-emerald-700 transition-colors">
                            Terms of Service
                        </Link>
                        <Link href="/sitemap" className="hover:text-emerald-700 transition-colors">
                            Sitemap
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
