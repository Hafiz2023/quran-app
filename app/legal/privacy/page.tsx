"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Shield, Lock, Eye, FileText, ChevronRight, Download } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function PrivacyPage() {
    const [activeSection, setActiveSection] = useState("collection");

    const sections = [
        { id: "collection", title: "Information Collection" },
        { id: "usage", title: "How We Use Data" },
        { id: "sharing", title: "Information Sharing" },
        { id: "security", title: "Data Security" },
        { id: "cookies", title: "Cookies & Tracking" },
        { id: "rights", title: "Your Rights" },
        { id: "children", title: "Children's Privacy" },
        { id: "contact", title: "Contact Us" }
    ];

    // Scroll spy effect
    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY + 200;
            for (const section of sections) {
                const element = document.getElementById(section.id);
                if (element && element.offsetTop <= scrollPosition && element.offsetTop + element.offsetHeight > scrollPosition) {
                    setActiveSection(section.id);
                }
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollTo = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            window.scrollTo({
                top: element.offsetTop - 120, // Offset for sticky navbar
                behavior: "smooth"
            });
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <PageHeader
                title="Privacy Policy"
                description="We care about your privacy. Learn how we collect, use, and protect your personal information."
            />

            <section className="relative py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row gap-16">

                        {/* Sidebar Navigation */}
                        <div className="hidden lg:block w-72 shrink-0">
                            <div className="sticky top-28 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-900 mb-4 px-2">Table of Contents</h3>
                                <nav className="space-y-1">
                                    {sections.map((section) => (
                                        <button
                                            key={section.id}
                                            onClick={() => scrollTo(section.id)}
                                            className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeSection === section.id
                                                    ? "bg-emerald-50 text-emerald-700 font-bold translate-x-1"
                                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                                }`}
                                        >
                                            {section.title}
                                        </button>
                                    ))}
                                </nav>
                                <div className="mt-8 pt-6 border-t border-gray-100">
                                    <button className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-emerald-600 transition-colors w-full p-2">
                                        <Download size={16} /> Download PDF Version
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex-1">
                            {/* Last Updated */}
                            <div className="mb-10 flex items-center gap-2 text-sm text-gray-500 bg-white inline-block px-4 py-2 rounded-full border border-gray-200">
                                <span className="font-bold text-emerald-600">Last Updated:</span> December 12, 2025
                            </div>

                            <article className="prose prose-lg prose-emerald max-w-none text-gray-600">
                                <p className="lead">
                                    At Qutor, your privacy is our top priority. This Privacy Policy explains what information we collect, how we use it, and the choices you have regarding your data.
                                </p>

                                <div id="collection" className="scroll-mt-32 pt-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                                            <FileText size={24} />
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 m-0">1. Information We Collect</h2>
                                    </div>
                                    <p>We collect information to provide better services to all our users. This includes:</p>
                                    <ul className="list-disc pl-6 space-y-2">
                                        <li><strong>Personal Information:</strong> Name, email address, phone number, and payment information when you register specifically for our courses.</li>
                                        <li><strong>Usage Data:</strong> Information on how you interact with our services, such as class duration, tutor interaction logs, and feature usage.</li>
                                        <li><strong>Technical Data:</strong> IP address, browser type, device information, and operating system logs for security and optimization purposes.</li>
                                    </ul>
                                </div>

                                <div id="usage" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                                            <Eye size={24} />
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 m-0">2. How We Use Data</h2>
                                    </div>
                                    <p>We use the collected information for the following purposes:</p>
                                    <div className="grid sm:grid-cols-2 gap-4 not-prose mt-6">
                                        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-2">Service Delivery</h4>
                                            <p className="text-sm">To process specific class bookings, manage accounts, and facilitate video sessions.</p>
                                        </div>
                                        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-2">Communication</h4>
                                            <p className="text-sm">To send you updates like class reminders, password resets, and support messages.</p>
                                        </div>
                                        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-2">Improvement</h4>
                                            <p className="text-sm">To understand user behavior and enhance our platform&apos;s UI/UX.</p>
                                        </div>
                                        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-2">Security</h4>
                                            <p className="text-sm">To detect and prevent fraud, abuse, and security incidents.</p>
                                        </div>
                                    </div>
                                </div>

                                <div id="sharing" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">3. Information Sharing</h2>
                                    <p>We do not sell your personal data. We only share information in limited circumstances:</p>
                                    <ul>
                                        <li><strong>With Tutors:</strong> To facilitate your scheduled lessons (e.g., your name and learning level).</li>
                                        <li><strong>Service Providers:</strong> We use trusted third parties for payment processing (Stripe/PayPal) and video hosting (Zoom).</li>
                                        <li><strong>Legal Requirements:</strong> If required by law or to protect the rights and safety of Qutor and its users.</li>
                                    </ul>
                                </div>

                                <div id="security" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-rose-100 p-2 rounded-lg text-rose-600">
                                            <Lock size={24} />
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 m-0">4. Data Security</h2>
                                    </div>
                                    <p>
                                        We implement industry-standard security measures to protect your data, including encryption (SSL/TLS) for data in transit and secure storage protocols. However, no method of transmission over the internet is 100% secure.
                                    </p>
                                </div>

                                <div id="rights" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                                            <Shield size={24} />
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 m-0">5. Your Rights</h2>
                                    </div>
                                    <p>You have the right to:</p>
                                    <ul>
                                        <li>Access the personal information we hold about you.</li>
                                        <li>Request correction of inaccurate data.</li>
                                        <li>Request deletion of your account and data (&ldquo;Right to be Forgotten&rdquo;).</li>
                                        <li>Opt-out of marketing communications at any time.</li>
                                    </ul>
                                </div>

                                <div id="contact" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <div className="bg-emerald-900 text-white p-8 rounded-3xl mt-8">
                                        <h2 className="text-2xl font-bold text-white mb-4">Have questions about your privacy?</h2>
                                        <p className="text-emerald-100 mb-6">If you have any questions or concerns about this policy or our data practices, please contact our Data Protection Officer.</p>
                                        <div className="flex flex-col sm:flex-row gap-4">
                                            <Link href="/contact" className="inline-flex items-center justify-center bg-white text-emerald-900 font-bold px-6 py-3 rounded-xl hover:bg-emerald-50 transition-colors">
                                                Contact Support
                                            </Link>
                                            <a href="mailto:privacy@qutor.com" className="inline-flex items-center justify-center border border-white/30 text-white font-bold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
                                                Email DPO
                                            </a>
                                        </div>
                                    </div>
                                </div>

                            </article>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
