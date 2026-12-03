"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { FileText, Download, Gavel, Scale, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function TermsPage() {
    const [activeSection, setActiveSection] = useState("acceptance");

    const sections = [
        { id: "acceptance", title: "Acceptance of Terms" },
        { id: "services", title: "Description of Services" },
        { id: "account", title: "User Accounts" },
        { id: "payments", title: "Payments & Refunds" },
        { id: "conduct", title: "User Conduct" },
        { id: "termination", title: "Termination" },
        { id: "disclaimer", title: "Disclaimers" }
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
                title="Terms of Service"
                description="Please read these terms carefully before using our platform."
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
                                                    ? "bg-slate-100 text-slate-900 font-bold translate-x-1"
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
                            <div className="mb-10 flex items-center gap-2 text-sm text-gray-500 bg-white inline-block px-4 py-2 rounded-full border border-gray-200">
                                <span className="font-bold text-emerald-600">Last Updated:</span> December 12, 2025
                            </div>

                            <article className="prose prose-lg prose-slate max-w-none text-gray-600">
                                <p className="lead">
                                    Welcome to Qutor. By accessing or using our website, mobile application, and services, you agree to be bound by these Terms of Service and our Privacy Policy.
                                </p>

                                <div id="acceptance" className="scroll-mt-32 pt-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-slate-100 p-2 rounded-lg text-slate-600">
                                            <Gavel size={24} />
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 m-0">1. Acceptance of Terms</h2>
                                    </div>
                                    <p>
                                        These Terms of Service (&ldquo;Terms&rdquo;) constitute a legally binding agreement between you (&ldquo;User&rdquo;) and Qutor (&ldquo;Company&rdquo;). By clicking &ldquo;Sign Up&rdquo;, &ldquo;Register&rdquo;, or accessing our services, you confirm that you have read, understood, and agreed to these terms.
                                    </p>
                                </div>

                                <div id="services" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">2. Description of Services</h2>
                                    <p>
                                        Qutor provides an online platform connecting students with Quran tutors for educational sessions via video conferencing. We facilitate booking, payment, and classroom management but do not employ the tutors directly. Tutors are independent contractors.
                                    </p>
                                </div>

                                <div id="account" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">3. User Accounts</h2>
                                    <ul className="list-disc pl-6 space-y-2">
                                        <li><strong>Eligibility:</strong> You must be at least 18 years old to create an account. If you are under 18, you may use the service only with the involvement of a parent or guardian.</li>
                                        <li><strong>Security:</strong> You are responsible for maintaining the confidentiality of your account credentials.</li>
                                        <li><strong>Accuracy:</strong> You agree to provide accurate, current, and complete information during registration.</li>
                                    </ul>
                                </div>

                                <div id="payments" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                                            <Scale size={24} />
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 m-0">4. Payments & Refunds</h2>
                                    </div>
                                    <p>
                                        <strong>Billing:</strong> Classes are billed on a subscription basis (monthly or quarterly). Payment is required in advance of services.
                                    </p>
                                    <p>
                                        <strong>Refunds:</strong> We offer a &ldquo;100% Satisfaction Guarantee&rdquo; for the first month. If you are unsatisfied, you may request a full refund within 30 days of your first payment. Subsequent months are non-refundable unless there is a service failure on our part.
                                    </p>
                                </div>

                                <div id="conduct" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">5. User Conduct</h2>
                                    <p>You agree not to:</p>
                                    <ul>
                                        <li>Harass, abuse, or harm another person, including tutors and support staff.</li>
                                        <li>Use the platform for any illegal purpose.</li>
                                        <li>Attempt to bypass the platform to contract with tutors directly (&ldquo;Platform Circumvention&rdquo;), which constitutes a material breach of these Terms.</li>
                                        <li>Share your account credentials with others.</li>
                                    </ul>
                                </div>

                                <div id="termination" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">6. Termination</h2>
                                    <p>
                                        We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
                                    </p>
                                </div>

                                <div id="disclaimer" className="scroll-mt-32 pt-10 border-t border-gray-100 mt-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
                                            <AlertCircle size={24} />
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 m-0">7. Disclaimers</h2>
                                    </div>
                                    <p>
                                        The service is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis. Qutor makes no warranties, whether express or implied, regarding the reliability or availability of the service.
                                    </p>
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
