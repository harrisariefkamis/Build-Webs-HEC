export type RadarSkillKey = 'speaking' | 'reading' | 'writing' | 'listening';

export type LearningSkillKey =
  | RadarSkillKey
  | 'vocabulary'
  | 'pronunciation'
  | 'grammar'
  | 'practice'
  | 'quiz';

export type LearningModuleItem = {
  slug: string;
  title: string;
  subtitle: string;
  skillKey: LearningSkillKey;
  category: 'Kelas Persiapan' | 'Kelas Fundamental' | 'Kelas Penerapan & Ujian';
  tier: 'GRATIS' | 'MEMBER';
  chapters: number;
  subChapters: number;
  pointsReward: number;
  estimatedMinutes: number;
  href: string;
  image: string;
};

export const radarSkillMeta: Record<
  RadarSkillKey,
  { label: string; description: string; color: string; href: string }
> = {
  speaking: {
    label: 'Speaking',
    description: 'Kelancaran bicara, roleplay, & pelafalan',
    color: '#087c75',
    href: '/dashboard/my-class/speaking',
  },
  reading: {
    label: 'Reading',
    description: 'Pemahaman teks, ide pokok, & kosakata',
    color: '#20b6a8',
    href: '/dashboard/my-class/reading',
  },
  writing: {
    label: 'Writing',
    description: 'Struktur kalimat, email, & esai akademik',
    color: '#123b43',
    href: '/dashboard/my-class/writing',
  },
  listening: {
    label: 'Listening',
    description: 'Pemahaman audio dialog & detail percakapan',
    color: '#d09b00',
    href: '/dashboard/my-class/listening',
  },
};

