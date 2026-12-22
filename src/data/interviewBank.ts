import { CountryCode, QuestionRow, UILanguageCode } from '../types';

export interface CountryInterviewConfig {
  totalQuestions: number;
  passScore: number;
  civicsCount: number;
  backgroundCount: number;
  roleTitle: string;
  formatLabel: string;
}

export const INTERVIEW_CONFIGS: Record<CountryCode, CountryInterviewConfig> = {
  USA: {
    totalQuestions: 20,
    passScore: 12,
    civicsCount: 14,
    backgroundCount: 6,
    roleTitle: 'USCIS Officer',
    formatLabel: '20 Civics + N-400 Background (12/20 to pass)',
  },
  UK: {
    totalQuestions: 15,
    passScore: 11,
    civicsCount: 11,
    backgroundCount: 4,
    roleTitle: 'Home Office Officer',
    formatLabel: '15 Life in the UK & Settlement (11/15 to pass)',
  },
  Canada: {
    totalQuestions: 15,
    passScore: 11,
    civicsCount: 11,
    backgroundCount: 4,
    roleTitle: 'IRCC Citizenship Judge',
    formatLabel: '15 Discover Canada & Oath Readiness (11/15 to pass)',
  },
};

export interface InterviewPromptItem {
  id: string;
  country: CountryCode;
  kind: 'civics' | 'background';
  category: string;
  questionText: string;
  expectedAnswer: string;
  keywords: string[];
  memoryTip: string;
  hintByLang?: Partial<Record<UILanguageCode, string>>;
  sourceQuestion?: QuestionRow;
}

