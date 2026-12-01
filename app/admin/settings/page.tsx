"use client";

import { Save, Bell, Lock, Globe, CreditCard } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="max-w-4xl">
            <h1 className="text-2xl font-bold text-gray-800 mb-8">Platform Settings</h1>

            <div className="space-y-8">
                {/* General Settings */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><Globe size={20} /></div>
                        <h3 className="text-lg font-bold text-gray-900">General Information</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
                            <input type="text" defaultValue="Qutor" className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Support Email</label>
                            <input type="email" defaultValue="support@qutor.com" className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Description</label>
                            <textarea rows={3} defaultValue="The world's leading online Quran academy." className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"></textarea>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-amber-100 rounded-lg text-amber-600"><Bell size={20} /></div>
                        <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
                    </div>
                    <div className="space-y-4">
                        {["Email me when a new student signs up", "Email me when a tutor applies", "Send weekly summary reports"].map((item, i) => (
                            <label key={i} className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" defaultChecked className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300" />
                                <span className="text-gray-700">{item}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Payment Settings */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600"><CreditCard size={20} /></div>
                        <h3 className="text-lg font-bold text-gray-900">Payment Gateways</h3>
                    </div>
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg mb-4">
                        <div className="flex items-center gap-3">
                            <div className="font-bold text-gray-900">Stripe</div>
                            <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-bold">Active</span>
                        </div>
                        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">Configure</button>
                    </div>
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="font-bold text-gray-900">PayPal</div>
                            <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full font-bold">Inactive</span>
                        </div>
                        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">Connect</button>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-lg shadow-emerald-200">
                        <Save size={18} /> Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