export const learningModules: LearningModuleItem[] = [
  {
    slug: 'speaking-daily-intro',
    title: 'Daily Introduction & Small Talk',
    subtitle: 'Latihan perkenalan diri, menyapa, dan membuka percakapan santai.',
    skillKey: 'speaking',
    category: 'Kelas Persiapan',
    tier: 'GRATIS',
    chapters: 3,
    subChapters: 8,
    pointsReward: 25,
    estimatedMinutes: 15,
    href: '/dashboard/my-class/speaking',
    image: '/icon/karakter-3D-speaking.png',
  },
  {
    slug: 'reading-campus-story',
    title: 'Reading Comprehension: Campus & Career',
    subtitle: 'Memahami gagasan utama dan detail informasi dari artikel singkat.',
    skillKey: 'reading',
    category: 'Kelas Persiapan',
    tier: 'GRATIS',
    chapters: 2,
    subChapters: 6,
    pointsReward: 25,
    estimatedMinutes: 12,
    href: '/dashboard/my-class/reading',
    image: '/icon/karakter-3D-reading.png',
  },
  {
    slug: 'listening-airport-dialogue',
    title: 'Listening Lab: Everyday Dialogues',
    subtitle: 'Simak dialog berbahasa Inggris dengan kontrol kecepatan & kuis audio.',
    skillKey: 'listening',
    category: 'Kelas Persiapan',
    tier: 'GRATIS',
    chapters: 3,
    subChapters: 7,
    pointsReward: 25,
    estimatedMinutes: 15,
    href: '/dashboard/my-class/listening',
    image: '/icon/karakter-3D-listening.png',
  },
  {
    slug: 'writing-professional-email',
    title: 'Writing Lab: Structured Sentences & Email',
    subtitle: 'Menyusun paragraf rapi dan email profesional berbahasa Inggris.',
    skillKey: 'writing',
    category: 'Kelas Fundamental',
    tier: 'MEMBER',
    chapters: 4,
    subChapters: 10,
    pointsReward: 30,
    estimatedMinutes: 20,
    href: '/dashboard/my-class/writing',
    image: '/icon/karakter-3D-writing.png',
  },
  {
    slug: 'speaking-job-interview',
    title: 'Speaking Lab: Interview & Presentation',
    subtitle: 'Simulasi tanya jawab kerja dan presentasi percaya diri.',
    skillKey: 'speaking',
    category: 'Kelas Fundamental',
    tier: 'MEMBER',
    chapters: 4,
    subChapters: 12,
    pointsReward: 35,
    estimatedMinutes: 20,
    href: '/dashboard/my-class/speaking',
    image: '/icon/karakter-3D-speaking.png',
  },
  {
    slug: 'reading-ielts-academic',
    title: 'Reading Lab: Skimming & Scanning IELTS',
    subtitle: 'Teknik menemukan informasi cepat pada teks akademik panjang.',
    skillKey: 'reading',
    category: 'Kelas Penerapan & Ujian',
    tier: 'MEMBER',
    chapters: 5,
    subChapters: 14,
    pointsReward: 35,
    estimatedMinutes: 25,
    href: '/dashboard/my-class/reading',
    image: '/icon/karakter-3D-reading.png',
  },
  {
    slug: 'listening-business-meeting',
    title: 'Listening Lab: Meeting & Keynote Notes',
    subtitle: 'Menangkap angka, jadwal, dan keputusan penting dalam rekaman.',
    skillKey: 'listening',
    category: 'Kelas Fundamental',
    tier: 'MEMBER',
    chapters: 3,
    subChapters: 9,
    pointsReward: 30,
    estimatedMinutes: 18,
    href: '/dashboard/my-class/listening',
    image: '/icon/karakter-3D-listening.png',
  },
  {
    slug: 'writing-opinion-essay',
    title: 'Writing Lab: Opinion & IELTS Task 2',
    subtitle: 'Membangun argumen koheren dengan kata hubung akademik.',
    skillKey: 'writing',
    category: 'Kelas Penerapan & Ujian',
    tier: 'MEMBER',
    chapters: 4,
    subChapters: 11,
    pointsReward: 35,
    estimatedMinutes: 25,
    href: '/dashboard/my-class/writing',
    image: '/icon/karakter-3D-writing.png',
  },
  {
    slug: 'integrated-practice-sprint',
    title: 'Integrated Practice Arena',
    subtitle: 'Gabungan latihan cepat speaking, listening, reading, & writing.',
    skillKey: 'practice',
    category: 'Kelas Penerapan & Ujian',
    tier: 'GRATIS',
    chapters: 4,
    subChapters: 8,
    pointsReward: 40,
    estimatedMinutes: 20,
    href: '/dashboard/my-class/practice',
    image: '/icon-logo-H.png',
  },
  {
    slug: 'english-mastery-quiz',
    title: 'HEC Weekly Mastery Quiz',
    subtitle: 'Evaluasi grammar, vocabulary, dan comprehension berhadiah poin.',
    skillKey: 'quiz',
    category: 'Kelas Penerapan & Ujian',
    tier: 'GRATIS',
    chapters: 1,
    subChapters: 6,
    pointsReward: 45,
    estimatedMinutes: 10,
    href: '/dashboard/my-class/quiz',
    image: '/icon/icon english-puuzle.png',
  },
];

export type VocabularyEntry = {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  category: 'Daily' | 'Business' | 'Academic';
  meaningId: string;
  exampleEn: string;
  exampleId: string;
};

export const vocabularyEntries: VocabularyEntry[] = [
  {
    id: 'v1',
    word: 'Confident',
    phonetic: '/ˈkɒn.fɪ.dənt/',
    partOfSpeech: 'Adjective',
    category: 'Daily',
    meaningId: 'Percaya diri, yakin akan kemampuan sendiri.',
    exampleEn: 'She feels confident speaking English in front of the class.',
    exampleId: 'Dia merasa percaya diri berbicara bahasa Inggris di depan kelas.',
  },
  {
    id: 'v2',
    word: 'Collaborate',
    phonetic: '/kəˈlæb.ə.reɪt/',
    partOfSpeech: 'Verb',
    category: 'Business',
    meaningId: 'Bekerja sama dengan orang atau tim lain.',
    exampleEn: 'Our team will collaborate with partners in Jakarta next month.',
    exampleId: 'Tim kami akan berkolaborasi dengan mitra di Jakarta bulan depan.',
  },
  {
    id: 'v3',
    word: 'Articulate',
    phonetic: '/ɑːˈtɪk.jə.lət/',
    partOfSpeech: 'Adjective / Verb',
    category: 'Academic',
    meaningId: 'Mampu menyampaikan gagasan secara jelas dan terstruktur.',
    exampleEn: 'Practice helps you articulate complex ideas smoothly.',
    exampleId: 'Latihan membantumu menyampaikan ide kompleks dengan lancar.',
  },
  {
    id: 'v4',
    word: 'Consistent',
    phonetic: '/kənˈsɪs.tənt/',
    partOfSpeech: 'Adjective',
    category: 'Daily',
    meaningId: 'Konsisten, ajek dilakukan secara berkelanjutan.',
    exampleEn: 'Consistent daily practice builds lasting fluency.',
    exampleId: 'Latihan harian yang konsisten membangun kefasihan jangka panjang.',
  },
  {
    id: 'v5',
    word: 'Schedule',
    phonetic: '/ˈʃedʒ.uːl/ · /ˈskedʒ.uːl/',
    partOfSpeech: 'Noun / Verb',
    category: 'Business',
    meaningId: 'Jadwal atau menjadwalkan suatu kegiatan.',
    exampleEn: 'Let us schedule our speaking session for Tuesday morning.',
    exampleId: 'Mari kita jadwalkan sesi speaking pada Selasa pagi.',
  },
  {
    id: 'v6',
    word: 'Coherent',
    phonetic: '/kəʊˈhɪə.rənt/',
    partOfSpeech: 'Adjective',
    category: 'Academic',
    meaningId: 'Runtut, logis, dan saling berkaitan dengan jelas.',
    exampleEn: 'Use transition words to make your essay more coherent.',
    exampleId: 'Gunakan kata transisi agar esaimu lebih runtut.',
  },
];

