"use client";

import { Search, Filter, MoreHorizontal, User, Mail, Book, Plus, X, Phone, MapPin, CreditCard, Eye, Trash2, Globe, Star, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from 'next/link';

export default function TutorsPage() {
    const [tutors, setTutors] = useState<any[]>([]);
    const [filteredTutors, setFilteredTutors] = useState<any[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form State
    const [newTutor, setNewTutor] = useState({
        name: '',
        email: '',
        country: '',
        phoneNumber: '',
        address: '',
        cnic: '',
        courses: '' // e.g. "Hifz, Tajweed"
    });

    // Filter State
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    const statuses = ["All", "Active", "Pending Approval", "Inactive"];

    useEffect(() => {
        fetchTutors();
    }, []);

    useEffect(() => {
        let result = tutors;

        // Filter by Status
        if (selectedStatus !== "All") {
            result = result.filter(t => t.status === selectedStatus);
        }

        // Filter by Search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(t =>
                t.name.toLowerCase().includes(query) ||
                t.email.toLowerCase().includes(query) ||
                t.serialNumber?.toLowerCase().includes(query)
            );
        }

        setFilteredTutors(result);
    }, [tutors, selectedStatus, searchQuery]);

    const fetchTutors = async () => {
        try {
            const res = await fetch('/api/tutors');
            if (res.ok) {
                const data = await res.json();
                setTutors(data);
            } else {
                console.error("Failed to fetch tutors");
            }
        } catch (error) {
            console.error("Error fetching tutors:", error);
        }
    };

    const handleAddTutor = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newTutor.name || !newTutor.email || !newTutor.country) {
            alert("Please fill in required fields.");
            return;
        }

        try {
            const res = await fetch('/api/tutors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTutor),
            });

            if (res.ok) {
                const data = await res.json();
                alert(`Tutor Invited Successfully! Serial No: ${data.tutor.serialNumber}`);
                setTutors(prev => [data.tutor, ...prev]);
                setIsAddModalOpen(false);
                setNewTutor({ name: '', email: '', country: '', phoneNumber: '', address: '', cnic: '', courses: '' });
            } else {
                alert("Failed to save tutor");
            }
        } catch (error) {
            console.error("Failed to save tutor:", error);
            alert("Error saving tutor");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        try {
            const res = await fetch(`/api/tutors/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setTutors(prev => prev.filter(p => p.id.toString() !== id.toString()));
            }
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <div className="space-y-6 relative h-full flex flex-col">
            <div className="flex justify-between items-center shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Tutors Management</h1>
                    <p className="text-sm text-gray-500">Manage all your qualified tutors from here.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-lg shadow-emerald-200"
                >
                    <Plus size={18} /> Invite Tutor
                </button>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 shrink-0">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by name, email or serial..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    />
                </div>
                {/* Status Filter */}
                <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
                    {statuses.map(status => (
                        <button
                            key={status}
                            onClick={() => setSelectedStatus(status)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${selectedStatus === status
                                ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-1 overflow-hidden flex flex-col">
                <div className="overflow-auto flex-1">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-sm">
                            <tr>
                                <th className="p-4 pl-6">Serial</th>
                                <th className="p-4">Tutor</th>
                                <th className="p-4">Contact</th>
                                <th className="p-4">Location</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {filteredTutors.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">
                                        No tutors found.
                                    </td>
                                </tr>
                            ) : (
                                filteredTutors.map((tutor) => (
                                    <tr key={tutor.id} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="p-4 pl-6 font-mono text-gray-500 text-xs">
                                            {tutor.serialNumber || '-'}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-700 flex items-center justify-center font-bold border-2 border-white shadow-sm">
                                                    {tutor.name ? tutor.name.charAt(0) : '?'}
                                                </div>
                                                <Link href={`/admin/tutors/${tutor.id}`} className="hover:text-emerald-600 transition-colors">
                                                    <div className="font-bold text-gray-900">{tutor.name}</div>
                                                    <div className="text-xs text-gray-500">{tutor.email}</div>
                                                </Link>
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            <div className="text-xs">{tutor.phoneNumber || 'N/A'}</div>
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            <div className="flex items-center gap-1">
                                                <Globe size={14} className="text-gray-400" />
                                                <span className="text-xs">{tutor.country || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${tutor.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                tutor.status === "Pending Approval" ? "bg-amber-50 text-amber-700 border-amber-100" :
                                                    "bg-red-50 text-red-700 border-red-100"
                                                }`}>
                                                {tutor.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/admin/tutors/${tutor.id}`}
                                                    className="text-gray-400 hover:text-emerald-600 p-2 rounded-lg hover:bg-emerald-50 transition-colors"
                                                    title="View Profile"
                                                >
                                                    <Eye size={18} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(tutor.id)}
                                                    className="text-gray-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Tutor Modal */}
            {isAddModalOpen && (
                <>
                    <div
                        onClick={() => setIsAddModalOpen(false)}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
                    />
                    <div
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-xl w-full max-w-2xl z-50 overflow-hidden max-h-[90vh] overflow-y-auto"
                    >
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <h3 className="font-bold text-xl text-gray-800">Invite New Tutor</h3>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleAddTutor} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                    <div className="relative">
                                        <User size={18} className="absolute left-3 top-3 text-gray-400" />
                                        <input
                                            required
                                            type="text"
                                            value={newTutor.name}
                                            onChange={(e) => setNewTutor({ ...newTutor, name: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Sheikh Ahmed"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                                    <div className="relative">
                                        <Mail size={18} className="absolute left-3 top-3 text-gray-400" />
                                        <input
                                            required
                                            type="email"
                                            value={newTutor.email}
                                            onChange={(e) => setNewTutor({ ...newTutor, email: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="tutor@example.com"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone size={18} className="absolute left-3 top-3 text-gray-400" />
                                        <input
                                            type="text"
                                            value={newTutor.phoneNumber}
                                            onChange={(e) => setNewTutor({ ...newTutor, phoneNumber: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="+92 300 1234567"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">CNIC / ID Card No</label>
                                    <div className="relative">
                                        <CreditCard size={18} className="absolute left-3 top-3 text-gray-400" />
                                        <input
                                            type="text"
                                            value={newTutor.cnic}
                                            onChange={(e) => setNewTutor({ ...newTutor, cnic: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="35202-1234567-1"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                                    <div className="relative">
                                        <Globe size={18} className="absolute left-3 top-3 text-gray-400" />
                                        <input
                                            required
                                            type="text"
                                            value={newTutor.country}
                                            onChange={(e) => setNewTutor({ ...newTutor, country: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Egypt"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Courses (comma separated)</label>
                                    <div className="relative">
                                        <Book size={18} className="absolute left-3 top-3 text-gray-400" />
                                        <input
                                            type="text"
                                            value={newTutor.courses}
                                            onChange={(e) => setNewTutor({ ...newTutor, courses: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Hifz, Tajweed"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Residential Address</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-3 top-3 text-gray-400" />
                                    <textarea
                                        rows={3}
                                        value={newTutor.address}
                                        onChange={(e) => setNewTutor({ ...newTutor, address: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                                        placeholder="Full address here..."
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 py-2.5 text-gray-600 font-medium hover:bg-gray-50 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
                                >
                                    Invite Tutor
                                </button>
                            </div>
                        </form>
                    </div>
                </>
            )}
        </div>
    );
}
