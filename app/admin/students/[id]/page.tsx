"use client";

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ArrowLeft, User, Mail, Book, Phone, MapPin, CreditCard, Save, Calendar, Activity, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function StudentDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [student, setStudent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const res = await fetch(`/api/students/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setStudent(data);
                    setFormData(data);
                } else {
                    alert("Student not found");
                    router.push('/admin/students');
                }
            } catch (error) {
                console.error("Error fetching student:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchStudent();
        }
    }, [id, router]);

    const handleSave = async () => {
        try {
            const res = await fetch(`/api/students/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setStudent(formData);
                setIsEditing(false);
                alert("Student updated successfully");
            } else {
                alert("Failed to update student");
            }
        } catch (error) {
            console.error("Error updating:", error);
            alert("Error updating student");
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this student? This action cannot be undone.")) return;

        try {
            const res = await fetch(`/api/students/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                alert("Student deleted successfully");
                router.push('/admin/students');
            } else {
                alert("Failed to delete student");
            }
        } catch (error) {
            console.error("Error deleting:", error);
            alert("Error deleting student");
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading student details...</div>;
    if (!student) return null;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/admin/students" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                    <ArrowLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {isEditing ? 'Edit Student' : 'Student Profile'}
                    </h1>
                    <p className="text-sm text-gray-500">
                        Serial No: <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700">{student.serialNumber || 'N/A'}</span>
                    </p>
                </div>
                <div className="ml-auto flex gap-2">
                    {isEditing ? (
                        <>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-5 py-2 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-lg shadow-emerald-200"
                            >
                                <Save size={18} /> Save Changes
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 text-red-600 font-medium hover:bg-red-50 rounded-xl transition-colors flex items-center gap-2 border border-transparent hover:border-red-100"
                            >
                                <Trash2 size={18} /> Delete
                            </button>
                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-5 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Edit Profile
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Info Card */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <User size={20} className="text-emerald-600" /> Personal Information
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="font-semibold text-gray-800 text-lg">{student.name}</div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                                    {isEditing ? (
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2 text-gray-700">
                                            <Mail size={16} className="text-gray-400" /> {student.email}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.phoneNumber || ''}
                                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                            placeholder="+92 300 1234567"
                                            className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2 text-gray-700">
                                            <Phone size={16} className="text-gray-400" /> {student.phoneNumber || 'Not Provided'}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">CNIC / ID Number</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.cnic || ''}
                                            onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                                            placeholder="35202-1234567-1"
                                            className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-2 text-gray-700">
                                            <CreditCard size={16} className="text-gray-400" /> {student.cnic || 'Not Provided'}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
                                {isEditing ? (
                                    <textarea
                                        value={formData.address || ''}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        rows={3}
                                        className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                ) : (
                                    <div className="flex items-start gap-2 text-gray-700">
                                        <MapPin size={16} className="text-gray-400 mt-1" /> {student.address || 'Not Provided'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <Book size={20} className="text-emerald-600" /> Academic Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Course</label>
                                {isEditing ? (
                                    <select
                                        value={formData.course}
                                        onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                                        className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                                    >
                                        <option value="Hifz">Hifz</option>
                                        <option value="Tajweed">Tajweed</option>
                                        <option value="Arabic">Arabic</option>
                                        <option value="Islamic Studies">Islamic Studies</option>
                                        <option value="Nazra Quran">Nazra Quran</option>
                                    </select>
                                ) : (
                                    <div className="font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg w-fit">
                                        {student.course}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Current Progress</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.progress}
                                        onChange={(e) => setFormData({ ...formData, progress: e.target.value })}
                                        className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                ) : (
                                    <div className="font-medium text-gray-800">
                                        {student.progress}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                                {isEditing ? (
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                        <option value="On Leave">On Leave</option>
                                    </select>
                                ) : (
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${student.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                        student.status === "Inactive" ? "bg-red-50 text-red-700 border-red-100" :
                                            "bg-amber-50 text-amber-700 border-amber-100"
                                        }`}>
                                        {student.status}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Joined Date</label>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <Calendar size={16} className="text-gray-400" /> {student.joinDate}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar / quick stats */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-2xl shadow-lg">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold mb-4 backdrop-blur-sm border border-white/30">
                            {student.name ? student.name.charAt(0) : '?'}
                        </div>
                        <h3 className="text-xl font-bold mb-1">{student.name}</h3>
                        <p className="text-emerald-100 text-sm mb-4">{student.email}</p>

                        <div className="pt-4 border-t border-white/20">
                            <div className="flex justify-between items-center text-sm mb-2">
                                <span className="text-emerald-100">Completion</span>
                                <span className="font-bold">60%</span>
                            </div>
                            <div className="w-full bg-black/20 rounded-full h-1.5">
                                <div className="bg-white h-1.5 rounded-full" style={{ width: '60%' }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Activity size={18} className="text-emerald-600" /> Notes
                        </h3>
                        <p className="text-sm text-gray-500 italic">
                            No additional notes specifically tracked for this student yet.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