export type PronunciationDrill = {
  id: string;
  focus: string;
  ipa: string;
  tip: string;
  pairs: { wordA: string; wordB: string; note: string }[];
};

export const pronunciationDrills: PronunciationDrill[] = [
  {
    id: 'p1',
    focus: 'Bunyi /θ/ dan /ð/ (TH)',
    ipa: '/θ/ vs /t/ · /ð/ vs /d/',
    tip: 'Letakkan ujung lidah perlahan di antara gigi atas dan bawah sambil menghembuskan udara tanpa menutup penuh.',
    pairs: [
      { wordA: 'Think (/θɪŋk/)', wordB: 'Sink (/sɪŋk/)', note: 'Suara tanpa getar pita suara' },
      { wordA: 'Thank (/θæŋk/)', wordB: 'Tank (/tæŋk/)', note: 'Hembusan lembut pada TH' },
      { wordA: 'This (/ðɪs/)', wordB: 'Dis (/dɪs/)', note: 'Bergetar di tenggorokan' },
    ],
  },
  {
    id: 'p2',
    focus: 'Vokal Panjang /iː/ vs Pendek /ɪ/',
    ipa: '/iː/ vs /ɪ/',
    tip: 'Tarik sudut bibir sedikit lebih lebar untuk /iː/ (sheep) dan rilekskan untuk /ɪ/ (ship).',
    pairs: [
      { wordA: 'Sheep (/ʃiːp/)', wordB: 'Ship (/ʃɪp/)', note: 'Domba vs Kapal' },
      { wordA: 'Leave (/liːv/)', wordB: 'Live (/lɪv/)', note: 'Meninggalkan vs Tinggal' },
      { wordA: 'Seat (/siːt/)', wordB: 'Sit (/sɪt/)', note: 'Kursi vs Duduk' },
    ],
  },
  {
    id: 'p3',
    focus: 'Akhiran -ed pada Verb Lampau',
    ipa: '/t/ · /d/ · /ɪd/',
    tip: 'Ucapkan /ɪd/ hanya setelah huruf t atau d (wanted, needed). Selain itu gunakan /t/ atau /d/ singkat.',
    pairs: [
      { wordA: 'Worked (/wɜːrkt/)', wordB: 'Played (/pleɪd/)', note: 'Satu suku kata saja' },
      { wordA: 'Wanted (/ˈwɒn.tɪd/)', wordB: 'Decided (/dɪˈsaɪ.dɪd/)', note: 'Tambahan suku kata -id' },
    ],
  },
];

export type GrammarTopic = {
  id: string;
  title: string;
  level: 'Dasar' | 'Menengah' | 'Lanjutan';
  formula: string;
  usage: string;
  examples: string[];
};

