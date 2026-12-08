"use client";

import Link from "next/link";
import { BookOpen, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";

function LoginContent() {
    const searchParams = useSearchParams();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (searchParams.get("registered") === "true") {
            setSuccessMessage("Account created successfully! Please sign in.");
        }
        if (searchParams.get("reason") === "session") {
            setError("Your session could not be verified. Please sign in again.");
        }
    }, [searchParams]);

    const fillDemo = (email: string, password: string) => {
        setFormData({ email, password });
        setError("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetchWithTimeout("/api/auth/login", {
                method: "POST",
                timeoutMs: 30000,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setError(data?.error ?? "Invalid email or password.");
                return;
            }

            const destination = data?.redirectTo === "/admin" ? "/admin" : "/dashboard";
            window.location.assign(destination);
        } catch {
            setError("Request timed out while signing in. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-white text-slate-900">
            <div className="hidden lg:relative lg:flex flex-col justify-between p-12 bg-emerald-900 text-white overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=2000')] bg-cover bg-center opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 to-emerald-900/50" />

                <div className="relative z-10">
                    <Link href="/" className="flex items-center gap-2 text-white mb-12">
                        <div className="bg-emerald-600 p-2 rounded-lg">
                            <BookOpen size={24} />
                        </div>
                        <span className="text-2xl font-bold">Qutor</span>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                    >
                        <h1 className="text-4xl font-bold mb-6 leading-tight">
                            Welcome back to your <br /> spiritual journey.
                        </h1>
                        <p className="text-emerald-100 text-lg max-w-md leading-relaxed">
                            &ldquo;The best among you are those who learn the Qur&apos;an and teach it.&rdquo;
                            <span className="block mt-4 text-emerald-300 text-sm font-bold">- Sahih Al-Bukhari</span>
                        </p>
                    </motion.div>
                </div>

                <div className="relative z-10 flex gap-2">
                    <div className="h-1 w-12 bg-white rounded-full" />
                    <div className="h-1 w-2 bg-white/30 rounded-full" />
                    <div className="h-1 w-2 bg-white/30 rounded-full" />
                </div>
            </div>

            <div className="flex items-center justify-center p-8 sm:p-12 lg:p-16">
                <div className="w-full max-w-md space-y-7">
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-slate-900">Sign in to your account</h2>
                        <p className="mt-2 text-slate-500">
                            Don&apos;t have an account?{" "}
                            <Link href="/signup" className="font-bold text-emerald-600 hover:text-emerald-700">
                                Sign up for free
                            </Link>
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                            Quick Role Access (Demo Accounts)
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                type="button"
                                onClick={() => fillDemo("student@qutor.com", "Student@1234")}
                                className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                                Student
                            </button>
                            <button
                                type="button"
                                onClick={() => fillDemo("ahmed@qutor.com", "Tutor@1234")}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                                Tutor
                            </button>
                            <button
                                type="button"
                                onClick={() => fillDemo("admin@qutor.com", "Admin@1234")}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                                Admin
                            </button>
                        </div>
                    </div>

                    {successMessage && (
                        <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl text-sm font-medium border border-emerald-200 flex items-center gap-2">
                            <BookOpen size={16} /> {successMessage}
                        </div>
                    )}

                    {error && (
                        <div role="alert" className="bg-rose-50 text-rose-700 p-4 rounded-xl text-sm font-medium border border-rose-200">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-900 block">Email Address</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-3 pl-11 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-slate-900 placeholder:text-slate-400"
                                    placeholder="name@example.com"
                                    required
                                />
                                <Mail className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-900 block">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full px-4 py-3 pl-11 pr-12 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-slate-900 placeholder:text-slate-400"
                                    placeholder="••••••••"
                                    required
                                />
                                <Lock className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 group disabled:opacity-75 cursor-pointer"
                        >
                            {loading ? (
                                "Signing in..."
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>}>
            <LoginContent />
        </Suspense>
    );
}
