"use client";

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ArrowLeft, User, Mail, Globe, Phone, MapPin, CreditCard, Save, Check, Award, Trash2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { StatusChip } from '@/components/admin/StatusChip';
import { fetchWithTimeout } from '@/lib/http/fetchWithTimeout';

import type { TutorRecord } from '@/lib/services/tutorService';

export default function TutorDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [tutor, setTutor] = useState<TutorRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Partial<TutorRecord>>({});
    const [feedback, setFeedback] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        const fetchTutor = async () => {
            try {
                const res = await fetchWithTimeout(`/api/tutors/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setTutor(data);
                    setFormData(data);
                } else {
                    router.push('/admin/tutors');
                }
            } catch (error) {
                console.error("Error fetching tutor:", error);
                setErrorMsg("Unable to load tutor details.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            void fetchTutor();
        }
    }, [id, router]);

    const handleSave = async () => {
        setFeedback(null);
        setErrorMsg(null);
        try {
            const res = await fetchWithTimeout(`/api/tutors/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const updated: TutorRecord = await res.json();
                setTutor(updated);
                setFormData(updated);
                setIsEditing(false);
                setFeedback("Tutor profile updated successfully.");
            } else {
                setErrorMsg("Failed to update tutor.");
            }
        } catch (error) {
            console.error("Error updating:", error);
            setErrorMsg("Error updating tutor.");
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this tutor? This action cannot be undone.")) return;

        try {
            const res = await fetchWithTimeout(`/api/tutors/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                router.push('/admin/tutors');
            } else {
                setErrorMsg("Failed to delete tutor.");
            }
        } catch (error) {
            console.error("Error deleting:", error);
            setErrorMsg("Error deleting tutor.");
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading tutor details...</div>;
    if (!tutor) return null;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <Link
                    href="/admin/tutors"
                    className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-full transition-colors text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                    aria-label="Back to tutors"
                >
                    <ArrowLeft size={22} />
                </Link>
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {isEditing ? 'Edit Tutor Profile' : 'Tutor Profile'}
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Serial No: <span className="font-mono bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-300">{tutor.serialNumber || 'N/A'}</span>
                    </p>
                </div>
                <div className="ml-auto flex flex-wrap gap-2">
                    {isEditing ? (
                        <>
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="px-4 py-2 min-h-[40px] text-slate-600 dark:text-slate-300 font-medium border border-border hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSave}
                                className="px-5 py-2 min-h-[40px] bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-all active:scale-[0.98] flex items-center gap-2 shadow-sm cursor-pointer"
                            >
                                <Save size={18} /> Save Changes
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="px-4 py-2 min-h-[40px] text-rose-600 dark:text-rose-400 font-medium hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors flex items-center gap-2 border border-rose-200 dark:border-rose-900 cursor-pointer"
                            >
                                <Trash2 size={18} /> Delete
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="px-5 py-2 min-h-[40px] bg-card border border-border text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:border-emerald-300 transition-colors cursor-pointer"
                            >
                                Edit Profile
                            </button>
                        </>
                    )}
                </div>
            </div>

            {errorMsg && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
                    {errorMsg}
                </div>
            )}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Info Card */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-card p-6 rounded-2xl shadow-xs border border-border">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                            <User size={20} className="text-emerald-600 dark:text-emerald-400" /> Personal Information
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.name || ''}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="font-semibold text-slate-900 dark:text-white text-lg">{tutor.name}</div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Email Address</label>
                                    {isEditing ? (
                                        <input
                                            type="email"
                                            value={formData.email || ''}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 break-all">
                                            <Mail size={16} className="text-emerald-600/70 shrink-0" /> {tutor.email}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Phone Number</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.phoneNumber || ''}
                                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                            placeholder="+92 300 1234567"
                                            className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                            <Phone size={16} className="text-emerald-600/70 shrink-0" /> {tutor.phoneNumber || 'Not Provided'}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">CNIC / ID Number</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.cnic || ''}
                                            onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                                            placeholder="35202-1234567-1"
                                            className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                            <CreditCard size={16} className="text-emerald-600/70 shrink-0" /> {tutor.cnic || 'Not Provided'}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Address</label>
                                {isEditing ? (
                                    <textarea
                                        value={formData.address || ''}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        rows={3}
                                        className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                ) : (
                                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                                        <MapPin size={16} className="text-emerald-600/70 mt-1 shrink-0" /> {tutor.address || 'Not Provided'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-card p-6 rounded-2xl shadow-xs border border-border">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                            <Award size={20} className="text-emerald-600 dark:text-emerald-400" /> Qualification &amp; Status
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Country</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.country || ''}
                                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                        className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                ) : (
                                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                        <Globe size={16} className="text-emerald-600/70" /> {tutor.country}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Status</label>
                                {isEditing ? (
                                    <select
                                        value={formData.status || 'Active'}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Pending Approval">Pending Approval</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                ) : (
                                    <StatusChip status={tutor.status} />
                                )}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Qualified Courses</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.courses || ''}
                                        onChange={(e) => setFormData({ ...formData, courses: e.target.value })}
                                        className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                ) : (
                                    <div className="font-medium text-slate-800 dark:text-slate-200">
                                        {tutor.courses || 'None listed'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar / quick stats */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 text-white p-6 rounded-2xl shadow-lg text-center">
                        <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl font-bold mb-4 backdrop-blur-sm border border-white/30 mx-auto">
                            {tutor.name ? tutor.name.charAt(0).toUpperCase() : '?'}
                        </div>
                        <h3 className="text-xl font-bold mb-1">{tutor.name}</h3>
                        <p className="text-emerald-100 text-sm break-all">{tutor.email}</p>
                    </div>

                    <div className="bg-card p-6 rounded-2xl shadow-xs border border-border">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                            <Check size={18} className="text-emerald-600 dark:text-emerald-400" /> Stats
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-3 bg-emerald-50/70 dark:bg-emerald-950/40 rounded-xl border border-emerald-100 dark:border-emerald-900">
                                <div className="font-bold text-xl text-emerald-700 dark:text-emerald-400 tabular-nums">{tutor.students || 0}</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">Students</div>
                            </div>
                            <div className="text-center p-3 bg-amber-50/70 dark:bg-amber-950/40 rounded-xl border border-amber-100 dark:border-amber-900">
                                <div className="font-bold text-xl text-amber-600 dark:text-amber-400 tabular-nums">{tutor.rating || 0}</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">Rating</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
