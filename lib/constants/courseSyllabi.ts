export interface CourseSyllabus {
    title: string;
    level: string;
    summary: string;
    modules: string[];
}

export const COURSE_SYLLABI: Record<string, CourseSyllabus> = {
    "noorani-qaida": {
        title: "Noorani Qaida",
        level: "Beginner",
        summary: "A step-by-step foundation for recognizing Arabic letters and reading Quranic text.",
        modules: [
            "1. Arabic letters: recognition, names, and pronunciation",
            "2. Letter articulation points and basic letter qualities",
            "3. Joined letters and initial, medial, and final forms",
            "4. Short vowels: Fatha, Kasrah, and Dammah",
            "5. Tanween, Sukoon, and connecting letters",
            "6. Madd (prolongation) and reading practice",
            "7. Tashdeed, Ghunnah, and combined reading exercises",
        ],
    },
    "quran-reading": {
        title: "Quran Reading",
        level: "All Levels",
        summary: "Build accurate, confident Quran recitation through guided reading and correction.",
        modules: [
            "1. Readiness review: letter sounds, vowels, and joined words",
            "2. Short Surahs and fluent reading practice",
            "3. Applied rules of Noon Sakinah, Tanween, and Meem Sakinah",
            "4. Madd, heavy and light letters, and common pronunciation corrections",
            "5. Waqf (stopping), Ibtida (starting), and reading flow",
            "6. Selected Surahs, daily Duas, and complete Quran reading plan",
        ],
    },
    tajweed: {
        title: "Tajweed",
        level: "Intermediate",
        summary: "Learn the rules and articulation needed for clear and careful Quran recitation.",
        modules: [
            "1. Foundation: Makharij, Sifaat, and heavy and light letters",
            "2. Noon Sakinah and Tanween: Izhar, Idgham, Iqlab, and Ikhfa",
            "3. Meem Sakinah, Ghunnah, and Qalqalah",
            "4. Madd types and practical recitation exercises",
            "5. Waqf, Ibtida, and advanced recitation review",
            "6. Individual practice plan and optional Ijazah preparation",
        ],
    },
    "hifz-ul-quran": {
        title: "Hifz-ul-Quran",
        level: "Advanced",
        summary: "A structured memorization and revision program paced to each student's ability.",
        modules: [
            "1. Baseline assessment, goals, and personal memorization plan",
            "2. Sabaq: preparing and reciting new memorized verses",
            "3. Sabqi: reviewing recently learned portions",
            "4. Manzil: scheduled revision of older memorization",
            "5. Accuracy, fluency, and independent revision techniques",
            "6. Periodic progress checks and completion review",
        ],
    },
    tafseer: {
        title: "Tafseer",
        level: "Intermediate",
        summary: "Study Quranic themes, context, and guidance with a qualified teacher.",
        modules: [
            "1. Introduction to Tafseer and principles of interpretation",
            "2. Revelation context and Makki and Madani Surahs",
            "3. Themes and guidance in Surah Al-Fatihah",
            "4. Selected Surahs from Juz Amma and other chosen passages",
            "5. Comparing established commentaries and key lessons",
            "6. Reflection and applying Quranic guidance in daily life",
        ],
    },
    "quran-translation": {
        title: "Quran Translation",
        level: "All Levels",
        summary: "Develop Quranic vocabulary and understand word-by-word and idiomatic meaning.",
        modules: [
            "1. Essential Arabic vocabulary and common Quranic roots",
            "2. High-frequency verbs, nouns, particles, and sentence patterns",
            "3. Word-by-word translation of selected passages",
            "4. Reading idiomatic English or Urdu translations accurately",
            "5. Meanings of selected Surahs used in daily Salah",
            "6. Review, comprehension, and reflection exercises",
        ],
    },
    "islamic-studies": {
        title: "Islamic Studies",
        level: "All Levels",
        summary: "Explore core Islamic beliefs, worship, Prophetic biography, and character.",
        modules: [
            "1. Aqeedah: Tawheed and the articles of faith",
            "2. Fiqh: foundations of Salah, Zakah, fasting, and Hajj",
            "3. Seerah: key events and lessons from the Prophetic biography",
            "4. Hadith: selected authentic teachings and their application",
            "5. Duas, manners, and everyday Muslim practices",
            "6. Age-appropriate discussion, review, and practical activities",
        ],
    },
};
