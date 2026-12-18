import { Hero } from '@/components/home/hero';
import {
  Categories,
  DemoCallout,
  Features,
  HowItWorks,
  Hubs,
  StatsStrip,
} from '@/components/home/home-sections';
import { resolveLocale } from '@/i18n/params';

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  await resolveLocale(params);
  return (
    <>
      <Hero />
      <StatsStrip />
      <Features />
      <Categories />
      <Hubs />
      <HowItWorks />
      <DemoCallout />
    </>
  );
}
