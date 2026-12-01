"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Calendar, Clock, User, Mail, Phone, Book, CheckCircle, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function BookTrialPage() {
    const [step, setStep] = useState(1);
    const [selectedDate, setSelectedDate] = useState<number | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i + 1);
        return d;
    });

    const times = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "04:00 PM", "06:00 PM", "08:00 PM"];

    return (
        <main className="min-h-screen bg-slate-50 font-sans">
            <Navbar />

            <section className="py-20">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Book Your Free Trial</h1>
                        <p className="text-gray-600">Step {step} of 3: {step === 1 ? "Select Time" : step === 2 ? "Your Details" : "Confirmation"}</p>

                        <div className="flex justify-center mt-6 gap-2">
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 1 ? 'w-12 bg-emerald-500' : 'w-4 bg-gray-200'}`}></div>
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 2 ? 'w-12 bg-emerald-500' : 'w-4 bg-gray-200'}`}></div>
                            <div className={`h-2 rounded-full transition-all duration-300 ${step >= 3 ? 'w-12 bg-emerald-500' : 'w-4 bg-gray-200'}`}></div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 relative min-h-[500px]">
                        {step === 1 && (
                            <div className="p-8 animate-in fade-in slide-in-from-right duration-300">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <Calendar className="text-emerald-500" /> Select a Date & Time
                                </h2>

                                <div className="mb-8">
                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">Available Days</h3>
                                    <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                                        {dates.map((date, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setSelectedDate(i)}
                                                className={`flex flex-col items-center justify-center min-w-[80px] h-24 rounded-xl border-2 transition-all ${selectedDate === i ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-100 hover:border-emerald-200 bg-white'}`}
                                            >
                                                <span className="text-xs font-bold uppercase">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                                <span className="text-2xl font-bold">{date.getDate()}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">Available Slots</h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        {times.map((time, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setSelectedTime(time)}
                                                className={`py-3 px-4 rounded-lg text-sm font-medium border transition-all ${selectedTime === time ? 'bg-emerald-600 text-white border-emerald-600 shadow-md transform scale-105' : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-400'}`}
                                            >
                                                {time}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-12 flex justify-end">
                                    <button
                                        disabled={selectedDate === null || selectedTime === null}
                                        onClick={() => setStep(2)}
                                        className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                    >
                                        Next Step <ArrowRight size={18} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="p-8 animate-in fade-in slide-in-from-right duration-300">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <User className="text-emerald-500" /> Student Information
                                </h2>

                                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setStep(3); }}>
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Student Name</label>
                                            <div className="relative">
                                                <User className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                                <input required type="text" className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Enter name" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Parent Email</label>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                                <input required type="email" className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Enter email" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                                            <div className="relative">
                                                <Phone className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                                <input required type="tel" className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="+1 234 567 890" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Course Interest</label>
                                            <div className="relative">
                                                <Book className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                                <select className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500 outline-none appearance-none">
                                                    <option>Noorani Qaida (Beginner)</option>
                                                    <option>Quran Reading</option>
                                                    <option>Hifz Program</option>
                                                    <option>Arabic Language</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-emerald-50 p-4 rounded-xl flex gap-3 text-sm text-emerald-800 mt-6">
                                        <CheckCircle className="shrink-0 mt-0.5" size={16} />
                                        <p>You selected <strong>{selectedTime}</strong> on <strong>{dates[selectedDate || 0].toLocaleDateString()}</strong>. No credit card required.</p>
                                    </div>

                                    <div className="mt-8 flex justify-between items-center">
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="text-gray-500 font-bold hover:text-gray-700 transition-colors"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-full hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
                                        >
                                            Confirm Booking
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="p-8 h-full flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
                                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 text-green-500 animate-bounce">
                                    <CheckCircle size={48} />
                                </div>
                                <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Booking Confirmed!</h2>
                                <p className="text-gray-600 max-w-md mx-auto mb-8">
                                    We have sent a confirmation email to you. One of our admissions officers will contact you shortly via WhatsApp/Phone to maximize your trial experience.
                                </p>
                                <a href="/" className="bg-gray-900 text-white font-bold py-3 px-8 rounded-full hover:bg-black transition-colors">
                                    Return to Home
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