export const BACKGROUND_INTERVIEW_BANK: Record<CountryCode, InterviewPromptItem[]> = {
  USA: [
    {
      id: 'N400-1',
      country: 'USA',
      kind: 'background',
      category: 'N-400 Background',
      questionText: 'Do you support the Constitution and form of government of the United States?',
      expectedAnswer: 'Yes, I do.',
      keywords: ['yes', 'support', 'constitution', 'i do'],
      memoryTip: 'This is a mandatory Oath of Allegiance eligibility question. Answer clearly "Yes, I do."',
      hintByLang: {
        en: 'Officer is asking if you support the U.S. Constitution (Oath question).',
        gu: 'અધિકારી પૂછી રહ્યા છે કે શું તમે અમેરિકાના બંધારણને સમર્થન આપો છો?',
        hi: 'अधिकारी पूछ रहे हैं कि क्या आप अमेरिकी संविधान का समर्थन करते हैं?',
        pa: 'ਅਧਿਕਾਰੀ ਪੁੱਛ ਰਹੇ ਹਨ ਕਿ ਕੀ ਤੁਸੀਂ ਅਮਰੀਕੀ ਸੰਵਿਧਾਨ ਦਾ ਸਮਰਥਨ ਕਰਦੇ ਹੋ?',
        es: 'El oficial pregunta si apoya la Constitución de los Estados Unidos.',
        ar: 'يسألك الضابط إذا كنت تدعم دستور الولايات المتحدة.',
        fr: "L'agent vous demande si vous soutenez la Constitution américaine.",
        zh: '官员在问您是否支持美国宪法。',
        ko: '심사관이 미국 헌법을 지지하는지 묻고 있습니다.',
        tl: 'Tinatanong ng opisyal kung sinusuportahan mo ang Konstitusyon ng U.S.',
        vi: 'Viên chức hỏi bạn có ủng hộ Hiến pháp Hoa Kỳ không.',
        pt: 'O oficial pergunta se você apoia a Constituição dos EUA.',
        ur: 'افسر پوچھ رہے ہیں کہ کیا آپ امریکی آئین کی حمایت کرتے ہیں؟',
        bn: 'অফিসার জানতে চাইছেন আপনি যুক্তরাষ্ট্রের সংবিধান সমর্থন করেন কিনা।',
        ru: 'Офицер спрашивает, поддерживаете ли вы Конституцию США.',
        de: 'Der Beamte fragt, ob Sie die US-Verfassung unterstützen.',
        it: "L'ufficiale chiede se sostieni la Costituzione degli Stati Uniti.",
        pl: 'Urzędnik pyta, czy popierasz Konstytucję USA.',
        so: 'Sarkaalku wuxuu ku weydiinayaa inaad taageerto Dastuurka Mareykanka.',
        fa: 'آفسر می‌پرسد آیا از قانون اساسی ایالات متحده حمایت می‌کنید؟',
        ja: '審査官はアメリカ合衆国憲法を支持するかを尋ねています。',
        ta: 'அமெரிக்க அரசியலமைப்பை நீங்கள் ஆதரிக்கிறீர்களா என அதிகாரி கேட்கிறார்.',
      },
    },
    {
      id: 'N400-2',
      country: 'USA',
      kind: 'background',
      category: 'N-400 Background',
      questionText: 'Are you willing to take the full Oath of Allegiance to the United States?',
      expectedAnswer: 'Yes, I am willing.',
      keywords: ['yes', 'willing', 'oath', 'allegiance'],
      memoryTip: 'Be ready to affirm clearly that you are willing to take the full Oath of Allegiance.',
      hintByLang: {
        en: 'Officer asks if you are ready to take the citizenship Oath of Allegiance.',
        gu: 'શું તમે અમેરિકાની વફાદારીની સંપૂર્ણ શપથ લેવા તૈયાર છો?',
        hi: 'क्या आप निष्ठा की पूरी शपथ लेने के लिए तैयार हैं?',
        es: '¿Está dispuesto a prestar el juramento completo de lealtad?',
        ar: 'هل أنت مستعد لأداء قسم الولاء الكامل للولايات المتحدة؟',
        pa: 'ਕੀ ਤੁਸੀਂ ਵਫ਼ਾਦਾਰੀ ਦੀ ਪੂਰੀ ਸਹੁੰ ਚੁੱਕਣ ਲਈ ਤਿਆਰ ਹੋ?',
      },
    },
    {
      id: 'N400-3',
      country: 'USA',
      kind: 'background',
      category: 'N-400 Background',
      questionText: 'Have you ever claimed to be a U.S. citizen in writing or any other way?',
      expectedAnswer: 'No, never.',
      keywords: ['no', 'never', 'have not'],
      memoryTip: 'Answer truthfully. On the N-400 exam, standard eligible applicants answer "No, never."',
      hintByLang: {
        en: 'Officer asks if you ever falsely claimed to be a U.S. citizen before naturalization.',
        gu: 'શું તમે ક્યારેય લેખિત કે અન્ય રીતે અમેરિકી નાગરિક હોવાનો દાવો કર્યો છે?',
        hi: 'क्या आपने कभी खुद को अमेरिकी नागरिक बताया है?',
        es: '¿Alguna vez afirmó ser ciudadano estadounidense antes de naturalizarse?',
        ar: 'هل سبق أن ادعيت أنك مواطن أمريكي كتابياً أو بأي طريقة أخرى؟',
        pa: 'ਕੀ ਤੁਸੀਂ ਕਦੇ ਅਮਰੀਕੀ ਨਾਗਰਿਕ ਹੋਣ ਦਾ ਦਾਅਵਾ ਕੀਤਾ ਹੈ?',
      },
    },
    {
      id: 'N400-4',
      country: 'USA',
      kind: 'background',
      category: 'N-400 Background',
      questionText: 'Have you ever registered to vote or voted in any federal, state, or local election in the United States?',
      expectedAnswer: 'No, I have not.',
      keywords: ['no', 'never', 'have not'],
      memoryTip: 'Only U.S. citizens can vote in federal elections. Practice saying "No, I have not." clearly.',
      hintByLang: {
        en: 'Officer asks if you ever voted or registered to vote in the U.S.',
        gu: 'શું તમે ક્યારેય અમેરિકાની ચૂંટણીમાં મતદાન કર્યું છે અથવા નોંધણી કરાવી છે?',
        hi: 'क्या आपने कभी अमेरिकी चुनाव में मतदान किया है या पंजीकरण कराया है?',
        es: '¿Se ha registrado o ha votado alguna vez en elecciones de EE. UU.?',
        ar: 'هل سبق أن سجلت للتصويت أو صوتّ في أي انتخابات أمريكية؟',
        pa: 'ਕੀ ਤੁਸੀਂ ਕਦੇ ਅਮਰੀਕੀ ਚੋਣਾਂ ਵਿੱਚ ਵੋਟ ਪਾਈ ਹੈ?',
      },
    },
    {
      id: 'N400-5',
      country: 'USA',
      kind: 'background',
      category: 'N-400 Background',
      questionText: 'Do you file your federal, state, and local taxes every year and owe any overdue taxes?',
      expectedAnswer: 'Yes, I file every year and do not owe overdue taxes.',
      keywords: ['yes', 'file', 'taxes', 'paid', 'no', 'owe'],
      memoryTip: 'State clearly whether you file taxes on time every year and whether you owe anything.',
      hintByLang: {
        en: 'Officer checks good moral character regarding paying and filing taxes.',
        gu: 'અધિકારી પૂછી રહ્યા છે કે શું તમે દર વર્ષે ટેક્સ ફાઇલ કરો છો અને કોઈ બાકી ટેક્સ છે?',
        hi: 'क्या आप हर साल टैक्स भरते हैं और क्या कोई बकाया टैक्स है?',
        es: '¿Declara sus impuestos cada año y tiene impuestos pendientes?',
        ar: 'هل تقدم إقراراتك الضريبية سنوياً وهل عليك ضرائب متأخرة؟',
        pa: 'ਕੀ ਤੁਸੀਂ ਹਰ ਸਾਲ ਟੈਕਸ ਭਰਦੇ ਹੋ?',
      },
    },
    {
      id: 'N400-6',
      country: 'USA',
      kind: 'background',
      category: 'N-400 Background',
      questionText: 'Why do you want to become a United States citizen?',
      expectedAnswer: 'I want to vote, enjoy full rights, and participate in democracy.',
      keywords: ['vote', 'rights', 'freedom', 'democracy', 'family', 'home', 'future', 'passport'],
      memoryTip: 'Keep your response concise and authentic, e.g. voting rights, civic participation, or family.',
      hintByLang: {
        en: 'Explain briefly why becoming a U.S. citizen matters to you.',
        gu: 'તમે અમેરિકાના નાગરિક કેમ બનવા માંગો છો? (જેમ કે મતદાન, અધિકારો, પરિવાર)',
        hi: 'आप अमेरिकी नागरिक क्यों बनना चाहते हैं? (जैसे मतदान, अधिकार, भविष्य)',
        es: 'Explique brevemente por qué desea ser ciudadano estadounidense.',
        ar: 'اشرح بإيجاز لماذا تريد أن تصبح مواطناً أمريكياً.',
        pa: 'ਤੁਸੀਂ ਅਮਰੀਕੀ ਨਾਗਰਿਕ ਕਿਉਂ ਬਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?',
      },
    },
    {
      id: 'N400-7',
      country: 'USA',
      kind: 'background',
      category: 'N-400 Background',
      questionText: 'If the law requires it, are you willing to perform work of national importance under civilian direction?',
      expectedAnswer: 'Yes, I am willing.',
      keywords: ['yes', 'willing', 'i am'],
      memoryTip: 'Part of the standard Oath of Allegiance — answer clearly "Yes, I am willing."',
      hintByLang: {
        en: 'Officer asks if you agree to perform civilian national service if required by law.',
        gu: 'કાયદા મુજબ જરૂર પડે તો શું તમે નાગરિક રાષ્ટ્રીય સેવા કરવા તૈયાર છો?',
        hi: 'क्या कानून की आवश्यकता होने पर आप राष्ट्रीय महत्व का कार्य करने को तैयार हैं?',
        es: '¿Está dispuesto a realizar trabajo de importancia nacional bajo dirección civil?',
        ar: 'هل أنت مستعد لأداء عمل ذي أهمية وطنية إذا تطلب القانون ذلك؟',
      },
    },
  ],
  UK: [
    {
      id: 'UK-SET-1',
      country: 'UK',
      kind: 'background',
      category: 'Settlement Readiness',
      questionText: 'What are the four fundamental principles of British life?',
      expectedAnswer: 'Democracy, the rule of law, individual liberty, and tolerance of those with different faiths and beliefs.',
      keywords: ['democracy', 'rule of law', 'liberty', 'tolerance', 'faiths', 'beliefs'],
      memoryTip: 'Memorize: Democracy, Rule of Law, Individual Liberty, Tolerance.',
      hintByLang: {
        en: 'Name the core values shared by people living in the UK.',
        gu: 'બ્રિટિશ જીવનના ચાર મૂળભૂત સિદ્ધાંતો જણાવો.',
        hi: 'ब्रिटिश जीवन के चार मूल सिद्धांत क्या हैं?',
        es: 'Mencione los cuatro principios fundamentales de la vida británica.',
        ar: 'اذكر المبادئ الأربعة الأساسية للحياة في المملكة المتحدة.',
      },
    },
    {
      id: 'UK-SET-2',
      country: 'UK',
      kind: 'background',
      category: 'Settlement Readiness',
      questionText: 'Are you prepared to make the Oath of Allegiance and the Pledge at a UK citizenship ceremony?',
      expectedAnswer: 'Yes, I am prepared to make the oath and pledge.',
      keywords: ['yes', 'prepared', 'oath', 'pledge', 'willing', 'i am'],
      memoryTip: 'At your ceremony, you pledge loyalty to the Monarch and respect for UK rights and laws.',
      hintByLang: {
        en: 'Confirm readiness to take the UK citizenship ceremony oath and pledge.',
        gu: 'શું તમે યુકે નાગરિકત્વ સમારોહમાં શપથ અને પ્રતિજ્ઞા લેવા તૈયાર છો?',
        hi: 'क्या आप यूके नागरिकता समारोह में शपथ और प्रतिज्ञा लेने के लिए तैयार हैं?',
        es: '¿Está preparado para prestar el juramento en la ceremonia británica?',
        ar: 'هل أنت مستعد لأداء القسم والتعهد في حفل الجنسية البريطانية؟',
      },
    },
    {
      id: 'UK-SET-3',
      country: 'UK',
      kind: 'background',
      category: 'Settlement Readiness',
      questionText: 'What responsibilities come with becoming a British citizen or permanent resident?',
      expectedAnswer: 'To respect and obey the law, respect the rights of others, treat others with fairness, and look after the environment and community.',
      keywords: ['obey', 'law', 'respect', 'rights', 'fairness', 'community', 'environment', 'vote', 'tax'],
      memoryTip: 'Mention obeying the law, respecting others, and contributing to your local community.',
      hintByLang: {
        en: 'Describe the everyday duties of UK citizens and residents.',
        gu: 'બ્રિટિશ નાગરિક બન્યા પછી કઈ જવાબદારીઓ આવે છે?',
        hi: 'ब्रिटिश नागरिक बनने पर कौन सी जिम्मेदारियाँ आती हैं?',
        es: '¿Qué responsabilidades implica ser ciudadano británico?',
        ar: 'ما المسؤوليات التي تترتب على الحصول على الجنسية البريطانية؟',
      },
    },
    {
      id: 'UK-SET-4',
      country: 'UK',
      kind: 'background',
      category: 'Settlement Readiness',
      questionText: 'Have you maintained continuous lawful residence in the United Kingdom and obeyed UK laws?',
      expectedAnswer: 'Yes, I have obeyed UK laws and maintained lawful residence.',
      keywords: ['yes', 'obeyed', 'lawful', 'residence', 'i have'],
      memoryTip: 'Confirm clearly that you meet the good character and lawful residence criteria.',
      hintByLang: {
        en: 'Officer confirms your good character and UK residence compliance.',
        gu: 'શું તમે યુકેના કાયદાનું પાલન કરીને કાયદેસર રીતે રહ્યા છો?',
        hi: 'क्या आपने यूके के कानूनों का पालन करते हुए वैध निवास बनाए रखा है?',
        es: '¿Ha mantenido residencia legal continua y respetado las leyes del Reino Unido?',
        ar: 'هل حافظت على إقامة قانونية مستمرة واحترمت قوانين المملكة المتحدة؟',
      },
    },
  ],
  Canada: [
    {
      id: 'CA-OATH-1',
      country: 'Canada',
      kind: 'background',
      category: 'Oath Readiness',
      questionText: 'Are you prepared to take the Oath of Citizenship and uphold the laws of Canada?',
      expectedAnswer: 'Yes, I am prepared to take the Oath of Citizenship.',
      keywords: ['yes', 'prepared', 'oath', 'willing', 'uphold', 'laws'],
      memoryTip: 'The Oath of Citizenship is required at the ceremony to become a Canadian citizen.',
      hintByLang: {
        en: 'Judge asks if you are ready to take the Canadian Oath of Citizenship.',
        gu: 'શું તમે કેનેડાના નાગરિકત્વની શપથ લેવા અને કાયદાનું પાલન કરવા તૈયાર છો?',
        hi: 'क्या आप कनाडा की नागरिकता शपथ लेने और कानूनों का पालन करने के लिए तैयार हैं?',
        es: '¿Está preparado para prestar el juramento de ciudadanía canadiense?',
        ar: 'هل أنت مستعد لأداء قسم الجنسية الكندية واحترام قوانين كندا؟',
      },
    },
    {
      id: 'CA-OATH-2',
      country: 'Canada',
      kind: 'background',
      category: 'Oath Readiness',
      questionText: 'What are three key responsibilities of Canadian citizens?',
      expectedAnswer: 'Obeying the law, voting in elections, serving on a jury, and helping others in the community.',
      keywords: ['obey', 'law', 'voting', 'vote', 'jury', 'helping', 'community', 'heritage', 'environment'],
      memoryTip: 'Think of: Law, Vote, Jury, Help others, Protect heritage.',
      hintByLang: {
        en: 'Share at least two or three duties listed in Discover Canada.',
        gu: 'કેનેડિયન નાગરિકોની ત્રણ મુખ્ય જવાબદારીઓ જણાવો.',
        hi: 'कनाडाई नागरिकों की तीन मुख्य जिम्मेदारियाँ क्या हैं?',
        es: '¿Cuáles son tres responsabilidades clave de los ciudadanos canadienses?',
        ar: 'ما ثلاث مسؤوليات رئيسية للمواطنين الكنديين؟',
      },
    },
    {
      id: 'CA-OATH-3',
      country: 'Canada',
      kind: 'background',
      category: 'Oath Readiness',
      questionText: 'Have you filed your Canadian income taxes for the required years as a permanent resident?',
      expectedAnswer: 'Yes, I have filed my taxes as required.',
      keywords: ['yes', 'filed', 'taxes', 'i have', 'paid'],
      memoryTip: 'IRCC requires tax filing compliance for qualifying years prior to citizenship.',
      hintByLang: {
        en: 'Judge checks tax filing compliance during your permanent residency.',
        gu: 'શું તમે જરૂરી વર્ષો માટે કેનેડિયન આવકવેરો (ટેક્સ) ફાઇલ કર્યો છે?',
        hi: 'क्या आपने आवश्यक वर्षों के लिए कनाडाई आयकर दाखिल किया है?',
        es: '¿Ha presentado sus declaraciones de impuestos en Canadá?',
        ar: 'هل قدمت إقراراتك الضريبية الكندية للسنوات المطلوبة؟',
      },
    },
    {
      id: 'CA-OATH-4',
      country: 'Canada',
      kind: 'background',
      category: 'Oath Readiness',
      questionText: 'Why is becoming a Canadian citizen important to you?',
      expectedAnswer: 'I want to vote, travel with a Canadian passport, and contribute fully to Canada.',
      keywords: ['vote', 'passport', 'contribute', 'community', 'home', 'future', 'rights', 'canada', 'democracy'],
      memoryTip: 'Speak naturally about belonging in Canada, voting, and contributing to your community.',
      hintByLang: {
        en: 'Briefly explain why Canadian citizenship matters to you.',
        gu: 'કેનેડિયન નાગરિક બનવું તમારા માટે કેમ મહત્વનું છે?',
        hi: 'कनाडाई नागरिक बनना आपके लिए क्यों महत्वपूर्ण है?',
        es: '¿Por qué es importante para usted convertirse en ciudadano canadiense?',
        ar: 'لماذا يُعد الحصول على الجنسية الكندية مهماً بالنسبة لك؟',
      },
    },
  ],
};

