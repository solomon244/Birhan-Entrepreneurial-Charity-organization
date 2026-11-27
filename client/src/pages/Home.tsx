import { useSeo } from '../useSeo';
import { useLang } from '../i18n';
import Hero from '../components/Hero';
import { AboutSection, CommunityGallery, FeaturedStartups, Focus, ImpactStrip, JoinCta, PartnersRow, ServiceCards, Stories, UpcomingEvents } from '../components/HomeSections';

export default function Home() {
  useSeo(undefined, undefined);
  const { t } = useLang();
  return (
    <>
      <Hero />

      <section className="mx-auto max-w-6xl px-5 py-12">
        <p className="max-w-4xl text-lg leading-relaxed text-[#B25E09]">{t.heroText}</p>
      </section>

      <ServiceCards />
      <CommunityGallery />

      <AboutSection />
      <Focus />
      <FeaturedStartups />
      <UpcomingEvents />
      <ImpactStrip />
      <Stories />
      <PartnersRow />
      <JoinCta />
    </>
  );
}
