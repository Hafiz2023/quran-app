"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Calendar, User, Mail, Phone, Book, CheckCircle, ArrowRight, GraduationCap, Sparkles } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ACADEMY_COURSES, CLASS_TIME_SLOTS, normalizeCourseName } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";

interface PublicTutorOption {
    id: number;
    serialNumber?: string;
    name: string;
    country: string;
    courses?: string;
}

interface PlanOption {
    id: string;
    code: string;
    name: string;
    cadence: string;
    price: number;
    sessionDurationMinutes: number;
}

interface BusySlotSummary {
    tutorId: string | null;
    date: string;
    time: string;
}

function resolvePlanQueryMatch(plans: PlanOption[], rawParam: string | null): string {
    if (!rawParam) return "Free Trial";
    const lower = rawParam.trim().toLowerCase();
    if (!lower || lower.includes("trial")) return "Free Trial";

    const exact = plans.find(
        (p) =>
            p.id.toLowerCase() === lower ||
            p.code.toLowerCase() === lower ||
            p.name.toLowerCase() === lower
    );
    if (exact) return exact.id;

    if (lower === "basic" || lower === "weekly") {
        return plans.find((p) => p.cadence.toLowerCase() === "weekly")?.id ?? "Free Trial";
    }
    if (lower === "standard" || lower === "monthly") {
        return (
            plans.find((p) => p.id === "plan_monthly_standard")?.id ??
            plans.find((p) => p.cadence.toLowerCase() === "monthly")?.id ??
            "Free Trial"
        );
    }
    if (lower === "premium" || lower === "hifz") {
        return (
            plans.find((p) => p.id === "plan_monthly_hifz")?.id ??
            plans.find((p) => p.name.toLowerCase().includes("hifz"))?.id ??
            "Free Trial"
        );
    }
    if (lower === "yearly" || lower === "scholar") {
        return plans.find((p) => p.cadence.toLowerCase() === "yearly")?.id ?? "Free Trial";
    }

    const partial = plans.find((p) => p.name.toLowerCase().includes(lower));
    return partial?.id ?? "Free Trial";
}

