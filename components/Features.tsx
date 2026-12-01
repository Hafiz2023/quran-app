import { Monitor, Users, Clock, ShieldCheck } from "lucide-react";

export default function Features() {
    const features = [
        {
            icon: <Monitor className="w-8 h-8 text-emerald-600" />,
            title: "Interactive Classroom",
            description: "Built-in video, audio, and whiteboard tools designed specifically for Quran learning.",
        },
        {
            icon: <Users className="w-8 h-8 text-emerald-600" />,
            title: "Hand-picked Tutors",
            description: "Rigorous vetting process ensuring only the best qualified tutors teach your family.",
        },
        {
            icon: <Clock className="w-8 h-8 text-emerald-600" />,
            title: "Flexible Schedule",
            description: "Learn at your own pace. Choose timings that work best for you and your family.",
        },
        {
            icon: <ShieldCheck className="w-8 h-8 text-emerald-600" />,
            title: "Parental Watch",
            description: "Monitor your child's progress with recorded sessions and detailed performance reports.",
        },
    ];

    return (
        <section className="py-24 bg-white" id="features">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl mb-4">
                        Why Choose Qutor?
                    </h2>
                    <p className="text-base sm:text-xl text-gray-600 max-w-2xl mx-auto">
                        We&apos;ve built the most advanced platform to make learning Quran easy, accessible, and effective.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="p-8 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 hover:shadow-lg transition-all duration-300 group"
                        >
                            <div className="w-14 h-14 bg-white rounded-xl shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-emerald-700 transition-colors">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
