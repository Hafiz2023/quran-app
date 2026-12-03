"use client";

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ArrowLeft, User, Mail, Book, Phone, MapPin, CreditCard, Save, Calendar, Activity, Trash2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { StatusChip } from '@/components/admin/StatusChip';
import { fetchWithTimeout } from '@/lib/http/fetchWithTimeout';
import { formatAbbreviatedDate } from '@/lib/utils/formatDate';

import type { StudentRecord } from '@/lib/services/studentService';

export default function StudentDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [student, setStudent] = useState<StudentRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Partial<StudentRecord>>({});
    const [feedback, setFeedback] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const res = await fetchWithTimeout(`/api/students/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setStudent(data);
                    setFormData(data);
                } else {
                    router.push('/admin/students');
                }
            } catch (error) {
                console.error("Error fetching student:", error);
                setErrorMsg("Unable to load student details.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            void fetchStudent();
        }
    }, [id, router]);

    const handleSave = async () => {
        setFeedback(null);
        setErrorMsg(null);
        try {
            const res = await fetchWithTimeout(`/api/students/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const updated: StudentRecord = await res.json();
                setStudent(updated);
                setFormData(updated);
                setIsEditing(false);
                setFeedback("Student profile updated successfully.");
            } else {
                setErrorMsg("Failed to update student.");
            }
        } catch (error) {
            console.error("Error updating:", error);
            setErrorMsg("Error updating student.");
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this student? This action cannot be undone.")) return;

        try {
            const res = await fetchWithTimeout(`/api/students/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                router.push('/admin/students');
            } else {
                setErrorMsg("Failed to delete student.");
            }
        } catch (error) {
            console.error("Error deleting:", error);
            setErrorMsg("Error deleting student.");
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading student details...</div>;
    if (!student) return null;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <Link
                    href="/admin/students"
                    className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-full transition-colors text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                    aria-label="Back to students"
                >
                    <ArrowLeft size={22} />
                </Link>
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {isEditing ? 'Edit Student' : 'Student Profile'}
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Serial No: <span className="font-mono bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-300">{student.serialNumber || 'N/A'}</span>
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
                                        <div className="font-semibold text-slate-900 dark:text-white text-lg">{student.name}</div>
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
                                            <Mail size={16} className="text-emerald-600/70 shrink-0" /> {student.email}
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
                                            <Phone size={16} className="text-emerald-600/70 shrink-0" /> {student.phoneNumber || 'Not Provided'}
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
                                            <CreditCard size={16} className="text-emerald-600/70 shrink-0" /> {student.cnic || 'Not Provided'}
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
                                        <MapPin size={16} className="text-emerald-600/70 mt-1 shrink-0" /> {student.address || 'Not Provided'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-card p-6 rounded-2xl shadow-xs border border-border">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                            <Book size={20} className="text-emerald-600 dark:text-emerald-400" /> Academic Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Course</label>
                                {isEditing ? (
                                    <select
                                        value={formData.course || ''}
                                        onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                                        className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                    >
                                        <option value="Hifz">Hifz</option>
                                        <option value="Tajweed">Tajweed</option>
                                        <option value="Arabic">Arabic</option>
                                        <option value="Islamic Studies">Islamic Studies</option>
                                        <option value="Nazra Quran">Nazra Quran</option>
                                    </select>
                                ) : (
                                    <div className="font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800 px-3 py-1 rounded-lg w-fit">
                                        {student.course}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Current Progress</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.progress || ''}
                                        onChange={(e) => setFormData({ ...formData, progress: e.target.value })}
                                        className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                ) : (
                                    <div className="font-medium text-slate-800 dark:text-slate-200">
                                        {student.progress}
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
                                        <option value="Inactive">Inactive</option>
                                        <option value="On Leave">On Leave</option>
                                    </select>
                                ) : (
                                    <StatusChip status={student.status} />
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Joined Date</label>
                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                    <Calendar size={16} className="text-emerald-600/70" /> {formatAbbreviatedDate(student.joinDate || student.createdAt)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar / quick stats */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 text-white p-6 rounded-2xl shadow-lg">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold mb-4 backdrop-blur-sm border border-white/30">
                            {student.name ? student.name.charAt(0).toUpperCase() : '?'}
                        </div>
                        <h3 className="text-xl font-bold mb-1">{student.name}</h3>
                        <p className="text-emerald-100 text-sm mb-4 break-all">{student.email}</p>

                        <div className="pt-4 border-t border-white/20">
                            <div className="flex justify-between items-center text-sm mb-2">
                                <span className="text-emerald-100">Completion</span>
                                <span className="font-bold tabular-nums">{student.progressPercent ?? 60}%</span>
                            </div>
                            <div className="w-full bg-black/20 rounded-full h-1.5">
                                <div className="bg-white h-1.5 rounded-full transition-all duration-500" style={{ width: `${student.progressPercent ?? 60}%` }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-card p-6 rounded-2xl shadow-xs border border-border">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                            <Activity size={18} className="text-emerald-600 dark:text-emerald-400" /> Notes
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                            No additional notes specifically tracked for this student yet.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