export const grammarTopics: GrammarTopic[] = [
  {
    id: 'g1',
    title: 'Simple Present Tense',
    level: 'Dasar',
    formula: 'Subject + V1 (s/es) + Object',
    usage: 'Menyatakan kebiasaan rutin, fakta umum, dan jadwal tetap.',
    examples: [
      'I practice English for twenty minutes every morning.',
      'She speaks clearly during class discussions.',
    ],
  },
  {
    id: 'g2',
    title: 'Present Continuous Tense',
    level: 'Dasar',
    formula: 'Subject + am/is/are + V-ing',
    usage: 'Menyatakan aktivitas yang sedang berlangsung saat ini atau rencana dekat.',
    examples: [
      'We are preparing for the IELTS speaking mock test.',
      'He is improving his pronunciation this week.',
    ],
  },
  {
    id: 'g3',
    title: 'Present Perfect Tense',
    level: 'Menengah',
    formula: 'Subject + have/has + V3',
    usage: 'Menghubungkan pengalaman atau hasil masa lalu dengan kondisi sekarang.',
    examples: [
      'I have completed three reading modules in Journey Lab.',
      'They have joined Haliyora English Course since January.',
    ],
  },
  {
    id: 'g4',
    title: 'Conditional Type 2 (Unreal Present)',
    level: 'Lanjutan',
    formula: 'If + Subject + V2/were, Subject + would + V1',
    usage: 'Membayangkan situasi hipotesis atau memberi saran sopan.',
    examples: [
      'If I had more time, I would join the 3-month Pare camp.',
      'If I were you, I would practice shadowing every day.',
    ],
  },
];

export type ChallengeItem = {
  slug: string;
  title: string;
  description: string;
  skillKey: LearningSkillKey;
  rewardPoints: number;
  duration: string;
};

export const dailyChallenges: ChallengeItem[] = [
  {
    slug: 'challenge-5min-speaking',
    title: '5-Minute Speaking Confidence Sprint',
    description: 'Latih 3 kalimat perkenalan diri dengan suara lantang dan catat progresmu.',
    skillKey: 'speaking',
    rewardPoints: 30,
    duration: '5 menit',
  },
  {
    slug: 'challenge-vocab-booster',
    title: 'Daily Vocabulary Booster',
    description: 'Pelajari dan ucapkan ulang 6 kosakata esensial di Dictionary.',
    skillKey: 'vocabulary',
    rewardPoints: 25,
    duration: '7 menit',
  },
  {
    slug: 'challenge-listening-focus',
    title: 'Active Listening Focus',
    description: 'Selesaikan satu sesi dialog Listening tanpa membuka transkrip di percobaan pertama.',
    skillKey: 'listening',
    rewardPoints: 35,
    duration: '10 menit',
  },
];

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: 'Pilih kalimat yang paling tepat untuk memperkenalkan pengalaman belajar yang masih berlanjut:',
    options: [
      'I am study English since two months.',
      'I have been studying English for two months.',
      'I studied English since two months ago.',
      'I studying English for two months.',
    ],
    correctIndex: 1,
    explanation: 'Present Perfect Continuous (have/has been + V-ing) digunakan dengan "for" untuk durasi yang dimulai di masa lalu dan masih berlangsung.',
  },
  {
    id: 'q2',
    prompt: 'Manakah sinonim yang paling tepat untuk kata "coherent" dalam penulisan esai?',
    options: ['Confusing', 'Logical and well-structured', 'Extremely short', 'Informal'],
    correctIndex: 1,
    explanation: '"Coherent" berarti gagasan tersusun logis, runtut, dan mudah diikuti pembaca.',
  },
  {
    id: 'q3',
    prompt: 'Dalam email profesional, ungkapan penutup yang paling sopan sebelum tanda tangan adalah:',
    options: [
      'See ya later!',
      'Reply ASAP.',
      'Best regards,',
      'Bye now.',
    ],
    correctIndex: 2,
    explanation: '"Best regards," atau "Sincerely," adalah standar sopan santun korespondensi profesional.',
  },
  {
    id: 'q4',
    prompt: 'Kata kerja lampau manakah yang berakhiran bunyi /ɪd/ saat diucapkan?',
    options: ['Worked', 'Played', 'Decided', 'Watched'],
    correctIndex: 2,
    explanation: 'Kata kerja berakhiran bunyi /t/ atau /d/ seperti "decide" mendapat suku kata tambahan /ɪd/ pada bentuk lampau "decided".',
  },
];
