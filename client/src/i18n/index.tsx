import { createContext, useContext, useState, ReactNode } from 'react';

export type Lang = 'en' | 'am';
// Amharic vision, mission and values are taken from the BECO bylaws (Art. 4, 5, 7).
// Other Amharic strings should be reviewed by a native speaker before launch.
const dict = {
  en: {
    brand: 'Birhan Entrepreneurial Charity Organization',
    nav: { home: 'Home', about: 'About', aboutUs: 'About us', programs: 'Programs', membership: 'Membership', contact: 'Contact', startups: 'Startups', events: 'Events', impact: 'Impact', news: 'News', resources: 'Resources', gallery: 'Gallery', partnership: 'Partnership', whatWeDo: 'What we do', menu: 'Menu', close: 'Close menu' },
    heroTitle: 'Empowering Entrepreneurs. Connecting Opportunities. Building Sustainable Businesses.',
    heroLine1: 'Empowering Entrepreneurs.', heroLine2: 'Connecting Opportunities. Building Sustainable Businesses.',
    heroChips: ['Nonprofit and member-based', 'Women and youth at the centre', 'Green economy focus'],
    quick: [
      { to: '/programs', title: 'Programs', text: 'Incubation, training, and market links' },
      { to: '/membership', title: 'Membership', text: 'Apply to join the community' },
      { to: '/events', title: 'Events', text: 'Workshops, meetups, and exhibitions' },
      { to: '/partnership', title: 'Partner with us', text: 'Institutions, investors, and mentors' },
    ],
    heroText: 'Birhan Entrepreneurial Charity Organization (BECO) is a nonprofit supporting innovators, startups, and business owners in Debre Berhan through training, mentorship, incubation, and partnerships.',
    ctaPrograms: 'Explore our programs', ctaMember: 'Become a member',
    aboutTitle: 'Who we are',
    aboutText: 'BECO is a membership-based, nonprofit, locally rooted organization in Debre Berhan, registered under Ethiopia’s Civil Society Organizations Proclamation No. 1113/2011. We work mainly with women and youth to grow businesses that protect the environment.',
    visionTitle: 'Vision',
    vision: 'A leading entrepreneurial ecosystem where innovators, startups, and business owners are connected and prosper together.',
    missionTitle: 'Mission',
    mission: 'To encourage entrepreneurship and create sustainable, viable businesses that centre women and youth and care for the environment.',
    valuesTitle: 'Our values',
    values: ['Innovation', 'Collaboration', 'Excellence', 'Resilience', 'Integrity', 'Responsibility', 'Agility'],
    programsTitle: 'What we do',
    focusTitle: 'Our focus areas',
    focus: ['Capacity building and mentorship', 'Market and funding links', 'Business incubation', 'Inclusive participation', 'Green economy'],
    startupsTitle: 'Startups and entrepreneurs', eventsTitle: 'Community and upcoming events', impactTitle: 'Our impact', storiesTitle: 'Success stories',
    partnersTitle: 'Partners and supporters', seeAll: 'See all', joinTitle: 'Become part of the BECO community',
    joinText: 'Membership is open to anyone over 18 who works in entrepreneurship, has a business idea, or is ready to follow our bylaws.',
    contactCardTitle: 'Contact BECO', heroAlt: 'BECO community photo',
    aboutLink: 'Learn more about BECO',
    focusDesc: ['Practical training for members and links to experienced professionals for skills transfer.', 'Wider markets for members’ innovations and support to reach seed funding.', 'Technical support so new business ideas move from theory to practice and grow.', 'Making sure women and people with disabilities take part and become more competitive.', 'Encouraging eco-friendly, innovation-based business models.'],
    newsletterTitle: 'Don’t miss out on our latest news and announcements.', galleryTitle: 'Our community in pictures', partnersSub: 'BECO works with a network of organizations, including:', readMore: 'Read more', reachOut: 'Reach out', followUs: 'Join our network',
    apply: 'Apply to join', applyIntro: 'Anyone over 18 who is working in entrepreneurship, has a business idea, or is willing to follow our bylaws can apply. The board reviews each application.',
    contactTitle: 'Contact us', send: 'Send message',
    photoSlot: 'Place real photography of Debre Berhan entrepreneurs here',
    footer: 'Debre Berhan, Ethiopia',
  },
  am: {
    brand: 'ብርሃን የሥራ ፈጣሪዎች በጎ አድራጎት ድርጅት',
    nav: { home: 'መነሻ', about: 'ስለ እኛ', aboutUs: 'ስለ ድርጅቱ', programs: 'ፕሮግራሞች', membership: 'አባልነት', contact: 'አግኙን', startups: 'ጀማሪዎች', events: 'ዝግጅቶች', impact: 'ተጽዕኖ', news: 'ዜና', resources: 'ሰነዶች', gallery: 'ፎቶ ማህደር', partnership: 'አጋርነት', whatWeDo: 'የምንሰራው', menu: 'ምናሌ', close: 'ምናሌውን ዝጋ' },
    heroTitle: 'ሥራ ፈጣሪዎችን ማብቃት። ዕድሎችን ማገናኘት። ዘላቂ ንግዶችን መገንባት።',
    heroLine1: 'ሥራ ፈጣሪዎችን ማብቃት።', heroLine2: 'ዕድሎችን ማገናኘት። ዘላቂ ንግዶችን መገንባት።',
    heroChips: ['ለትርፍ ያልቆመ፣ አባልነት ላይ የተመሰረተ', 'ሴቶችና ወጣቶችን ማዕከል ያደረገ', 'በግሪን ኢኮኖሚ ላይ ያተኮረ'],
    quick: [
      { to: '/programs', title: 'ፕሮግራሞች', text: 'ኢንኩቤሽን፣ ስልጠናና የገበያ ትስስር' },
      { to: '/membership', title: 'አባልነት', text: 'ማህበረሰቡን ለመቀላቀል ያመልክቱ' },
      { to: '/events', title: 'ዝግጅቶች', text: 'ወርክሾፖች፣ ስብሰባዎችና ኤግዚቢሽኖች' },
      { to: '/partnership', title: 'አጋርነት', text: 'ተቋማት፣ ባለሀብቶችና አማካሪዎች' },
    ],
    heroText: 'ብርሃን የሥራ ፈጣሪዎች በጎ አድራጎት ድርጅት (BECO) በደብረ ብርሃን የሚገኙ የፈጠራ ባለቤቶችን፣ ጀማሪዎችንና የንግድ ባለቤቶችን በስልጠና፣ በምክር፣ በኢንኩቤሽንና በአጋርነት የሚደግፍ ለትርፍ ያልቆመ ድርጅት ነው።',
    ctaPrograms: 'ፕሮግራሞቻችንን ይመልከቱ', ctaMember: 'አባል ይሁኑ',
    aboutTitle: 'እኛ ማን ነን',
    aboutText: 'BECO በደብረ ብርሃን ከተማ የተመሰረተ፣ በአዋጅ ቁጥር 1113/2011 መሠረት የተቋቋመ፣ አባልነትን መሠረት ያደረገ ለትርፍ ያልቆመ አገር በቀል ድርጅት ነው። በዋናነት ሴቶችንና ወጣቶችን በማሳተፍ የአካባቢን ደህንነት የጠበቀ የንግድ እንቅስቃሴ ማሳደግ ላይ ትኩረት ያደርጋል።',
    visionTitle: 'ራዕይ',
    vision: 'የፈጠራ ባለቤቶች፣ ጀማሪዎችና የንግድ ባለቤቶች እርስ በርስ ተሳስረው የሚበለጽጉበት ግንባር ቀደም የሥራ ፈጠራ ሥነ-ምህዳር ተገንብቶ ማየት።',
    missionTitle: 'ተልዕኮ',
    mission: 'የሥራ ፈጠራን በማበረታታት ሴቶችና ወጣቶችን ማዕከል ያደረጉ እንዲሁም የአካባቢ ጤናን ያገናዘቡ ዘላቂና አዋጭ ንግዶችን መፍጠር።',
    valuesTitle: 'እሴቶቻችን',
    values: ['ፈጠራ', 'ትብብር', 'ልህቀት', 'ጽናት', 'ታማኝነት', 'ኃላፊነት', 'ንቃት'],
    programsTitle: 'የምንሰራቸው ስራዎች',
    focusTitle: 'የትኩረት መስኮቻችን',
    focus: ['የአቅም ግንባታ እና የምክር አገልግሎት', 'የገበያ እና የፈንድ ትስስር', 'የፈጠራ ድጋፍ (ኢንኩቤሽን)', 'አካታች ተጠቃሚነት', 'ግሪን ኢኮኖሚ'],
    startupsTitle: 'ጀማሪዎችና ሥራ ፈጣሪዎች', eventsTitle: 'ማህበረሰባዊ እንቅስቃሴዎችና መጪ ዝግጅቶች', impactTitle: 'ተጽዕኖአችን', storiesTitle: 'የስኬት ታሪኮች',
    partnersTitle: 'አጋሮችና ደጋፊዎች', seeAll: 'ሁሉንም ይመልከቱ', joinTitle: 'የBECO ማህበረሰብ አባል ይሁኑ',
    joinText: 'ዕድሜው ከ18 ዓመት በላይ የሆነ፣ በሥራ ፈጠራ የተሰማራ፣ የንግድ ሃሳብ ያለው ወይም የማህበሩን መተዳደሪያ ደንብ አክብሮ ለመንቀሳቀስ ፈቃደኛ የሆነ ማንኛውም ሰው አባል መሆን ይችላል።',
    contactCardTitle: 'BECOን ያግኙ', heroAlt: 'የBECO ማህበረሰብ ፎቶ',
    aboutLink: 'ስለ BECO ተጨማሪ ያንብቡ',
    focusDesc: ['ለአባላት ተግባራዊ ስልጠናዎችን መስጠትና ልምድ ካላቸው ባለሙያዎች ጋር በማገናኘት የቴክኒክና የክህሎት ሽግግርን ማረጋገጥ።', 'ለአባላት የፈጠራ ውጤቶች ሰፊ የገበያ ዕድሎችን መፍጠርና የፋይናንስ ምንጭ እንዲያገኙ ድጋፍ ማድረግ።', 'አዳዲስ የንግድ ሃሳቦች ከንድፈ-ሀሳብ ባለፈ ወደ ተግባር ተለውጠው እንዲበለጽጉ የቴክኒክ ድጋፍ መስጠት።', 'በሥራ ፈጠራ ሂደት ውስጥ የሴቶችና የአካል ጉዳተኞችን ተሳትፎ ማረጋገጥና ተወዳዳሪነታቸውን ማሳደግ።', 'ለአካባቢ ጥበቃ ቅድሚያ የሚሰጡ እና በፈጠራ ላይ የተመሰረቱ የንግድ ሞዴሎችን ማበረታታት።'],
    newsletterTitle: 'አዳዲስ ዜናዎቻችንንና ማስታወቂያዎቻችንን እንዳያመልጥዎ።', galleryTitle: 'ማህበረሰባችን በምስል', partnersSub: 'BECO ከተለያዩ ድርጅቶች ጋር በትብብር ይሰራል፦', readMore: 'ተጨማሪ ያንብቡ', reachOut: 'ያግኙን', followUs: 'ማህበራዊ ገጾቻችን',
    apply: 'አባል ለመሆን ያመልክቱ', applyIntro: 'ዕድሜው ከ18 ዓመት በላይ የሆነ፣ በሥራ ፈጠራ የተሰማራ፣ የንግድ ሃሳብ ያለው ወይም የማህበሩን መተዳደሪያ ደንብ አክብሮ ለመንቀሳቀስ ፈቃደኛ የሆነ ማንኛውም ሰው ማመልከት ይችላል። ቦርዱ እያንዳንዱን ማመልከቻ ይመረምራል።',
    contactTitle: 'አግኙን', send: 'መልእክት ላክ',
    photoSlot: 'የደብረ ብርሃን ሥራ ፈጣሪዎችን እውነተኛ ፎቶ እዚህ ያስቀምጡ',
    footer: 'ደብረ ብርሃን፣ ኢትዮጵያ',
  },
};
type Dict = typeof dict.en;
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Dict }>(null!);
export const LangProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('lang') as Lang) || 'en');
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem('lang', l); } catch { /* storage unavailable */ } document.documentElement.lang = l; };
  return <Ctx.Provider value={{ lang, setLang, t: dict[lang] as Dict }}>{children}</Ctx.Provider>;
};
export const useLang = () => useContext(Ctx);
