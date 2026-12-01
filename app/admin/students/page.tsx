"use client";

import { Search, Filter, MoreHorizontal, User, Mail, Book, Plus, X, Phone, MapPin, CreditCard, Eye, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from 'next/link';

export default function StudentsPage() {
    const [students, setStudents] = useState<any[]>([]);
    const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form State
    const [newStudent, setNewStudent] = useState({
        name: '',
        email: '',
        course: '',
        phoneNumber: '',
        address: '',
        cnic: ''
    });

    // Filter State
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    const categories = ["All", "Hifz", "Tajweed", "Arabic", "Islamic Studies", "Nazra Quran"];

    useEffect(() => {
        fetchStudents();
    }, []);

    useEffect(() => {
        let result = students;

        // Filter by Category
        if (selectedCategory !== "All") {
            result = result.filter(s => s.course === selectedCategory);
        }

        // Filter by Search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(s =>
                s.name.toLowerCase().includes(query) ||
                s.email.toLowerCase().includes(query) ||
                s.serialNumber?.toLowerCase().includes(query)
            );
        }

        setFilteredStudents(result);
    }, [students, selectedCategory, searchQuery]);

    const fetchStudents = async () => {
        try {
            const res = await fetch('/api/students');
            if (res.ok) {
                const data = await res.json();
                setStudents(data);
            } else {
                console.error("Failed to fetch students");
            }
        } catch (error) {
            console.error("Error fetching students:", error);
        }
    };

    const handleAddStudent = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newStudent.name || !newStudent.email || !newStudent.course) {
            alert("Please fill in required fields.");
            return;
        }

        try {
            const res = await fetch('/api/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newStudent),
            });

            if (res.ok) {
                const data = await res.json();
                alert(`Student Added Successfully! Serial No: ${data.student.serialNumber}`);
                setStudents(prev => [data.student, ...prev]);
                setIsAddModalOpen(false);
                setNewStudent({ name: '', email: '', course: '', phoneNumber: '', address: '', cnic: '' });
            } else {
                alert("Failed to save student to database");
            }
        } catch (error) {
            console.error("Failed to save student:", error);
            alert("Error saving student");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        try {
            const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setStudents(prev => prev.filter(p => p.id.toString() !== id.toString()));
            }
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <div className="space-y-6 relative h-full flex flex-col">
            <div className="flex justify-between items-center shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Students Management</h1>
                    <p className="text-sm text-gray-500">Manage all your enrolled students from here.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-lg shadow-emerald-200"
                >
                    <Plus size={18} /> Add New Student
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
                {/* Category Tabs/Filter */}
                <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat
                                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                                }`}
                        >
                            {cat}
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
                                <th className="p-4">Student</th>
                                <th className="p-4">Course</th>
                                <th className="p-4">Contact</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">
                                        No students found in this category.
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((student) => (
                                    <tr key={student.id} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="p-4 pl-6 font-mono text-gray-500 text-xs">
                                            {student.serialNumber || '-'}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-700 flex items-center justify-center font-bold border-2 border-white shadow-sm">
                                                    {student.name ? student.name.charAt(0) : '?'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900">{student.name}</div>
                                                    <div className="text-xs text-gray-500">{student.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="flex items-center gap-2 text-gray-700 font-medium bg-gray-100 w-fit px-2 py-1 rounded-lg">
                                                <Book size={14} className="text-gray-500" /> {student.course}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            <div className="text-xs">{student.phoneNumber || 'N/A'}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${student.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                student.status === "Inactive" ? "bg-red-50 text-red-700 border-red-100" :
                                                    "bg-amber-50 text-amber-700 border-amber-100"
                                                }`}>
                                                {student.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/admin/students/${student.id}`}
                                                    className="text-gray-400 hover:text-emerald-600 p-2 rounded-lg hover:bg-emerald-50 transition-colors"
                                                    title="View Profile"
                                                >
                                                    <Eye size={18} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(student.id)}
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

            {/* Add Student Modal */}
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
                            <h3 className="font-bold text-xl text-gray-800">Add New Student</h3>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleAddStudent} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                    <div className="relative">
                                        <User size={18} className="absolute left-3 top-3 text-gray-400" />
                                        <input
                                            required
                                            type="text"
                                            value={newStudent.name}
                                            onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Abdullah Khan"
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
                                            value={newStudent.email}
                                            onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="student@example.com"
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
                                            value={newStudent.phoneNumber}
                                            onChange={(e) => setNewStudent({ ...newStudent, phoneNumber: e.target.value })}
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
                                            value={newStudent.cnic}
                                            onChange={(e) => setNewStudent({ ...newStudent, cnic: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="35202-1234567-1"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                                <div className="relative">
                                    <Book size={18} className="absolute left-3 top-3 text-gray-400" />
                                    <select
                                        required
                                        value={newStudent.course}
                                        onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 appearance-none bg-white"
                                    >
                                        <option value="">Select a course</option>
                                        <option value="Hifz">Hifz</option>
                                        <option value="Tajweed">Tajweed</option>
                                        <option value="Arabic">Arabic</option>
                                        <option value="Islamic Studies">Islamic Studies</option>
                                        <option value="Nazra Quran">Nazra Quran</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Residential Address</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-3 top-3 text-gray-400" />
                                    <textarea
                                        rows={3}
                                        value={newStudent.address}
                                        onChange={(e) => setNewStudent({ ...newStudent, address: e.target.value })}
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
                                    Add Student
                                </button>
                            </div>
                        </form>
                    </div>
                </>
            )}
        </div>
    );
}