function BookTrialContent() {
    const searchParams = useSearchParams();
    const [step, setStep] = useState(1);
    const [selectedDateIndex, setSelectedDateIndex] = useState<number>(0);
    const [selectedTime, setSelectedTime] = useState<string>("04:00 PM");
    const [tutors, setTutors] = useState<PublicTutorOption[]>([]);
    const [plans, setPlans] = useState<PlanOption[]>([]);
    const [busySlots, setBusySlots] = useState<BusySlotSummary[]>([]);
    const [myBusySlots, setMyBusySlots] = useState<Array<{ date: string; time: string }>>([]);
    const [selectedTutorId, setSelectedTutorId] = useState<string>("auto");
    const [selectedPlanId, setSelectedPlanId] = useState<string>("Free Trial");
    const [submittedRole, setSubmittedRole] = useState<"student" | "tutor">("student");
    const [roleConfirmed, setRoleConfirmed] = useState(false);

    const [studentName, setStudentName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [course, setCourse] = useState<string>("Noorani Qaida");

    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [confirmation, setConfirmation] = useState<{
        bookingRef: string;
        leadRef: string;
        tutorName?: string;
        planName?: string;
        course?: string;
        date: string;
        time: string;
    } | null>(null);

    const attemptKeyRef = useRef<string | null>(null);

    const dates = useMemo(
        () =>
            Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i + 1);
                return d;
            }),
        []
    );

    // Sync query params (?course=, ?tutorId=, ?plan=)
    useEffect(() => {
        const courseParam = searchParams.get("course");
        if (courseParam) {
            setCourse(normalizeCourseName(courseParam));
        }
        const tutorParam = searchParams.get("tutorId") ?? searchParams.get("tutor");
        if (tutorParam) {
            setSelectedTutorId(tutorParam);
        }
    }, [searchParams]);

    // Reset submission idempotency nonce whenever form inputs change
    useEffect(() => {
        attemptKeyRef.current = null;
    }, [studentName, email, phone, course, selectedPlanId, selectedTutorId, selectedDateIndex, selectedTime, submittedRole]);

    useEffect(() => {
        const loadBookingOptions = async () => {
            try {
                const [tutorsRes, plansRes, availRes] = await Promise.all([
                    fetchWithTimeout("/api/tutors/public"),
                    fetchWithTimeout("/api/plans"),
                    fetchWithTimeout("/api/bookings?availability=1"),
                ]);

                if (tutorsRes.ok) {
                    const tutorsData: PublicTutorOption[] = await tutorsRes.json();
                    if (Array.isArray(tutorsData)) {
                        setTutors(tutorsData);
                        const tutorParam = searchParams.get("tutorId") ?? searchParams.get("tutor");
                        if (tutorParam) {
                            const matched = tutorsData.find(
                                (t) =>
                                    String(t.id) === tutorParam ||
                                    t.serialNumber?.toLowerCase() === tutorParam.toLowerCase()
                            );
                            setSelectedTutorId(matched ? String(matched.id) : "auto");
                        }
                    }
                }

                if (plansRes.ok) {
                    const plansJson = await plansRes.json();
                    const loadedPlans: PlanOption[] = Array.isArray(plansJson?.plans) ? plansJson.plans : [];
                    setPlans(loadedPlans);
                    const planParam = searchParams.get("plan");
                    if (planParam) {
                        setSelectedPlanId(resolvePlanQueryMatch(loadedPlans, planParam));
                    }
                }

                if (availRes.ok) {
                    const availJson = await availRes.json();
                    setBusySlots(Array.isArray(availJson?.busySlots) ? availJson.busySlots : []);
                    setMyBusySlots(Array.isArray(availJson?.myBusySlots) ? availJson.myBusySlots : []);
                }
            } catch {
                // Keep booking usable even if metadata endpoints fail
            }
        };
        void loadBookingOptions();
    }, [searchParams]);

    const selectedDateObj = dates[selectedDateIndex] ?? dates[0];
    const selectedDateFormatted = formatAbbreviatedDate(selectedDateObj);
    const selectedTutorObj = tutors.find((t) => String(t.id) === selectedTutorId);
    const selectedPlanObj = plans.find((p) => p.id === selectedPlanId);

    const busyTutorIdsForSlot = useMemo(() => {
        return new Set(
            busySlots
                .filter((b) => b.date === selectedDateFormatted && b.time === selectedTime && b.tutorId)
                .map((b) => String(b.tutorId))
        );
    }, [busySlots, selectedDateFormatted, selectedTime]);

    const isSlotFullyBooked = useMemo(() => {
        if (myBusySlots.some((s) => s.date === selectedDateFormatted && s.time === selectedTime)) {
            return true;
        }
        if (selectedTutorId !== "auto" && busyTutorIdsForSlot.has(selectedTutorId)) {
            return true;
        }
        if (selectedTutorId === "auto" && tutors.length > 0) {
            return tutors.every((t) => busyTutorIdsForSlot.has(String(t.id)));
        }
        return false;
    }, [myBusySlots, selectedDateFormatted, selectedTime, selectedTutorId, busyTutorIdsForSlot, tutors]);

    const handleConfirmBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!roleConfirmed) {
            setErrorMessage(`Please confirm that you are submitting as a ${submittedRole}.`);
            return;
        }

        setSubmitting(true);
        if (!attemptKeyRef.current) {
            attemptKeyRef.current = `booking-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        }
        const idempotencyKey = attemptKeyRef.current;

        const planLabel = selectedPlanObj
            ? `${selectedPlanObj.name} (${selectedPlanObj.cadence})`
            : "Free Trial";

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
                    plan: planLabel,
                    ...(selectedPlanObj ? { planId: selectedPlanObj.id } : {}),
                    date: selectedDateFormatted,
                    time: selectedTime ?? "04:00 PM",
                    tutorId: selectedTutorId || "auto",
                    tutorName: selectedTutorObj?.name,
                    durationMinutes: selectedPlanObj?.sessionDurationMinutes ?? 60,
                    submittedRole,
                    roleConfirmed: true,
                }),
            });

            const data = await res.json().catch(() => null);
            if (!res.ok) {
                attemptKeyRef.current = null;
                setErrorMessage(data?.error ?? "Unable to save your booking. Please check your details.");
                return;
            }

            setConfirmation({
                bookingRef: data?.booking?.bookingRef ?? "BK-0001",
                leadRef: data?.lead?.serialNumber ?? "LD-0001",
                tutorName: data?.booking?.tutorName ?? selectedTutorObj?.name,
                planName: data?.booking?.plan ?? planLabel,
                course: data?.booking?.course ?? course,
                date: selectedDateFormatted,
                time: selectedTime ?? "04:00 PM",
            });
            setStep(3);
        } catch {
            attemptKeyRef.current = null;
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
                            Book Your Quran Class
                        </h1>
                        <p className="text-slate-600">
                            Step {step} of 3: {step === 1 ? "Select Schedule, Plan & Tutor" : step === 2 ? "Confirm Role & Details" : "Confirmation"}
                        </p>

                        <div className="flex justify-center mt-5 gap-2">
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 1 ? "w-12 bg-emerald-600" : "w-4 bg-slate-200"}`} />
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 2 ? "w-12 bg-emerald-600" : "w-4 bg-slate-200"}`} />
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 3 ? "w-12 bg-emerald-600" : "w-4 bg-slate-200"}`} />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200/80 min-h-[500px]">
                        {step === 1 && (
                            <div className="p-8 space-y-6">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <Calendar className="text-emerald-600" /> Select Date, Time, Course, Plan &amp; Tutor
                                </h2>

                                <div>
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

                                <div>
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                                        Available Slots (UTC)
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        {CLASS_TIME_SLOTS.map((time) => {
                                            const mineBusy = myBusySlots.some(
                                                (s) => s.date === selectedDateFormatted && s.time === time
                                            );
                                            const tutorBusy =
                                                selectedTutorId !== "auto" &&
                                                busySlots.some(
                                                    (b) =>
                                                        b.date === selectedDateFormatted &&
                                                        b.time === time &&
                                                        String(b.tutorId) === selectedTutorId
                                                );
                                            const slotBusy = mineBusy || tutorBusy;
                                            return (
                                                <button
                                                    key={time}
                                                    type="button"
                                                    onClick={() => setSelectedTime(time)}
                                                    className={`py-3 px-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                                                        selectedTime === time
                                                            ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                                                            : slotBusy
                                                              ? "bg-amber-50 text-amber-800 border-amber-200"
                                                              : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"
                                                    }`}
                                                >
                                                    <div>{time}</div>
                                                    {slotBusy && (
                                                        <div className="text-[10px] font-medium opacity-80">
                                                            {mineBusy ? "Your Slot" : "Tutor Busy"}
                                                        </div>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                            Select Course
                                        </h3>
                                        <select
                                            value={course}
                                            onChange={(e) => setCourse(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 focus:border-emerald-500 outline-none"
                                        >
                                            {ACADEMY_COURSES.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                            Select Plan
                                        </h3>
                                        <select
                                            value={selectedPlanId}
                                            onChange={(e) => setSelectedPlanId(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 focus:border-emerald-500 outline-none"
                                        >
                                            <option value="Free Trial">Free Trial (60 mins · $0)</option>
                                            {plans.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} — {p.cadence} (${p.price} · {p.sessionDurationMinutes}m)
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                        Preferred Tutor
                                    </h3>
                                    <select
                                        value={selectedTutorId}
                                        onChange={(e) => setSelectedTutorId(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 focus:border-emerald-500 outline-none"
                                    >
                                        <option value="auto">Smart Auto-Assign Best Verified Tutor (Recommended)</option>
                                        {tutors.map((t) => {
                                            const isBusy = busyTutorIdsForSlot.has(String(t.id));
                                            return (
                                                <option key={t.id} value={String(t.id)}>
                                                    {t.name} — {t.country} ({t.courses || "Quran & Tajweed"}){isBusy ? " [Busy at this time]" : ""}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>

                                {isSlotFullyBooked && (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 flex items-center gap-2">
                                        <Sparkles size={15} className="shrink-0" />
                                        This slot already has a booking for the selected tutor or your email. Pick another time or use Smart Auto-Assign.
                                    </div>
                                )}

                                <div className="pt-4 flex justify-end">
                                    <button
                                        type="button"
                                        disabled={!selectedTime}
                                        onClick={() => {
                                            setErrorMessage(null);
                                            setStep(2);
                                        }}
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
                                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Course</label>
                                            <div className="relative">
                                                <Book className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                                                <select
                                                    value={course}
                                                    onChange={(e) => setCourse(e.target.value)}
                                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                                >
                                                    {ACADEMY_COURSES.map((c) => (
                                                        <option key={c} value={c}>{c}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex gap-3 text-sm text-emerald-900">
                                        <CheckCircle className="shrink-0 mt-0.5 text-emerald-600" size={16} />
                                        <p>
                                            Booking <strong>{course}</strong> ({selectedPlanObj ? `${selectedPlanObj.name} · ${selectedPlanObj.cadence}` : "Free Trial"}) at{" "}
                                            <strong>{selectedTime}</strong> on <strong>{selectedDateFormatted}</strong>{" "}
                                            with <strong>{selectedTutorObj ? selectedTutorObj.name : "Smart Auto-Assigned Tutor"}</strong>.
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
                                            I confirm I am submitting this booking form as a{" "}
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
                                    <strong>{confirmation.leadRef}</strong>. Your selected plan, course, tutor, and time slot are now saved.
                                </p>
                                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm space-y-2 mb-7">
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Course</span>
                                        <span className="font-bold text-slate-900">{confirmation.course}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Plan</span>
                                        <span className="font-bold text-slate-900">{confirmation.planName}</span>
                                    </div>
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

export default function BookTrialPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
                    <Navbar />
                    <div className="max-w-3xl mx-auto px-4 py-24 text-center text-slate-500">
                        Loading booking schedule...
                    </div>
                    <Footer />
                </main>
            }
        >
            <BookTrialContent />
        </Suspense>
    );
}