export interface DictationSentence {
  id: string;
  sentence: string;
  focus: string;
}

/**
 * Official-style USCIS English Reading & Writing dictation sentences.
 */
export const USA_DICTATION_SENTENCES: DictationSentence[] = [
  { id: 'D1', sentence: 'Citizens can vote.', focus: 'Rights & Voting' },
  { id: 'D2', sentence: 'Washington is the capital.', focus: 'Geography' },
  { id: 'D3', sentence: 'The United States has fifty states.', focus: 'Civics Basics' },
  { id: 'D4', sentence: 'Congress meets in Washington.', focus: 'Government' },
  { id: 'D5', sentence: 'Independence Day is in July.', focus: 'Holidays' },
  { id: 'D6', sentence: 'People want freedom of speech.', focus: 'Rights' },
  { id: 'D7', sentence: 'George Washington was the first President.', focus: 'History' },
  { id: 'D8', sentence: 'Abraham Lincoln freed the slaves.', focus: 'History' },
  { id: 'D9', sentence: 'The flag is red, white, and blue.', focus: 'Symbols' },
  { id: 'D10', sentence: 'We pay taxes to the government.', focus: 'Responsibilities' },
  { id: 'D11', sentence: 'Thanksgiving is in November.', focus: 'Holidays' },
  { id: 'D12', sentence: 'The President lives in the White House.', focus: 'Government' },
];

export interface DictationResult {
  accuracyPct: number;
  passed: boolean;
  wordChecks: { expected: string; matched: boolean }[];
}

export function evaluateDictation(userInput: string, target: string): DictationResult {
  const cleanTokens = (str: string) =>
    str
      .toLowerCase()
      .replace(/[.,!?;:'"()-]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

  const expectedWords = cleanTokens(target);
  const actualWords = cleanTokens(userInput);
  const remaining = [...actualWords];

  const wordChecks = expectedWords.map((word) => {
    const idx = remaining.indexOf(word);
    if (idx !== -1) {
      remaining.splice(idx, 1);
      return { expected: word, matched: true };
    }
    return { expected: word, matched: false };
  });

  const hits = wordChecks.filter((w) => w.matched).length;
  const accuracyPct = expectedWords.length > 0 ? Math.round((hits / expectedWords.length) * 100) : 0;
  return {
    accuracyPct,
    passed: accuracyPct >= 80,
    wordChecks,
  };
}
