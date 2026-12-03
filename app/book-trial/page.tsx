"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Calendar, User, Mail, Phone, Book, CheckCircle, ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";

interface PublicTutorOption {
    id: number;
    name: string;
    country: string;
    courses?: string;
}

export default function BookTrialPage() {
    const [step, setStep] = useState(1);
    const [selectedDateIndex, setSelectedDateIndex] = useState<number | null>(0);
    const [selectedTime, setSelectedTime] = useState<string | null>("04:00 PM");
    const [tutors, setTutors] = useState<PublicTutorOption[]>([]);
    const [selectedTutorId, setSelectedTutorId] = useState<string>("");
    const [submittedRole, setSubmittedRole] = useState<"student" | "tutor">("student");
    const [roleConfirmed, setRoleConfirmed] = useState(false);

    const [studentName, setStudentName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [course, setCourse] = useState("Noorani Qaida (Beginner)");

    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [confirmation, setConfirmation] = useState<{
        bookingRef: string;
        leadRef: string;
        tutorName?: string;
        date: string;
        time: string;
    } | null>(null);

    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i + 1);
        return d;
    });

    const times = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "04:00 PM", "06:00 PM", "08:00 PM"];

    useEffect(() => {
        const loadTutors = async () => {
            try {
                const res = await fetchWithTimeout("/api/tutors/public");
                if (res.ok) {
                    const data: PublicTutorOption[] = await res.json();
                    setTutors(data);
                    if (data.length > 0) {
                        setSelectedTutorId(String(data[0].id));
                    }
                }
            } catch {
                // Keep booking usable even if tutor list fails
            }
        };
        void loadTutors();
    }, []);

    const selectedDateObj = dates[selectedDateIndex ?? 0];
    const selectedDateFormatted = formatAbbreviatedDate(selectedDateObj);
    const selectedTutorObj = tutors.find((t) => String(t.id) === selectedTutorId);

    const handleConfirmBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!roleConfirmed) {
            setErrorMessage(`Please confirm that you are submitting as a ${submittedRole}.`);
            return;
        }

        setSubmitting(true);
        const idempotencyKey = `booking-${email.toLowerCase().trim()}-${selectedDateFormatted}-${selectedTime}`;

        try {
            const res = await fetchWithTimeout("/api/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Idempotency-Key": idempotencyKey,
                },
                body: JSON.stringify({
                    studentName,
                    email,
                    phone,
                    course,
                    plan: "Free Trial",
                    date: selectedDateFormatted,
                    time: selectedTime ?? "04:00 PM",
                    tutorId: selectedTutorId || undefined,
                    tutorName: selectedTutorObj?.name,
                    durationMinutes: 60,
                    submittedRole,
                    roleConfirmed: true,
                }),
            });

            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setErrorMessage(data?.error ?? "Unable to save your booking. Please check your details.");
                return;
            }

            setConfirmation({
                bookingRef: data?.booking?.bookingRef ?? "BK-0001",
                leadRef: data?.lead?.serialNumber ?? "LD-0001",
                tutorName: data?.booking?.tutorName ?? selectedTutorObj?.name,
                date: selectedDateFormatted,
                time: selectedTime ?? "04:00 PM",
            });
            setStep(3);
        } catch {
            setErrorMessage("Request timed out while submitting your booking.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            <section className="py-16">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3">
                            Book Your Free Trial
                        </h1>
                        <p className="text-slate-600">
                            Step {step} of 3: {step === 1 ? "Select Tutor & Time" : step === 2 ? "Confirm Role & Details" : "Confirmation"}
                        </p>

                        <div className="flex justify-center mt-5 gap-2">
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 1 ? "w-12 bg-emerald-600" : "w-4 bg-slate-200"}`} />
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 2 ? "w-12 bg-emerald-600" : "w-4 bg-slate-200"}`} />
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 3 ? "w-12 bg-emerald-600" : "w-4 bg-slate-200"}`} />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200/80 min-h-[500px]">
                        {step === 1 && (
                            <div className="p-8">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <Calendar className="text-emerald-600" /> Select Date, Time &amp; Tutor
                                </h2>

                                <div className="mb-7">
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                                        Available Days
                                    </h3>
                                    <div className="flex gap-3 overflow-x-auto pb-2">
                                        {dates.map((date, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setSelectedDateIndex(i)}
                                                className={`flex flex-col items-center justify-center min-w-[84px] h-24 rounded-xl border-2 transition-all cursor-pointer ${
                                                    selectedDateIndex === i
                                                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                                                        : "border-slate-200 hover:border-emerald-300 bg-white"
                                                }`}
                                            >
                                                <span className="text-xs font-bold uppercase">
                                                    {date.toLocaleDateString("en-US", { weekday: "short" })}
                                                </span>
                                                <span className="text-2xl font-bold">{date.getDate()}</span>
                                                <span className="text-[11px] text-slate-500">
                                                    {date.toLocaleDateString("en-US", { month: "short" })}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-7">
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                                        Available Slots (UTC)
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        {times.map((time) => (
                                            <button
                                                key={time}
                                                type="button"
                                                onClick={() => setSelectedTime(time)}
                                                className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                                                    selectedTime === time
                                                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                                                        : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"
                                                }`}
                                            >
                                                {time}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                                        Preferred Tutor
                                    </h3>
                                    <select
                                        value={selectedTutorId}
                                        onChange={(e) => setSelectedTutorId(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 focus:border-emerald-500 outline-none"
                                    >
                                        {tutors.length === 0 ? (
                                            <option value="auto">Smart Auto-Assign Best Available Tutor</option>
                                        ) : (
                                            <>
                                                <option value="auto">✨ Smart Auto-Assign Best Verified Tutor (Recommended)</option>
                                                {tutors.map((t) => (
                                                    <option key={t.id} value={String(t.id)}>
                                                        {t.name} — {t.country} ({t.courses || "Quran & Tajweed"})
                                                    </option>
                                                ))}
                                            </>
                                        )}
                                    </select>
                                </div>

                                <div className="mt-10 flex justify-end">
                                    <button
                                        type="button"
                                        disabled={selectedDateIndex === null || selectedTime === null}
                                        onClick={() => setStep(2)}
                                        className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-full disabled:opacity-50 hover:bg-emerald-700 transition-colors flex items-center gap-2 cursor-pointer"
                                    >
                                        Next Step <ArrowRight size={18} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="p-8">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <User className="text-emerald-600" /> Confirm Your Role &amp; Details
                                </h2>

                                {errorMessage && (
                                    <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                        {errorMessage}
                                    </div>
                                )}

                                <form className="space-y-5" onSubmit={handleConfirmBooking}>
                                    <div className="flex gap-6 border-b border-slate-200">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSubmittedRole("student");
                                                setRoleConfirmed(false);
                                            }}
                                            className={`pb-3 text-sm font-semibold border-b-2 -mb-px flex items-center gap-2 cursor-pointer ${
                                                submittedRole === "student"
                                                    ? "border-emerald-600 text-emerald-700"
                                                    : "border-transparent text-slate-500"
                                            }`}
                                        >
                                            <User size={16} /> I am a Student
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSubmittedRole("tutor");
                                                setRoleConfirmed(false);
                                            }}
                                            className={`pb-3 text-sm font-semibold border-b-2 -mb-px flex items-center gap-2 cursor-pointer ${
                                                submittedRole === "tutor"
                                                    ? "border-emerald-600 text-emerald-700"
                                                    : "border-transparent text-slate-500"
                                            }`}
                                        >
                                            <GraduationCap size={16} /> I am a Tutor
                                        </button>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                                                <input
                                                    required
                                                    type="text"
                                                    value={studentName}
                                                    onChange={(e) => setStudentName(e.target.value)}
                                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    placeholder="Enter full name"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Email Address</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                                                <input
                                                    required
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    placeholder="you@example.com"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Phone Number</label>
                                            <div className="relative">
                                                <Phone className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                                                <input
                                                    required
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    placeholder="+1 234 567 890"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Course Interest</label>
                                            <div className="relative">
                                                <Book className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                                                <select
                                                    value={course}
                                                    onChange={(e) => setCourse(e.target.value)}
                                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                                >
                                                    <option>Noorani Qaida</option>
                                                    <option>Quran Reading</option>
                                                    <option>Tajweed</option>
                                                    <option>Hifz-ul-Quran</option>
                                                    <option>Tafseer</option>
                                                    <option>Quran Translation</option>
                                                    <option>Islamic Studies</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex gap-3 text-sm text-emerald-900">
                                        <CheckCircle className="shrink-0 mt-0.5 text-emerald-600" size={16} />
                                        <p>
                                            Selected <strong>{selectedTime}</strong> on <strong>{selectedDateFormatted}</strong>
                                            {selectedTutorObj ? (
                                                <>
                                                    {" "}with tutor <strong>{selectedTutorObj.name}</strong>
                                                </>
                                            ) : null}
                                            .
                                        </p>
                                    </div>

                                    <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={roleConfirmed}
                                            onChange={(e) => setRoleConfirmed(e.target.checked)}
                                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="text-sm text-slate-700">
                                            I confirm I am submitting this lead form as a{" "}
                                            <strong className="uppercase text-emerald-700">{submittedRole}</strong>.
                                        </span>
                                    </label>

                                    <div className="pt-2 flex justify-between items-center">
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="text-slate-500 font-bold hover:text-slate-700 cursor-pointer"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-full hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20 disabled:opacity-60 cursor-pointer"
                                        >
                                            {submitting ? "Submitting..." : "Confirm Booking"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {step === 3 && confirmation && (
                            <div className="p-8 h-full flex flex-col items-center justify-center text-center">
                                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-5 text-emerald-600">
                                    <CheckCircle size={40} />
                                </div>
                                <h2 className="text-3xl font-extrabold text-slate-900 mb-3">Booking &amp; Lead Confirmed</h2>
                                <p className="text-slate-600 max-w-md mx-auto mb-6 text-sm">
                                    Your booking reference is <strong>{confirmation.bookingRef}</strong> and lead ID is{" "}
                                    <strong>{confirmation.leadRef}</strong>. Your selected tutor and time slot are now saved for your dashboard.
                                </p>
                                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm space-y-2 mb-7">
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Selected Tutor</span>
                                        <span className="font-bold text-slate-900">{confirmation.tutorName ?? "Assigned Tutor"}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Date &amp; Time</span>
                                        <span className="font-bold text-slate-900">
                                            {confirmation.date} · {confirmation.time}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-3 justify-center">
                                    <Link
                                        href="/dashboard"
                                        className="bg-emerald-600 text-white font-bold py-3 px-7 rounded-full hover:bg-emerald-700 transition-colors"
                                    >
                                        View My Dashboard
                                    </Link>
                                    <Link
                                        href="/"
                                        className="bg-slate-900 text-white font-bold py-3 px-7 rounded-full hover:bg-slate-800 transition-colors"
                                    >
                                        Return to Home
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
