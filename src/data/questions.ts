import { CountryCode, CountryMeta, ExplanationLang, QuestionRow, ReminderSlot } from '../types';

export const COUNTRY_META: Record<CountryCode, CountryMeta> = {
  USA: {
    code: 'USA',
    name: 'United States',
    shortName: 'USA',
    flag: '🇺🇸',
    examTitle: 'USCIS 128 Official Questions',
    questionBankLabel: 'USCIS 128 Official Questions | Mock Rule: 15/20 to pass',
    mockPassScore: 15,
    mockTotalQuestions: 20,
    mockDurationMinutes: 20,
    officerTitle: 'USCIS Naturalization Officer',
    tagline: 'Civics, U.S. Constitution, History & Symbols',
    categories: [
      'Principles of Democracy',
      'System of Government',
      'Rights and Responsibilities',
      'Colonial Period & Independence',
      '1800s & Recent History',
      'Geography & Symbols',
    ],
  },
  UK: {
    code: 'UK',
    name: 'England / UK',
    shortName: 'UK',
    flag: '🇬🇧',
    examTitle: 'Life in the UK',
    questionBankLabel: 'Life in the UK | Mock Rule: 18/24 to pass',
    mockPassScore: 18,
    mockTotalQuestions: 24,
    mockDurationMinutes: 45,
    officerTitle: 'Home Office Citizenship Examiner',
    tagline: 'British Values, History, Society & Parliament',
    categories: [
      'Values & Principles of the UK',
      'What is the UK?',
      'A Long & Illustrious History',
      'Modern, Thriving Society',
      'UK Government & the Law',
      'Role of Courts & Citizenship',
    ],
  },
  Canada: {
    code: 'Canada',
    name: 'Canada',
    shortName: 'Canada',
    flag: '🇨🇦',
    examTitle: 'Discover Canada',
    questionBankLabel: 'Discover Canada | Mock Rule: 15/20 to pass',
    mockPassScore: 15,
    mockTotalQuestions: 20,
    mockDurationMinutes: 30,
    officerTitle: 'IRCC Citizenship Judge',
    tagline: 'Rights, History, Regions, Symbols & Government',
    categories: [
      'Rights & Responsibilities',
      'Who We Are',
      'Canada’s History',
      'Modern Canada & Economy',
      'How Canadians Govern',
      'Federal Elections & Regions',
    ],
  },
};

export const COUNTRY_LIST: CountryMeta[] = [
  COUNTRY_META.USA,
  COUNTRY_META.UK,
  COUNTRY_META.Canada,
];

export const LANGUAGE_META: Record<
  ExplanationLang,
  { code: ExplanationLang; label: string; native: string; dir: 'ltr' | 'rtl' }
