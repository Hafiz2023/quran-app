"use client";

import Link from "next/link";
import { Play, Star, CheckCircle, Users } from "lucide-react";
import { motion } from "framer-motion";

export default function Hero() {
    return (
        <div className="relative overflow-hidden bg-slate-50 pt-16 pb-20 lg:pt-24 lg:pb-28">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 opacity-10">
                <svg width="400" height="400" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#059669" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-4.9C93.5,9.3,82.2,22.9,71.1,34.2C60,45.5,49,54.5,37.1,62.6C25.2,70.7,12.4,77.9,-1.4,80.3C-15.2,82.7,-30,80.3,-42.9,73.1C-55.8,65.9,-66.8,53.9,-75.6,40.3C-84.4,26.7,-91,11.5,-89.6,-3.2C-88.2,-17.9,-78.8,-32,-67.7,-43.3C-56.6,-54.6,-43.8,-63.1,-30.9,-71.1C-18,-79.1,-5,-86.6,6.3,-97.5L17.6,-108.4" transform="translate(100 100)" />
                </svg>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    {/* Left Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            Over 50,000 Active Students
                        </div>

                        <h1 className="text-4xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                            Master the Quran <br />
                            <span className="text-emerald-600">from Anywhere</span>
                        </h1>

                        <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                            Connect with hand-picked, expert tutors for Tajweed, Hifz, and Arabic. Experience the world's most advanced Quran classroom designed for kids and adults.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 mb-10">
                            <Link
                                href="/tutors"
                                className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-white bg-emerald-600 hover:bg-emerald-700 transition-all duration-300 shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/50 transform hover:-translate-y-1"
                            >
                                Find a Tutor
                            </Link>
                            <Link
                                href="/how-it-works"
                                className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-all duration-300 shadow-sm hover:shadow-md gap-2"
                            >
                                <Play size={20} className="text-emerald-600 fill-current" />
                                How it Works
                            </Link>
                        </div>

                        <div className="flex items-center gap-6 text-sm text-gray-500 font-medium">
                            <div className="flex items-center gap-2">
                                <CheckCircle size={18} className="text-emerald-500" />
                                <span>Verified Tutors</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle size={18} className="text-emerald-500" />
                                <span>24/7 Availability</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle size={18} className="text-emerald-500" />
                                <span>Free Trial</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Image/Visual */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="relative"
                    >
                        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
                            {/* Main Card */}
                            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 z-10 relative">
                                <div className="bg-gray-50 p-4 border-b border-gray-100 flex items-center justify-between">
                                    <div className="flex gap-2">
                                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                    </div>
                                    <div className="text-xs font-mono text-gray-400">Live Classroom</div>
                                </div>
                                <div className="p-6 bg-gradient-to-br from-emerald-50 to-white aspect-[4/3] flex flex-col items-center justify-center relative">
                                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#059669_1px,transparent_1px)] [background-size:16px_16px]"></div>

                                    {/* Mock Video Interface */}
                                    <div className="grid grid-cols-2 gap-4 w-full h-full">
                                        <div className="bg-gray-800 rounded-xl relative overflow-hidden shadow-lg group">
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                            <div className="absolute bottom-3 left-3 text-white text-sm font-medium">Tutor Ahmed</div>
                                            <div className="h-full w-full flex items-center justify-center text-gray-600 bg-gray-200">
                                                <Users size={48} className="text-gray-400" />
                                            </div>
                                        </div>
                                        <div className="bg-gray-100 rounded-xl relative overflow-hidden shadow-lg border border-gray-200">
                                            <div className="absolute bottom-3 left-3 text-gray-700 text-sm font-medium bg-white/80 px-2 py-1 rounded">You</div>
                                            <div className="h-full w-full flex items-center justify-center">
                                                <span className="text-6xl">📖</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 w-full bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                                        <div className="flex gap-4">
                                            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600"><span className="font-bold">A</span></div>
                                            <div className="h-2 w-32 bg-gray-100 rounded-full self-center"></div>
                                        </div>
                                        <div className="bg-red-500 text-white text-xs px-2 py-1 rounded font-bold animate-pulse">LIVE</div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Badge */}
                            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-gray-50 flex items-center gap-3 animate-bounce-slow">
                                <div className="bg-yellow-100 p-2 rounded-lg text-yellow-600">
                                    <Star fill="currentColor" size={24} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-gray-900">4.9/5 Rating</div>
                                    <div className="text-xs text-gray-500">From parents</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
