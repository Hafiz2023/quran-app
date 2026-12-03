import Link from "next/link";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Courses from "@/components/Courses";
import TutorList from "@/components/TutorList";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />
      <Hero />
      <Features />
      <Courses />
      <TutorList />
      <Pricing />

      {/* Call to Action Section */}
      <section className="bg-emerald-600 py-16 sm:py-20 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-black/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
            Start Your Quran Journey Today
          </h2>
          <p className="text-emerald-50 text-base sm:text-lg md:text-xl mb-8 sm:mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
            Join thousands of students learning from the comfort of their homes.
            Sign up now and get a free trial session.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/book-trial"
              className="bg-white text-emerald-600 font-bold py-4 px-10 rounded-full hover:bg-emerald-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 duration-300 text-center"
            >
              Get Started for Free
            </Link>
            <Link
              href="/become-tutor"
              className="bg-emerald-700/50 backdrop-blur-sm text-white font-bold py-4 px-10 rounded-full hover:bg-emerald-700 transition-all border border-emerald-400 hover:border-emerald-300 text-center"
            >
              Become a Tutor
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
