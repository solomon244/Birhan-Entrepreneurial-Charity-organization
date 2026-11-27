import { useSeo } from '../useSeo';
import { useLang } from '../i18n';

// Content follows the BECO bylaws (Art. 6, 12, 14-20). Amharic is taken from the bylaws text.
const data = {
  en: {
    title: 'About BECO',
    intro: 'Birhan Entrepreneurial Charity Organization (BECO) was founded in Debre Berhan as a membership-based, nonprofit, locally rooted organization. Its bylaws are registered under Civil Society Organizations Proclamation No. 1113/2011.',
    objTitle: 'Strategic objectives',
    objectives: [
      ['Integrated capacity building and mentorship', 'Practical training for members and links to experienced professionals for technical and skills transfer.'],
      ['Stronger market and funding links', 'Wider market opportunities for members’ innovations and support to reach seed funding.'],
      ['Comprehensive incubation', 'Technical support so new business ideas move from theory to practice and grow.'],
      ['Inclusive participation', 'Ensuring women and people with disabilities take part in entrepreneurship and become more competitive.'],
      ['Green economy', 'Encouraging eco-friendly, innovation-based business models.'],
    ],
    govTitle: 'Governance',
    gov: 'The General Assembly is the highest decision-making body. It elects the Board and the internal auditor, approves policies and annual reports, and meets at least twice a year. The Board (Chairperson, Vice-Chairperson, Secretary, Treasurer, and PR and Membership Officer) sets strategy and hires the Manager, who leads daily work. Departments: Business Development and Incubation; Innovation and Capacity Building; Market Access and Seed Funding; Operations and Finance; Research, Development and Sustainability; IT and Digital Media.',
    incTitle: 'Women, youth, inclusion, and the environment',
    inc: 'BECO works mainly with women and youth, requires members to support women and members with disabilities, and prioritizes businesses that protect the environment. No income or property of BECO may be paid out as profit to members, board members, or staff.',
  },
  am: {
    title: 'ስለ BECO',
    intro: 'ብርሃን የሥራ ፈጣሪዎች በጎ አድራጎት ድርጅት (BECO) በደብረ ብርሃን ከተማ የተመሰረተ፣ አባልነትን መሠረት ያደረገ ለትርፍ ያልቆመ አገር በቀል ድርጅት ነው። በኢትዮጵያ የሲቪል ማህበረሰብ ድርጅቶች አዋጅ ቁጥር 1113/2011 መሠረት የተቋቋመ ነው።',
    objTitle: 'ስልታዊ ዓላማዎች',
    objectives: [
      ['የተቀናጀ የአቅም ግንባታ እና የምክር አገልግሎት', 'ለአባላት ተግባራዊ ስልጠናዎችን መስጠትና ልምድ ካላቸው ባለሙያዎች ጋር በማገናኘት የቴክኒክና የክህሎት ሽግግርን ማረጋገጥ።'],
      ['የተጠናከረ የገበያ እና የፈንድ ትስስር', 'ለአባላት የፈጠራ ውጤቶች ሰፊ የገበያ ዕድሎችን መፍጠርና የፋይናንስ ምንጭ (Seed funding) እንዲያገኙ ድጋፍ ማድረግ።'],
      ['ሁለንተናዊ የፈጠራ ድጋፍ (Incubation)', 'አዳዲስ የንግድ ሃሳቦች ከንድፈ-ሀሳብ ባለፈ ወደ ተግባር ተለውጠው እንዲበለጽጉ አስፈላጊውን የቴክኒክ ድጋፍ መስጠት።'],
      ['አካታች ተጠቃሚነት (Inclusion)', 'በሥራ ፈጠራ ሂደት ውስጥ የሴቶች እና የአካል ጉዳተኞችን ተሳትፎ ማረጋገጥና ተወዳዳሪነታቸውን ማሳደግ።'],
      ['ግሪን ኢኮኖሚ', 'ለአካባቢ ጥበቃ ቅድሚያ የሚሰጡ (Eco-friendly) እና በፈጠራ ላይ የተመሰረቱ የንግድ ሞዴሎችን ማበረታታት።'],
    ],
    govTitle: 'አስተዳደራዊ መዋቅር',
    gov: 'ጠቅላላ ጉባኤ የበላይ ውሳኔ ሰጪ ነው። የቦርድ አባላትንና የውስጥ ኦዲተርን ይመርጣል፣ ፖሊሲዎችንና ዓመታዊ ሪፖርቶችን ያጸድቃል፤ በዓመት ቢያንስ ሁለት ጊዜ ይሰበሰባል። የሥራ አመራር ቦርድ (ሰብሳቢ፣ ምክትል ሰብሳቢ፣ ጸሐፊ፣ የፋይናንስ ኃላፊ፣ የሕዝብ ግንኙነትና አባልነት ጉዳዮች ኃላፊ) ስትራቴጂን ይመራል፣ የዕለት ተዕለት ሥራ የሚመራውን ሥራ አስኪያጅ ይቀጥራል። የሥራ ክፍሎች፦ ቢዝነስ ልማትና ኢንኩቤሽን፣ ኢኖቬሽንና አቅም ግንባታ፣ የገበያ ትስስርና የገንዘብ ምንጭ፣ ኦፕሬሽንና ፋይናንስ፣ ጥናት ምርምርና ዘላቂነት፣ አይቲና ሚዲያ።',
    incTitle: 'ሴቶች፣ ወጣቶች፣ አካታችነትና አካባቢ',
    inc: 'BECO በዋናነት ሴቶችንና ወጣቶችን ያሳትፋል፤ አባላት ለሴቶችና ለአካል ጉዳተኛ አባላት ተገቢውን ድጋፍ የመስጠት ግዴታ አለባቸው፤ አካባቢን የሚጠብቁ ንግዶችን ቅድሚያ ይሰጣል። የማህበሩ ማንኛውም ገቢ ወይም ንብረት ለአባላት፣ ለቦርድ አባላት ወይም ለሰራተኞች እንደ ትርፍ ክፍፍል ሊከፈል አይችልም።',
  },
};
export default function About() {
  useSeo('About', 'Who BECO is: vision, mission, objectives, values, and governance.');
  const { lang, t } = useLang();
  const d = data[lang];
  return (
    <article className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">{d.title}</h1>
      <p className="mt-5 text-lg leading-relaxed">{d.intro}</p>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="border-l-4 border-brand pl-5"><h2 className="font-extrabold text-navy text-xl">{t.visionTitle}</h2><p className="mt-2">{t.vision}</p></div>
        <div className="border-l-4 border-amber pl-5"><h2 className="font-extrabold text-navy text-xl">{t.missionTitle}</h2><p className="mt-2">{t.mission}</p></div>
      </div>
      <h2 className="mt-14 text-2xl font-extrabold text-navy">{d.objTitle}</h2>
      <ol className="mt-5 space-y-5 list-decimal pl-6">{d.objectives.map(([h, p]) => <li key={h}><b>{h}.</b> {p}</li>)}</ol>
      <h2 className="mt-14 text-2xl font-extrabold text-navy">{t.valuesTitle}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{t.values.map((v) => <li key={v} className="bg-white border border-navy/15 px-3 py-1 rounded-full text-sm font-semibold">{v}</li>)}</ul>
      <h2 className="mt-14 text-2xl font-extrabold text-navy">{d.govTitle}</h2><p className="mt-3 leading-relaxed">{d.gov}</p>
      <h2 className="mt-14 text-2xl font-extrabold text-navy">{d.incTitle}</h2><p className="mt-3 leading-relaxed">{d.inc}</p>
    </article>
  );
}
