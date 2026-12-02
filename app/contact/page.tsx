"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Mail, MapPin, Phone, MessageSquare, Send, Clock, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";

export default function ContactPage() {
    const [sender, setSender] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [subject, setSubject] = useState("General Inquiry");
    const [fullMessage, setFullMessage] = useState("");
    const [submittedRole, setSubmittedRole] = useState<"student" | "tutor">("student");
    const [roleConfirmed, setRoleConfirmed] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);

        if (!roleConfirmed) {
            setFeedback({
                type: "error",
                text: `Please confirm that you are inquiring as a ${submittedRole}.`,
            });
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetchWithTimeout("/api/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Idempotency-Key": `msg-${email.toLowerCase().trim()}-${Date.now()}`,
                },
                body: JSON.stringify({
                    sender,
                    email,
                    phone,
                    subject,
                    fullMessage,
                    submittedRole,
                    roleConfirmed: true,
                }),
            });
            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setFeedback({ type: "error", text: data?.error ?? "Unable to send your message." });
                return;
            }
            setFeedback({
                type: "success",
                text: "Your inquiry and lead details have been sent to our admissions team.",
            });
            setSender("");
            setEmail("");
            setPhone("");
            setFullMessage("");
            setRoleConfirmed(false);
        } catch {
            setFeedback({ type: "error", text: "Request timed out while sending message." });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <PageHeader
                title="Get in Touch"
                description="We're here to help you on your Quran learning journey. Reach out to us anytime."
                backgroundImage="https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=2000"
            />

            <section className="py-20 -mt-20 relative z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
                                <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                                    <MessageSquare className="text-emerald-600" /> Contact Info
                                </h3>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600 shrink-0">
                                            <Mail size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Email Us</p>
                                            <p className="text-slate-500 text-sm">support@qutor.com</p>
                                            <p className="text-slate-500 text-sm">partners@qutor.com</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600 shrink-0">
                                            <Phone size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Call Us</p>
                                            <p className="text-slate-500 text-sm">+1 (555) 123-4567 (USA)</p>
                                            <p className="text-slate-500 text-sm">+44 20 1234 5678 (UK)</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600 shrink-0">
                                            <MapPin size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Global HQ</p>
                                            <p className="text-slate-500 text-sm">123 Knowledge Ave,<br />Tech Park, Dubai, UAE</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
                                <div className="relative z-10">
                                    <h3 className="text-xl font-bold mb-4">Support Hours</h3>
                                    <ul className="space-y-3 text-slate-300 text-sm">
                                        <li className="flex justify-between border-b border-white/10 pb-2">
                                            <span>Weekdays</span>
                                            <span className="font-bold text-emerald-400">24 Hours</span>
                                        </li>
                                        <li className="flex justify-between border-b border-white/10 pb-2">
                                            <span>Saturdays</span>
                                            <span className="font-bold text-emerald-400">9 AM - 6 PM EST</span>
                                        </li>
                                        <li className="flex justify-between">
                                            <span>Sundays</span>
                                            <span className="font-bold text-emerald-400">Closed</span>
                                        </li>
                                    </ul>
                                </div>
                                <Clock className="absolute -bottom-4 -right-4 w-32 h-32 text-white/5" />
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-slate-100">
                                <div className="mb-6">
                                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Send us a message</h2>
                                    <p className="text-slate-500">Normally we respond within 24 hours.</p>
                                </div>

                                {feedback && (
                                    <div
                                        className={`mb-6 rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
                                            feedback.type === "success"
                                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                : "border-rose-200 bg-rose-50 text-rose-700"
                                        }`}
                                    >
                                        {feedback.type === "success" && <CheckCircle2 size={16} />}
                                        <span>{feedback.text}</span>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div className="flex gap-6 border-b border-slate-200">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSubmittedRole("student");
                                                setRoleConfirmed(false);
                                            }}
                                            className={`pb-3 text-sm font-semibold border-b-2 -mb-px cursor-pointer ${
                                                submittedRole === "student"
                                                    ? "border-emerald-600 text-emerald-700"
                                                    : "border-transparent text-slate-500"
                                            }`}
                                        >
                                            Student Inquiry
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSubmittedRole("tutor");
                                                setRoleConfirmed(false);
                                            }}
                                            className={`pb-3 text-sm font-semibold border-b-2 -mb-px cursor-pointer ${
                                                submittedRole === "tutor"
                                                    ? "border-emerald-600 text-emerald-700"
                                                    : "border-transparent text-slate-500"
                                            }`}
                                        >
                                            Tutor Inquiry
                                        </button>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-bold text-slate-700">Full Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={sender}
                                                onChange={(e) => setSender(e.target.value)}
                                                placeholder="Amina Tariq"
                                                className="w-full p-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-bold text-slate-700">Email Address</label>
                                            <input
                                                type="email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="you@example.com"
                                                className="w-full p-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-bold text-slate-700">Phone Number</label>
                                            <input
                                                type="tel"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                placeholder="+1 (555) 000-0000"
                                                className="w-full p-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-bold text-slate-700">Subject</label>
                                            <select
                                                value={subject}
                                                onChange={(e) => setSubject(e.target.value)}
                                                className="w-full p-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                                            >
                                                <option>General Inquiry</option>
                                                <option>Course Information</option>
                                                <option>Technical Support</option>
                                                <option>Partnership</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700">Message</label>
                                        <textarea
                                            rows={4}
                                            required
                                            value={fullMessage}
                                            onChange={(e) => setFullMessage(e.target.value)}
                                            placeholder="How can we help you?"
                                            className="w-full p-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                                        />
                                    </div>

                                    <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={roleConfirmed}
                                            onChange={(e) => setRoleConfirmed(e.target.checked)}
                                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="text-sm text-slate-700">
                                            I confirm I am contacting Qutor as a{" "}
                                            <strong className="uppercase text-emerald-700">{submittedRole}</strong>.
                                        </span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex justify-center items-center gap-2 disabled:opacity-60 cursor-pointer"
                                    >
                                        <Send size={18} /> {submitting ? "Sending..." : "Send Message"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
