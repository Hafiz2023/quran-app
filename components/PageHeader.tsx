import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
    title: string;
    description?: string;
    parent?: { name: string; href: string };
    backgroundImage?: string;
}

export default function PageHeader({ title, description, parent, backgroundImage }: PageHeaderProps) {
    return (
        <div className="bg-slate-900 relative py-20 overflow-hidden">
            {backgroundImage && (
                <div
                    className="absolute inset-0 opacity-20 bg-cover bg-center"
                    style={{ backgroundImage: `url(${backgroundImage})` }}
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/90" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                <nav className="flex justify-center items-center text-sm text-gray-400 mb-4 gap-2">
                    <Link href="/" className="hover:text-emerald-400 transition-colors">Home</Link>
                    <ChevronRight size={14} />
                    {parent && (
                        <>
                            <Link href={parent.href} className="hover:text-emerald-400 transition-colors">{parent.name}</Link>
                            <ChevronRight size={14} />
                        </>
                    )}
                    <span className="text-white font-medium">{title}</span>
                </nav>

                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
                    {title}
                </h1>

                {description && (
                    <p className="max-w-2xl mx-auto text-lg text-gray-300 leading-relaxed">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}
