"use client";

import { Archive, MoreVertical, Reply, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";

interface MessageItem {
    id: number;
    sender: string;
    email: string;
    phone?: string;
    address?: string;
    subject: string;
    preview: string;
    fullMessage: string;
    time: string;
    unread: boolean;
    createdAt?: string;
}

export default function MessagesPage() {
    const [messages, setMessages] = useState<MessageItem[]>([]);
    const [selectedMessage, setSelectedMessage] = useState<MessageItem | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await fetchWithTimeout("/api/messages");
                if (res.ok) {
                    const data: MessageItem[] = await res.json();
                    setMessages(data);
                    if (data.length > 0) {
                        setSelectedMessage(data[0]);
                    }
                } else {
                    setErrorMessage("Unable to load messages.");
                }
            } catch {
                setErrorMessage("Request timed out while loading messages.");
            }
        };

        void fetchMessages();
    }, []);

    const filteredMessages = useMemo(() => {
        if (!searchQuery.trim()) return messages;
        const q = searchQuery.toLowerCase().trim();
        return messages.filter(
            (m) =>
                m.sender.toLowerCase().includes(q) ||
                m.email.toLowerCase().includes(q) ||
                m.subject.toLowerCase().includes(q)
        );
    }, [messages, searchQuery]);

    return (
        <div className="space-y-4">
            {errorMessage && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {errorMessage}
                </div>
            )}
            <div className="min-h-[600px] md:h-[calc(100vh-9rem)] bg-white rounded-2xl shadow-xs border border-slate-200/80 flex flex-col md:flex-row overflow-hidden">
                <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-slate-100 flex flex-col max-h-80 md:max-h-none">
                    <div className="p-4 border-b border-slate-100">
                        <TableSearchBar
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="Search messages by sender, email, or subject..."
                        />
                    </div>
                    <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                        {filteredMessages.map((msg) => (
                            <div
                                key={msg.id}
                                onClick={() => setSelectedMessage(msg)}
                                className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${
                                    msg.id === selectedMessage?.id
                                        ? "bg-emerald-50/70 border-l-4 border-l-emerald-600"
                                        : ""
                                }`}
                            >
                                <div className="flex justify-between items-baseline mb-1 gap-2">
                                    <h4 className="text-sm font-bold text-slate-900 truncate">{msg.sender}</h4>
                                    <span className="text-xs text-slate-400 whitespace-nowrap">
                                        {formatAbbreviatedDate(msg.createdAt || msg.time)}
                                    </span>
                                </div>
                                <div className={`text-sm mb-1 truncate ${msg.unread ? "text-slate-900 font-semibold" : "text-slate-600"}`}>
                                    {msg.subject}
                                </div>
                                <p className="text-xs text-slate-500 truncate">{msg.preview}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex-1 flex flex-col">
                    {selectedMessage ? (
                        <>
                            <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900 mb-2">{selectedMessage.subject}</h2>
                                    <div className="flex flex-col gap-1 text-sm text-slate-500">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-slate-900">{selectedMessage.sender}</span> &lt;{selectedMessage.email}&gt;
                                        </div>
                                        {(selectedMessage.phone || selectedMessage.address) && (
                                            <div className="flex gap-4 text-xs">
                                                {selectedMessage.phone && <span>{selectedMessage.phone}</span>}
                                                {selectedMessage.address && <span>{selectedMessage.address}</span>}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button type="button" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg" aria-label="Star">
                                        <Star size={18} />
                                    </button>
                                    <button type="button" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg" aria-label="Archive">
                                        <Archive size={18} />
                                    </button>
                                    <button type="button" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg" aria-label="More">
                                        <MoreVertical size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 p-8 overflow-y-auto whitespace-pre-wrap text-slate-700 leading-relaxed">
                                {selectedMessage.fullMessage || selectedMessage.preview}
                            </div>

                            <div className="p-6 border-t border-slate-100 bg-slate-50">
                                <a
                                    href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                                    className="inline-flex bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors items-center gap-2 text-sm"
                                >
                                    <Reply size={18} /> Reply via Email
                                </a>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-slate-400">
                            Select a message to view
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
