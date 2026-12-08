"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "./ThemeToggle";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);

    const navLinks = [
        { name: "Tutors", href: "/tutors" },
        { name: "Courses", href: "/#courses" },
        { name: "Plans", href: "/plans" },
        { name: "PDF Library", href: "/library" },
    ];

    return (
        <nav className="sticky top-0 z-50 bg-white/90 dark:bg-[#07110d]/90 backdrop-blur-md border-b border-border">
            <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16 sm:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="bg-emerald-600 group-hover:bg-emerald-700 p-2 rounded-lg text-white group-hover:scale-105 transition-all duration-200">
                            <BookOpen size={22} className="sm:w-6 sm:h-6" />
                        </div>
                        <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Noor ul Quran</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-7">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors duration-200"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop Auth Buttons */}
                    <div className="hidden md:flex items-center gap-3">
                        <ThemeToggle />
                        <Link
                            href="/login"
                            className="text-slate-700 dark:text-slate-200 font-medium hover:text-emerald-700 dark:hover:text-emerald-400 px-4 py-2 transition-colors"
                        >
                            Log In
                        </Link>
                        <Link
                            href="/signup"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 min-h-[42px] inline-flex items-center justify-center rounded-full font-medium transition-all duration-200 shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/40 hover:-translate-y-0.5 active:scale-[0.98]"
                        >
                            Sign Up
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center gap-2">
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label={isOpen ? "Close menu" : "Open menu"}
                            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 focus:outline-none transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                        >
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="md:hidden bg-card border-t border-border overflow-hidden shadow-lg"
                    >
                        <div className="px-4 pt-4 pb-6 space-y-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="flex items-center px-4 py-3 min-h-[44px] text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 rounded-xl transition-colors"
                                    onClick={() => setIsOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <div className="pt-4 mt-4 border-t border-border flex flex-col gap-3">
                                <Link
                                    href="/book-trial"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center justify-center w-full px-4 py-3 min-h-[44px] bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-full font-semibold hover:bg-emerald-100 transition-colors"
                                >
                                    Book Free Trial
                                </Link>
                                <Link
                                    href="/login"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center justify-center w-full px-4 py-3 min-h-[44px] border border-border text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors"
                                >
                                    Log In
                                </Link>
                                <Link
                                    href="/signup"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center justify-center w-full px-4 py-3 min-h-[44px] bg-emerald-600 text-white rounded-full font-semibold hover:bg-emerald-700 shadow-md transition-colors"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