> = {
  EN: { code: 'EN', label: 'English', native: 'English', dir: 'ltr' },
  GU: { code: 'GU', label: 'Gujarati', native: 'ગુજરાતી', dir: 'ltr' },
  HI: { code: 'HI', label: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  ES: { code: 'ES', label: 'Spanish', native: 'Español', dir: 'ltr' },
  AR: { code: 'AR', label: 'Arabic', native: 'العربية', dir: 'rtl' },
};

export const LANGUAGE_LIST = Object.values(LANGUAGE_META);

export const REMINDER_SLOTS: Record<
  ReminderSlot,
  { id: ReminderSlot; label: string; timeLabel: string; hour: number; minute: number }
> = {
  morning: { id: 'morning', label: 'Morning', timeLabel: '8:30 AM', hour: 8, minute: 30 },
  afternoon: { id: 'afternoon', label: 'Afternoon', timeLabel: '1:30 PM', hour: 13, minute: 30 },
  evening: { id: 'evening', label: 'Evening', timeLabel: '7:30 PM', hour: 19, minute: 30 },
};

export const ONBOARDING_SLIDES = [
  {
    id: 'official',
    title: '100% Official Content',
    subtitle: 'USA, UK & Canada Citizenship Prep',
    description:
      'Master USCIS 128, Life in the UK, and Discover Canada frameworks with structured modules and multilingual explanations.',
    image: '/src/assets/images/onboarding_official_content_1797922331138.jpg',
    alt: 'Minimalist blue glass civic landmarks representing USA, UK, and Canada',
  },
  {
    id: 'smart',
    title: 'Smart AI Learning',
    subtitle: 'Voice Mock Interview & 20+ Languages',
    description:
      'Practice speaking aloud with a simulated citizenship officer, read memory tips, and switch explanations effortlessly.',
    image: '/src/assets/images/onboarding_smart_interview_1797922332912.jpg',
    alt: 'Glowing royal blue acoustic soundwave glass sculpture',
  },
  {
    id: 'streak',
    title: 'Track Progress & Daily Reminders',
    subtitle: 'Readiness Score & Smart Streak Alerts',
    description:
      'Follow your live readiness ring, log missed answers automatically, and keep your daily study streak alive.',
    image: '/src/assets/images/onboarding_streak_progress_1797922333558.jpg',
    alt: 'Concentric obsidian and royal blue orbital readiness ring',
  },
];

export const SAMPLE_QUESTIONS: QuestionRow[] = [
  // ======================= USA (5 Questions) =======================
  {
    id: 'usa-1',
    Country: 'USA',
    Category: 'Principles of Democracy',
    Question_Text: 'What is the supreme law of the land in the United States?',
    Option_A: 'The Declaration of Independence',
    Option_B: 'The U.S. Constitution',
    Option_C: 'The Federalist Papers',
    Option_D: 'The Articles of Confederation',
    Correct_Answer: 'B',
    Explanation_EN:
      'The U.S. Constitution, written in 1787, establishes the framework of the federal government and is the highest legal authority in the country. All other laws must agree with it.',
    Explanation_GU:
      '૧૭૮૭માં લખાયેલું યુ.એસ. બંધારણ ફેડરલ સરકારનું માળખું નક્કી કરે છે અને તે દેશનો સર્વોચ્ચ કાયદો છે. અન્ય તમામ કાયદાઓ તેને અનુરૂપ હોવા જોઈએ.',
    Explanation_HI:
      '1787 में लिखा गया अमेरिकी संविधान संघीय सरकार का ढांचा तय करता है और देश का सर्वोच्च कानून है। बाकी सभी कानून इसके अनुरूप होने चाहिए।',
    Explanation_ES:
      'La Constitución de EE. UU., redactada en 1787, establece la estructura del gobierno federal y es la máxima autoridad legal del país.',
    Explanation_AR:
      'يُعد الدستور الأمريكي، الذي كُتب عام 1787، القانون الأعلى في البلاد ويحدد هيكل الحكومة الفيدرالية، ويجب أن تتوافق معه جميع القوانين الأخرى.',
    MemoryTip: 'Think of the Constitution as the master rulebook — "Constitutional" literally means supreme rule.',
    interviewKeywords: ['constitution', 'supreme law', 'us constitution'],
  },
  {
    id: 'usa-2',
    Country: 'USA',
    Category: 'System of Government',
    Question_Text: 'How many voting members serve in the U.S. House of Representatives?',
    Option_A: '100',
    Option_B: '270',
    Option_C: '435',
    Option_D: '538',
    Correct_Answer: 'C',
    Explanation_EN:
      'The House of Representatives has 435 voting members divided among the 50 states based on each state’s population. By contrast, the U.S. Senate has 100 senators (2 per state).',
    Explanation_GU:
      'હાઉસ ઓફ રિપ્રેઝન્ટેટિવ્સમાં ૪૩૫ મતદાન કરનારા સભ્યો છે જે ૫૦ રાજ્યોની વસ્તીના આધારે વહેંચાયેલા છે. સેનેટમાં ૧૦૦ સભ્યો હોય છે.',
    Explanation_HI:
      'हाउस ऑफ रिप्रेजेंटेटिव्स में 435 मतदान करने वाले सदस्य होते हैं, जिन्हें 50 राज्यों की जनसंख्या के अनुसार बांटा जाता है। सीनेट में 100 सदस्य होते हैं।',
    Explanation_ES:
      'La Cámara de Representantes tiene 435 miembros con derecho a voto distribuidos entre los 50 estados según su población.',
    Explanation_AR:
      'يضم مجلس النواب الأمريكي 435 عضواً مصوتاً موزعين على الولايات الخمسين حسب عدد السكان، بينما يضم مجلس الشيوخ 100 عضو.',
    MemoryTip: 'Count the order: 100 Senators · 435 House · 538 Electoral votes (100 + 435 + 3 for D.C.!).',
    interviewKeywords: ['435', 'four hundred thirty five', 'four hundred and thirty-five'],
  },
  {
    id: 'usa-3',
    Country: 'USA',
    Category: 'Rights and Responsibilities',
    Question_Text: 'Which amendment protects freedom of speech, religion, press, and peaceful assembly?',
    Option_A: 'The First Amendment',
    Option_B: 'The Fifth Amendment',
    Option_C: 'The Tenth Amendment',
    Option_D: 'The Fourteenth Amendment',
    Correct_Answer: 'A',
    Explanation_EN:
      'The First Amendment in the Bill of Rights protects five core freedoms: speech, religion, assembly, press, and the right to petition the government.',
    Explanation_GU:
      'બિલ ઓફ રાઈટ્સનો પ્રથમ સુધારો (First Amendment) વાણી, ધર્મ, પ્રેસ, શાંતિપૂર્ણ સભા અને સરકારને અરજી કરવાની પાંચ મુખ્ય સ્વતંત્રતાઓનું રક્ષણ કરે છે.',
    Explanation_HI:
      'बिल ऑफ राइट्स का पहला संशोधन पांच मुख्य आज़ादियों की रक्षा करता है: अभिव्यक्ति, धर्म, प्रेस, शांतिपूर्ण सभा और सरकार से अपील का अधिकार।',
    Explanation_ES:
      'La Primera Enmienda protege cinco libertades fundamentales: expresión, religión, prensa, reunión pacífica y petición al gobierno.',
    Explanation_AR:
      'يحمي التعديل الأول خمس حريات أساسية: حرية التعبير، والدين، والصحافة، والتجمع السلمي، وتقديم الالتماسات للحكومة.',
    MemoryTip: 'Use "RAPPS" for the 1st Amendment: Religion, Assembly, Press, Petition, Speech.',
    interviewKeywords: ['first', 'first amendment', '1st', '1st amendment'],
  },
  {
    id: 'usa-4',
    Country: 'USA',
    Category: 'Colonial Period & Independence',
    Question_Text: 'In what year was the Declaration of Independence formally adopted?',
    Option_A: '1776',
    Option_B: '1783',
    Option_C: '1787',
    Option_D: '1791',
    Correct_Answer: 'A',
    Explanation_EN:
      'The Continental Congress adopted the Declaration of Independence on July 4, 1776, announcing that the thirteen American colonies were free from Great Britain.',
    Explanation_GU:
      '૪ જુલાઈ, ૧૭૭૬ના રોજ કોન્ટિનેન્ટલ કોંગ્રેસે સ્વતંત્રતાની ઘોષણા સ્વીકારી અને બ્રિટનથી ૧૩ વસાહતોની આઝાદી જાહેર કરી.',
    Explanation_HI:
      '4 जुलाई 1776 को कॉन्टिनेंटल कांग्रेस ने स्वतंत्रता की घोषणा को अपनाया और ब्रिटेन से 13 उपनिवेशों की आज़ादी का ऐलान किया।',
    Explanation_ES:
      'El Congreso Continental adoptó la Declaración de Independencia el 4 de julio de 1776, declarando la libertad frente a Gran Bretaña.',
    Explanation_AR:
      'اعتمد الكونغرس القاري إعلان الاستقلال في 4 يوليو 1776، معلناً تحرر المستعمرات الأمريكية الثلاث عشرة من بريطانيا العظمى.',
    MemoryTip: 'July 4, 1776 = Independence (1787 comes 11 years later for the Constitution).',
    interviewKeywords: ['1776', 'july 4', 'seventeen seventy six'],
  },
  {
    id: 'usa-5',
    Country: 'USA',
    Category: 'Geography & Symbols',
    Question_Text: 'Why does the United States flag have 13 alternating stripes?',
    Option_A: 'For the 13 original justices of the Supreme Court',
    Option_B: 'To represent the 13 original colonies',
    Option_C: 'For the first 13 presidents',
    Option_D: 'To represent the 13 sections of the Constitution',
    Correct_Answer: 'B',
    Explanation_EN:
      'The 13 red and white stripes honor the 13 original colonies that declared independence in 1776. The 50 stars stand for the 50 current states.',
    Explanation_GU:
      'અમેરિકાના ધ્વજમાં ૧૩ લાલ અને સફેદ પટ્ટાઓ ૧૭૭૬માં સ્વતંત્ર થયેલી ૧૩ મૂળ વસાહતોનું પ્રતિનિધિત્વ કરે છે. ૫૦ તારા ૫૦ રાજ્યો દર્શાવે છે.',
    Explanation_HI:
      'अमेरिकी ध्वज की 13 लाल और सफेद धारियां उन 13 मूल उपनिवेशों का प्रतीक हैं जिन्होंने स्वतंत्रता की घोषणा की थी। 50 तारे 50 राज्यों के लिए हैं।',
    Explanation_ES:
      'Las 13 franjas rojas y blancas representan las 13 colonias originales que declararon su independencia en 1776.',
    Explanation_AR:
      'تمثل الأشرطة الـ13 الحمراء والبيضاء المستعمرات الثلاث عشرة الأصلية التي أعلنت استقلالها عام 1776، بينما تمثل النجوم الـ50 الولايات الحالية.',
    MemoryTip: 'Stripes stay fixed at 13 (Original Colonies); Stars grew to 50 (Current States).',
    interviewKeywords: ['13', 'colonies', 'original colonies'],
  },

  // ======================= UK (5 Questions) =======================
  {
    id: 'uk-1',
    Country: 'UK',
    Category: 'Values & Principles of the UK',
    Question_Text: 'Which of the following is NOT listed as a fundamental principle of British life?',
    Option_A: 'Democracy',
    Option_B: 'The rule of law',
    Option_C: 'Compulsory military service',
    Option_D: 'Tolerance of those with different faiths and beliefs',
    Correct_Answer: 'C',
    Explanation_EN:
      'The fundamental principles of British life are democracy, the rule of law, individual liberty, tolerance of different faiths and beliefs, and participation in community life.',
    Explanation_GU:
      'બ્રિટિશ જીવનના મૂળભૂત સિદ્ધાંતોમાં લોકશાહી, કાયદાનું શાસન, વ્યક્તિગત સ્વતંત્રતા અને વિવિધ ધર્મો પ્રત્યે સહિષ્ણુતા સામેલ છે. ફરજિયાત લશ્કરી સેવા નથી.',
    Explanation_HI:
      'ब्रिटिश जीवन के मूल सिद्धांतों में लोकतंत्र, कानून का शासन, व्यक्तिगत स्वतंत्रता और सभी धर्मों के प्रति सहिष्णुता शामिल हैं। अनिवार्य सैन्य सेवा नहीं है।',
    Explanation_ES:
      'Los principios fundamentales de la vida británica son la democracia, el estado de derecho, la libertad individual y la tolerancia. No incluye el servicio militar obligatorio.',
    Explanation_AR:
      'تشمل المبادئ الأساسية للحياة البريطانية الديمقراطية وسيادة القانون والحرية الفردية والتسامح الديني، ولا تشمل الخدمة العسكرية الإلزامية.',
    MemoryTip: 'Remember "D-R-I-T-P": Democracy, Rule of law, Individual liberty, Tolerance, Participation.',
    interviewKeywords: ['military', 'compulsory', 'military service'],
  },
  {
    id: 'uk-2',
    Country: 'UK',
    Category: 'What is the UK?',
    Question_Text: 'Which four countries make up the United Kingdom?',
    Option_A: 'England, Scotland, Wales, and the Republic of Ireland',
    Option_B: 'England, Scotland, Wales, and Northern Ireland',
    Option_C: 'England, Wales, Cornwall, and Northern Ireland',
    Option_D: 'England, Scotland, Jersey, and Wales',
    Correct_Answer: 'B',
    Explanation_EN:
      'The United Kingdom consists of England, Scotland, Wales, and Northern Ireland. Great Britain refers only to England, Scotland, and Wales.',
    Explanation_GU:
      'યુનાઇટેડ કિંગડમમાં ઇંગ્લેન્ડ, સ્કોટલેન્ડ, વેલ્સ અને નોર્ધર્ન આયર્લેન્ડનો સમાવેશ થાય છે. ગ્રેટ બ્રિટનમાં ફક્ત ઇંગ્લેન્ડ, સ્કોટલેન્ડ અને વેલ્સ આવે છે.',
    Explanation_HI:
      'यूनाइटेड किंगडम में इंग्लैंड, स्कॉटलैंड, वेल्स और उत्तरी आयरलैंड शामिल हैं। ग्रेट ब्रिटेन में केवल इंग्लैंड, स्कॉटलैंड और वेल्स आते हैं।',
    Explanation_ES:
      'El Reino Unido está formado por Inglaterra, Escocia, Gales e Irlanda del Norte. Gran Bretaña solo incluye Inglaterra, Escocia y Gales.',
    Explanation_AR:
      'تتكون المملكة المتحدة من إنجلترا واسكتلندا وويلز وأيرلندا الشمالية، بينما تشير بريطانيا العظمى إلى إنجلترا واسكتلندا وويلز فقط.',
    MemoryTip: 'UK = Great Britain + Northern Ireland (never Republic of Ireland, which is independent).',
    interviewKeywords: ['northern ireland', 'england', 'scotland', 'wales'],
  },
  {
    id: 'uk-3',
    Country: 'UK',
    Category: 'A Long & Illustrious History',
    Question_Text: 'In 1215, King John signed the Magna Carta. What principle did it establish?',
    Option_A: 'Women gained the right to vote',
    Option_B: 'The king was also subject to the law',
    Option_C: 'Parliament abolished the monarchy',
    Option_D: 'England and Scotland united under one crown',
    Correct_Answer: 'B',
    Explanation_EN:
      'Magna Carta (the Great Charter), signed at Runnymede in 1215, limited the power of the monarch and established that even the king must obey the law.',
    Explanation_GU:
      '૧૨૧૫માં રનીમીડ ખાતે સહી થયેલ મેગ્ના કાર્ટાએ રાજાની સત્તાને મર્યાદિત કરી અને સ્થાપિત કર્યું કે રાજા પણ કાયદાથી ઉપર નથી.',
    Explanation_HI:
      '1215 में रनीमीड में हस्ताक्षरित मैग्ना कार्टा ने सम्राट की शक्तियों को सीमित किया और तय किया कि राजा भी कानून के अधीन है।',
    Explanation_ES:
      'La Carta Magna de 1215 limitó el poder del monarca y estableció que incluso el rey estaba sujeto a la ley.',
    Explanation_AR:
      'حدّت وثيقة الماغنا كارتا عام 1215 من سلطة الملك وأرست مبدأ أن الملك نفسه خاضع للقانون.',
    MemoryTip: 'Magna Carta (1215) = "Even the King must obey the law."',
    interviewKeywords: ['law', 'subject to the law', 'king', 'monarch', 'limited'],
  },
  {
    id: 'uk-4',
    Country: 'UK',
    Category: 'UK Government & the Law',
    Question_Text: 'What is the maximum interval allowed between UK General Elections?',
    Option_A: 'Three years',
    Option_B: 'Four years',
    Option_C: 'Five years',
    Option_D: 'Six years',
    Correct_Answer: 'C',
    Explanation_EN:
      'General elections to the UK House of Commons must be held at least every five years, though the Prime Minister can request an earlier election.',
    Explanation_GU:
      'યુકે હાઉસ ઓફ કોમન્સની સામાન્ય ચૂંટણીઓ દર પાંચ વર્ષે ઓછામાં ઓછી એકવાર યોજવી ફરજિયાત છે.',
    Explanation_HI:
      'यूके हाउस ऑफ कॉमन्स के आम चुनाव हर पाँच साल में कम से कम एक बार होने ज़रूरी हैं।',
    Explanation_ES:
      'Las elecciones generales en el Reino Unido deben celebrarse al menos cada cinco años.',
    Explanation_AR:
      'يجب إجراء الانتخابات العامة لمجلس العموم في المملكة المتحدة مرة واحدة على الأقل كل خمس سنوات.',
    MemoryTip: 'UK = 5 years max (same as Canada’s constitutional limit, longer than the US 4-year cycle).',
    interviewKeywords: ['five', '5 years', 'five years'],
  },
  {
    id: 'uk-5',
    Country: 'UK',
    Category: 'Modern, Thriving Society',
    Question_Text: 'Who is the patron saint of Wales celebrated on 1 March?',
    Option_A: 'St George',
    Option_B: 'St Andrew',
    Option_C: 'St Patrick',
    Option_D: 'St David',
    Correct_Answer: 'D',
    Explanation_EN:
      'St David is the patron saint of Wales, celebrated each year on 1 March. St George is for England (23 April), St Andrew for Scotland (30 November), and St Patrick for Northern Ireland (17 March).',
    Explanation_GU:
      'સેન્ટ ડેવિડ વેલ્સના રક્ષક સંત છે, જે ૧ માર્ચના રોજ ઉજવાય છે. ઇંગ્લેન્ડના સેન્ટ જ્યોર્જ, સ્કોટલેન્ડના સેન્ટ એન્ડ્ર્યુ અને નોર્ધર્ન આયર્લેન્ડના સેન્ટ પેટ્રિક છે.',
    Explanation_HI:
      'सेंट डेविड वेल्स के संरक्षक संत हैं, जिन्हें 1 मार्च को मनाया जाता है। इंग्लैंड के सेंट जॉर्ज, स्कॉटलैंड के सेंट एंड्रयू और उत्तरी आयरलैंड के सेंट पैट्रिक हैं।',
    Explanation_ES:
      'San David es el santo patrón de Gales y se celebra el 1 de marzo.',
    Explanation_AR:
      'القديس ديفيد هو القديس الشفيع لويلز ويُحتفل بعيده في الأول من مارس كل عام.',
    MemoryTip: 'D-A-P-G: Wales = David (Mar 1), Ireland = Patrick (Mar 17), England = George (Apr 23), Scotland = Andrew (Nov 30).',
    interviewKeywords: ['david', 'st david', 'saint david'],
  },

  // ======================= CANADA (5 Questions) =======================
  {
    id: 'ca-1',
    Country: 'Canada',
    Category: 'Rights & Responsibilities',
    Question_Text: 'What are the three main branches of rights entrenched in the Canadian Charter of Rights and Freedoms?',
    Option_A: 'Mobility, Official Languages, and Aboriginal Peoples’ rights',
    Option_B: 'Taxation, Military, and Property rights',
    Option_C: 'Judicial, Corporate, and Provincial rights',
    Option_D: 'Foreign Trade, Immigration, and Energy rights',
    Correct_Answer: 'A',
    Explanation_EN:
      'The Charter (1982) begins with "Whereas Canada is founded upon principles that recognize the supremacy of God and the rule of law" and highlights mobility rights, Aboriginal peoples’ rights, official language rights, and multiculturalism.',
    Explanation_GU:
      '૧૯૮૨નો કેનેડિયન ચાર્ટર હલનચલન (મોબિલિટી), આદિવાસી અધિકારો, સત્તાવાર ભાષા અધિકારો અને બહુસાંસ્કૃતિકતાનું રક્ષણ કરે છે.',
    Explanation_HI:
      '1982 का कैनेडियन चार्टर आवागमन (मोबिलिटी), मूलनिवासी अधिकार, आधिकारिक भाषा अधिकार और बहुसंस्कृतिवाद की रक्षा करता है।',
    Explanation_ES:
      'La Carta Canadiense de Derechos y Libertades (1982) protege los derechos de movilidad, lenguas oficiales, pueblos indígenas y multiculturalismo.',
    Explanation_AR:
      'يحمي الميثاق الكندي للحقوق والحريات (1982) حقوق التنقل واللغات الرسمية وحقوق السكان الأصليين والتعددية الثقافية.',
    MemoryTip: 'Remember "M-O-A-M": Mobility, Official Languages, Aboriginal rights, Multiculturalism.',
    interviewKeywords: ['mobility', 'language', 'aboriginal', 'indigenous', 'official languages'],
  },
  {
    id: 'ca-2',
    Country: 'Canada',
    Category: 'Who We Are',
    Question_Text: 'Which three groups are recognized as the founding peoples of Canada?',
    Option_A: 'Aboriginal, French, and British',
    Option_B: 'American, British, and Spanish',
    Option_C: 'French, Irish, and Scottish',
    Option_D: 'Aboriginal, Dutch, and French',
    Correct_Answer: 'A',
    Explanation_EN:
      'Discover Canada emphasizes that Aboriginal peoples, the French, and the British are the three founding peoples whose traditions shaped the country.',
    Explanation_GU:
      'ડિસ્કવર કેનેડા મુજબ આદિવાસી (Aboriginal), ફ્રેન્ચ અને બ્રિટિશ લોકો કેનેડાના ત્રણ સ્થાપક સમુદાયો છે.',
    Explanation_HI:
      'डिस्कवर कनाडा के अनुसार मूलनिवासी (Aboriginal), फ्रेंच और ब्रिटिश कनाडा के तीन संस्थापक समुदाय हैं।',
    Explanation_ES:
      'Los tres pueblos fundadores de Canadá son los pueblos indígenas (aborígenes), los franceses y los británicos.',
    Explanation_AR:
      'تُعد الشعوب الأصلية والفرنسيون والبريطانيون المجموعات المؤسسة الثلاث التي شكلت كندا.',
    MemoryTip: 'Think A-B-F: Aboriginal, British, French.',
    interviewKeywords: ['aboriginal', 'french', 'british', 'indigenous'],
  },
  {
    id: 'ca-3',
    Country: 'Canada',
    Category: 'Canada’s History',
    Question_Text: 'When did Confederation take place, creating the Dominion of Canada?',
    Option_A: 'July 1, 1867',
    Option_B: 'April 9, 1917',
    Option_C: 'February 15, 1965',
    Option_D: 'April 17, 1982',
    Correct_Answer: 'A',
    Explanation_EN:
      'On July 1, 1867, the British North America Act created the Dominion of Canada by uniting Ontario, Quebec, Nova Scotia, and New Brunswick.',
    Explanation_GU:
      '૧ જુલાઈ, ૧૮૬૭ના રોજ બ્રિટિશ નોર્થ અમેરિકા એક્ટ હેઠળ ઓન્ટારિયો, ક્યુબેક, નોવા સ્કોશિયા અને ન્યૂ બ્રન્સવિકને જોડીને કેનેડાની રચના થઈ.',
    Explanation_HI:
      '1 जुलाई 1867 को ओंटारियो, क्यूबेक, नोवा स्कोटिया और न्यू ब्रंसविक के एकीकरण से कनाडा का परिसंघ (Confederation) बना।',
    Explanation_ES:
      'El 1 de julio de 1867, la Confederación unió Ontario, Quebec, Nueva Escocia y Nuevo Brunswick para formar el Dominio de Canadá.',
    Explanation_AR:
      'في 1 يوليو 1867، تم توحيد أونتاريو وكيبيك ونوفا سكوشا ونيو برونزويك لتأسيس اتحاد كندا.',
    MemoryTip: 'Canada Day = July 1, 1867 (4 original provinces: ON, QC, NS, NB).',
    interviewKeywords: ['1867', 'july 1', 'eighteen sixty seven'],
  },
  {
    id: 'ca-4',
    Country: 'Canada',
    Category: 'How Canadians Govern',
    Question_Text: 'What are the three parts of Canada’s Parliament?',
    Option_A: 'The Sovereign, the Senate, and the House of Commons',
    Option_B: 'The Prime Minister, the Cabinet, and the Courts',
    Option_C: 'The Premiers, Mayors, and Governors',
    Option_D: 'The Senate, the Supreme Court, and the Provinces',
    Correct_Answer: 'A',
    Explanation_EN:
      'As a constitutional monarchy, Canada’s Parliament has three parts: the Sovereign (King Charles III, represented by the Governor General), the appointed Senate, and the elected House of Commons.',
    Explanation_GU:
      'કેનેડાની સંસદના ત્રણ ભાગ છે: સાર્વભૌમ (રાજા/રાણી), સેનેટ અને હાઉસ ઓફ કોમન્સ.',
    Explanation_HI:
      'कनाडा की संसद के तीन अंग हैं: संप्रभु (राजा/रानी), सीनेट और हाउस ऑफ कॉमन्स।',
    Explanation_ES:
      'El Parlamento de Canadá tiene tres partes: el Soberano, el Senado y la Cámara de los Comunes.',
    Explanation_AR:
      'يتكون البرلمان الكندي من ثلاثة أجزاء: العاهل (يمثله الحاكم العام)، ومجلس الشيوخ، ومجلس العموم.',
    MemoryTip: 'S-S-H: Sovereign · Senate (appointed) · House of Commons (elected).',
    interviewKeywords: ['sovereign', 'senate', 'house of commons', 'king', 'queen'],
  },
  {
    id: 'ca-5',
    Country: 'Canada',
    Category: 'Federal Elections & Regions',
    Question_Text: 'What is the capital city of Canada, chosen in 1857 by Queen Victoria?',
    Option_A: 'Toronto',
    Option_B: 'Montreal',
    Option_C: 'Ottawa',
    Option_D: 'Vancouver',
    Correct_Answer: 'C',
    Explanation_EN:
      'Ottawa, located on the border between Ontario and Quebec, was chosen as the capital of Canada in 1857 and is home to Parliament Hill.',
    Explanation_GU:
      'ઓન્ટારિયો અને ક્યુબેકની સરહદ પર આવેલું ઓટાવા ૧૮૫૭માં રાણી વિક્ટોરિયા દ્વારા કેનેડાની રાજધાની તરીકે પસંદ કરાયું હતું.',
    Explanation_HI:
      'ओंटारियो और क्यूबेक की सीमा पर स्थित ओटावा को 1857 में महारानी विक्टोरिया ने कनाडा की राजधानी चुना था।',
    Explanation_ES:
      'Ottawa, situada entre Ontario y Quebec, fue elegida como la capital de Canadá en 1857 por la reina Victoria.',
    Explanation_AR:
      'اختارت الملكة فيكتوريا مدينة أوتاوا عاصمةً لكندا عام 1857، وتقع على الحدود بين أونتاريو وكيبيك.',
    MemoryTip: 'Ottawa sits right on the river separating English-speaking Ontario and French-speaking Quebec.',
    interviewKeywords: ['ottawa'],
  },
];

export const CSV_HEADERS = [
  'Country',
  'Category',
  'Question_Text',
  'Option_A',
  'Option_B',
  'Option_C',
  'Option_D',
  'Correct_Answer',
  'Explanation_EN',
  'Explanation_GU',
  'Explanation_HI',
  'Explanation_ES',
  'Explanation_AR',
  'MemoryTip',
];
