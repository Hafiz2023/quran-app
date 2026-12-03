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
        <div className="bg-emerald-950 relative py-16 sm:py-20 overflow-hidden">
            {backgroundImage && (
                <div
                    className="absolute inset-0 opacity-20 bg-cover bg-center"
                    style={{ backgroundImage: `url(${backgroundImage})` }}
                />
            )}
            <div className="absolute inset-0 islamic-hero-grid opacity-50 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 to-emerald-950/95" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                <nav aria-label="Breadcrumb" className="flex flex-wrap justify-center items-center text-xs sm:text-sm text-emerald-200/80 mb-4 gap-2">
                    <Link href="/" className="hover:text-emerald-300 transition-colors">Home</Link>
                    <ChevronRight size={14} />
                    {parent && (
                        <>
                            <Link href={parent.href} className="hover:text-emerald-300 transition-colors">{parent.name}</Link>
                            <ChevronRight size={14} />
                        </>
                    )}
                    <span className="text-white font-medium">{title}</span>
                </nav>

                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 sm:mb-6 tracking-tight">
                    {title}
                </h1>

                {description && (
                    <p className="max-w-2xl mx-auto text-base sm:text-lg text-emerald-100/85 leading-relaxed">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}
