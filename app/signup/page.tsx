"use client";

import Link from "next/link";
import {
    ArrowRight,
    BookOpen,
    Check,
    Clock,
    GraduationCap,
    Lock,
    Mail,
    User,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";

interface PublicTutorOption {
    id: number;
    name: string;
    country: string;
    courses?: string;
}

const TIME_SLOTS = [
    "Mon & Wed · 09:00 AM UTC",
    "Mon & Wed · 04:00 PM UTC",
    "Tue & Thu · 11:00 AM UTC",
    "Tue & Thu · 06:00 PM UTC",
    "Sat & Sun · 10:00 AM UTC",
];

function SignupContent() {
    const searchParams = useSearchParams();
    const [role, setRole] = useState<"student" | "tutor">("student");
    const [roleConfirmed, setRoleConfirmed] = useState(false);
    const [tutors, setTutors] = useState<PublicTutorOption[]>([]);

    useEffect(() => {
        const roleParam = searchParams.get("role");
        if (roleParam === "tutor") {
            setRole("tutor");
        }
    }, [searchParams]);

    useEffect(() => {
        const loadTutors = async () => {
            try {
                const res = await fetchWithTimeout("/api/tutors/public");
                if (res.ok) {
                    const data = await res.json();
                    setTutors(data);
                }
            } catch {
                // Non-blocking optional tutor list
            }
        };
        void loadTutors();
    }, []);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        course: "Tajweed",
        selectedTutorId: "",
        preferredTimeSlot: TIME_SLOTS[1],
        country: "Global",
    });
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleRoleSwitch = (nextRole: "student" | "tutor") => {
        setRole(nextRole);
        setRoleConfirmed(false);
        setErrorMessage(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!roleConfirmed) {
            setErrorMessage(`Please confirm that you are registering as a ${role}.`);
            return;
        }

        setLoading(true);
        const idempotencyKey = `signup-${formData.email.toLowerCase().trim()}-${role}-${Date.now()}`;

        try {
            const res = await fetchWithTimeout("/api/auth/signup", {
                method: "POST",
                timeoutMs: 45000,
                headers: {
                    "Content-Type": "application/json",
                    "Idempotency-Key": idempotencyKey,
                },
                body: JSON.stringify({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    password: formData.password,
                    role,
                    roleConfirmed: true,
                    ...(role === "student"
                        ? {
                              course: formData.course,
                              selectedTutorId: formData.selectedTutorId || undefined,
                              preferredTimeSlot: formData.preferredTimeSlot,
                          }
                        : { country: formData.country }),
                }),
            });

            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setErrorMessage(data?.error ?? "Unable to complete registration.");
                return;
            }

            const leadSerial = data?.lead?.serialNumber ?? "";
            window.location.assign(
                leadSerial ? `/dashboard?welcome=1&lead=${encodeURIComponent(leadSerial)}` : "/dashboard?welcome=1"
            );
        } catch {
            setErrorMessage("Account creation is taking longer than expected. You can try signing in if your account was created.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative font-sans text-slate-900">
            <div className="max-w-5xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 border border-slate-200/70">
                <div className="bg-emerald-900 text-white p-10 md:p-12 md:w-2/5 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute inset-0 from-emerald-900/95 to-emerald-800/85" />
                    <div className="relative z-10">
                        <Link href="/" className="flex items-center gap-2 text-white mb-10">
                            <div className="bg-emerald-600 p-2 rounded-lg">
                                <BookOpen size={24} />
                            </div>
                            <span className="text-2xl font-bold">Qutor</span>
                        </Link>

                        <h2 className="text-3xl font-bold mb-6">
                            {role === "student" ? "Start your learning journey today." : "Inspire the next generation."}
                        </h2>

                        <ul className="space-y-4">
                            {(role === "student"
                                ? [
                                      "Choose your preferred tutor & time slot",
                                      "Personal student schedule dashboard",
                                      "Interactive classroom",
                                      "Progress tracking",
                                  ]
                                : [
                                      "Earn transparent hourly payouts",
                                      "Teach students globally",
                                      "Brevo email onboarding invite",
                                      "Dedicated tutor schedule view",
                                  ]
                            ).map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-emerald-100">
                                    <div className="bg-emerald-800 p-1 rounded-full">
                                        <Check size={14} />
                                    </div>
                                    <span className="text-sm">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative z-10 mt-10 bg-white/10 p-5 rounded-2xl border border-white/15">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200 mb-1">
                            Role Confirmation
                        </p>
                        <p className="text-sm text-emerald-50">
                            {role === "student"
                                ? "Students see only their selected tutor and class timings on their personal dashboard."
                                : "Tutors receive an email invitation and view only their assigned schedule."}
                        </p>
                    </div>
                </div>

                <div className="p-8 md:p-12 md:w-3/5 bg-white">
                    <div className="flex justify-end items-center mb-6">
                        <p className="text-sm text-slate-500">
                            Already have an account?{" "}
                            <Link href="/login" className="font-bold text-emerald-600 hover:text-emerald-700">
                                Log in
                            </Link>
                        </p>
                    </div>

                    <div className="mb-6">
                                <div className="inline-flex border-b border-slate-200 gap-6 mb-5 w-full">
                                    <button
                                        type="button"
                                        onClick={() => handleRoleSwitch("student")}
                                        className={`pb-3 text-sm font-semibold border-b-2 -mb-px flex items-center gap-2 transition-colors cursor-pointer ${
                                            role === "student"
                                                ? "border-emerald-600 text-emerald-700"
                                                : "border-transparent text-slate-500 hover:text-slate-800"
                                        }`}
                                    >
                                        <User size={16} />
                                        I&apos;m a Student
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleRoleSwitch("tutor")}
                                        className={`pb-3 text-sm font-semibold border-b-2 -mb-px flex items-center gap-2 transition-colors cursor-pointer ${
                                            role === "tutor"
                                                ? "border-emerald-600 text-emerald-700"
                                                : "border-transparent text-slate-500 hover:text-slate-800"
                                        }`}
                                    >
                                        <GraduationCap size={16} />
                                        I&apos;m a Tutor
                                    </button>
                                </div>

                                <h1 className="text-3xl font-bold text-slate-900 mb-1">
                                    {role === "student" ? "Create Student Account" : "Apply as a Tutor"}
                                </h1>
                                <p className="text-sm text-slate-500">
                                    {role === "student"
                                        ? "Select your tutor and time slot, and confirm your student role."
                                        : "Submit your tutor application to receive a Brevo onboarding invitation."}
                                </p>
                            </div>

                            {errorMessage && (
                                <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                    {errorMessage}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-bold text-slate-700">First Name</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-slate-900"
                                            placeholder="Amina"
                                            value={formData.firstName}
                                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-bold text-slate-700">Last Name</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-slate-900"
                                            placeholder="Tariq"
                                            value={formData.lastName}
                                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-slate-700">Email Address</label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            required
                                            className="w-full px-4 py-2.5 pl-10 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-slate-900"
                                            placeholder="you@example.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                        <Mail className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-slate-700">Password</label>
                                    <div className="relative">
                                        <input
                                            type="password"
                                            required
                                            minLength={8}
                                            className="w-full px-4 py-2.5 pl-10 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-slate-900"
                                            placeholder="Minimum 8 characters"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        />
                                        <Lock className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                                    </div>
                                </div>

                                {role === "student" ? (
                                    <div className="grid sm:grid-cols-2 gap-4 pt-1">
                                        <div className="space-y-1">
                                            <label className="text-sm font-bold text-slate-700">Select Tutor</label>
                                            <select
                                                value={formData.selectedTutorId}
                                                onChange={(e) => setFormData({ ...formData, selectedTutorId: e.target.value })}
                                                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                            >
                                                <option value="">Assign Best Available Tutor</option>
                                                {tutors.map((t) => (
                                                    <option key={t.id} value={String(t.id)}>
                                                        {t.name} ({t.country})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                                                <Clock size={14} className="text-emerald-600" /> Preferred Time
                                            </label>
                                            <select
                                                value={formData.preferredTimeSlot}
                                                onChange={(e) => setFormData({ ...formData, preferredTimeSlot: e.target.value })}
                                                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                            >
                                                {TIME_SLOTS.map((slot) => (
                                                    <option key={slot} value={slot}>
                                                        {slot}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        <label className="text-sm font-bold text-slate-700">Country</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                                            placeholder="e.g. Egypt, Pakistan, UK"
                                            value={formData.country}
                                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                        />
                                    </div>
                                )}

                                <label className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={roleConfirmed}
                                        onChange={(e) => setRoleConfirmed(e.target.checked)}
                                        className="mt-0.5 h-4 w-4 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="text-sm text-slate-800">
                                        I explicitly confirm that I am submitting this form as a{" "}
                                        <strong className="text-emerald-700 uppercase">{role}</strong>.
                                    </span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                                >
                                    {loading ? (
                                        "Submitting..."
                                    ) : (
                                        <>
                                            {role === "student" ? "Confirm & Create Student Account" : "Confirm & Submit Tutor Application"}
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </form>
                </div>
            </div>
        </div>
    );
}

export default function SignupPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>}>
            <SignupContent />
        </Suspense>
    );
}
