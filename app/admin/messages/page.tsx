"use client";

import { Search, Star, Archive, MoreVertical, Reply } from "lucide-react";
import { useState, useEffect } from "react";

export default function MessagesPage() {
    const [messages, setMessages] = useState<any[]>([]);
    const [selectedMessage, setSelectedMessage] = useState<any>(null);

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await fetch('/api/messages');
                if (res.ok) {
                    const data = await res.json();
                    setMessages(data);
                    if (data.length > 0) {
                        setSelectedMessage(data[0]);
                    }
                }
            } catch (error) {
                console.error("Failed to load messages:", error);
            }
        };

        fetchMessages();
    }, []);

    return (
        <div className="h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-gray-100 flex overflow-hidden">
            {/* Sidebar List */}
            <div className="w-1/3 border-r border-gray-100 flex flex-col">
                <div className="p-4 border-b border-gray-100">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                        <input type="text" placeholder="Search messages..." className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-transparent focus:bg-white focus:border-emerald-500 rounded-lg text-sm outline-none transition-all" />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            onClick={() => setSelectedMessage(msg)}
                            className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${msg === selectedMessage ? "bg-emerald-50 border-l-4 border-l-emerald-500" : ""} ${msg.unread ? "bg-emerald-50/30" : ""}`}
                        >
                            <div className="flex justify-between items-baseline mb-1">
                                <h4 className={`text-sm ${msg.unread ? "font-bold text-gray-900" : "font-medium text-gray-700"}`}>{msg.sender}</h4>
                                <span className="text-xs text-gray-400">{msg.time}</span>
                            </div>
                            <div className={`text-sm mb-1 ${msg.unread ? "text-gray-900 font-semibold" : "text-gray-600"}`}>{msg.subject}</div>
                            <p className="text-xs text-gray-500 truncate">{msg.preview}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Message Content */}
            <div className="flex-1 flex flex-col">
                {selectedMessage ? (
                    <>
                        <div className="p-6 border-b border-gray-100 flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 mb-2">{selectedMessage.subject}</h2>
                                <div className="flex flex-col gap-1 text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-900">{selectedMessage.sender}</span> &lt;{selectedMessage.email}&gt;
                                    </div>
                                    {(selectedMessage.phone || selectedMessage.address) && (
                                        <div className="flex gap-4 text-xs">
                                            {selectedMessage.phone && <span>📞 {selectedMessage.phone}</span>}
                                            {selectedMessage.address && <span>📍 {selectedMessage.address}</span>}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                                    <Star size={20} />
                                </button>
                                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                                    <Archive size={20} />
                                </button>
                                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                                    <MoreVertical size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto whitespace-pre-wrap text-gray-700 leading-relaxed font-sans">
                            {selectedMessage.fullMessage || selectedMessage.preview}
                        </div>

                        <div className="p-6 border-t border-gray-100 bg-gray-50">
                            <button className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors flex items-center gap-2">
                                <Reply size={18} /> Reply
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-400">
                        Select a message to view
                    </div>
                )}
            </div>
        </div>
    );
}
