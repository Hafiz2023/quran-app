import Link from "next/link";
import { BookOpen, Facebook, Twitter, Instagram, Youtube, Mail, MapPin, Phone, ArrowRight, Send } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-slate-950 text-slate-300 pt-20 pb-10 border-t border-slate-900 overflow-hidden relative">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-900 rounded-full blur-[150px] opacity-20 -mr-20 -mt-20 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-800 rounded-full blur-[100px] opacity-20 -ml-20 -mb-20 pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
                {/* Newsletter Section */}
                <div className="bg-emerald-900/30 border border-emerald-500/20 rounded-3xl p-8 mb-16 flex flex-col md:flex-row items-center justify-between gap-8 backdrop-blur-sm">
                    <div>
                        <h3 className="text-2xl font-bold text-white mb-2">Subscribe to our newsletter</h3>
                        <p className="text-emerald-200/80">Get the latest Quran learning tips and exclusive offers.</p>
                    </div>
                    <form className="flex w-full md:w-auto gap-2">
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="bg-slate-900/50 text-white placeholder-slate-400 px-4 py-3 rounded-xl border border-emerald-500/30 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none w-full md:w-64"
                        />
                        <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 flex items-center gap-2">
                            Subscribe <Send size={18} />
                        </button>
                    </form>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Column */}
                    <div>
                        <div className="flex items-center gap-2 mb-6 text-white group">
                            <div className="bg-emerald-600 p-2 rounded-lg group-hover:rotate-12 transition-transform">
                                <BookOpen size={24} />
                            </div>
                            <span className="text-2xl font-bold tracking-tight">Qutor</span>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">
                            Connecting hearts to the Quran through world-class online education. Learn from certified tutors anytime, anywhere.
                        </p>
                        <div className="flex gap-4">
                            {[
                                { icon: <Facebook size={20} />, href: "#" },
                                { icon: <Twitter size={20} />, href: "#" },
                                { icon: <Instagram size={20} />, href: "#" },
                                { icon: <Youtube size={20} />, href: "#" }
                            ].map((social, i) => (
                                <a key={i} href={social.href} className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-emerald-600 text-slate-400 hover:text-white transition-all hover:-translate-y-1">
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white font-bold mb-6 text-lg">Explore Courses</h4>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: "Noorani Qaida", href: "/courses/noorani-qaida" },
                                { name: "Quran Reading", href: "/courses/quran-reading" },
                                { name: "Hifz Program", href: "/courses/hifz" },
                                { name: "Arabic Language", href: "/courses/arabic" },
                                { name: "Tajweed Rules", href: "/courses/tajweed" }
                            ].map((link, i) => (
                                <li key={i}>
                                    <Link href={link.href} className="flex items-center gap-2 hover:text-emerald-400 transition-colors group">
                                        <ArrowRight size={14} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-emerald-500" />
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="text-white font-bold mb-6 text-lg">Support & Company</h4>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: "About Us", href: "/about" },
                                { name: "Pricing Plans", href: "/plans" },
                                { name: "Become a Tutor", href: "/become-tutor" },
                                { name: "Community Forums", href: "/forums" },
                                { name: "Help Center", href: "/support" }
                            ].map((link, i) => (
                                <li key={i}>
                                    <Link href={link.href} className="hover:text-emerald-400 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-white font-bold mb-6 text-lg">Get in Touch</h4>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-start gap-3">
                                <div className="mt-1 bg-slate-800 p-1.5 rounded text-emerald-500">
                                    <MapPin size={16} />
                                </div>
                                <span className="leading-relaxed">123 Quran St, Knowledge City, Islamic Republic</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="bg-slate-800 p-1.5 rounded text-emerald-500">
                                    <Phone size={16} />
                                </div>
                                <span>+1 (555) 123-4567</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="bg-slate-800 p-1.5 rounded text-emerald-500">
                                    <Mail size={16} />
                                </div>
                                <span>support@qtran.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500 gap-4">
                    <p>&copy; {new Date().getFullYear()} Qutor. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link href="/legal/privacy" className="hover:text-emerald-400 transition-colors">Privacy Policy</Link>
                        <Link href="/legal/terms" className="hover:text-emerald-400 transition-colors">Terms of Service</Link>
                        <Link href="/sitemap" className="hover:text-emerald-400 transition-colors">Sitemap</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
