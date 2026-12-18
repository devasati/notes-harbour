/**
 * Home — the whole public website as one scrolling page.
 * Each section lives in its own folder under src/sections; this file only sets the order and the page's SEO tags.
 */
import { homeSeo } from '../content/meta';
import { pageMeta } from '../lib/seo';
import { Download } from '../sections/Download';
import { Faq } from '../sections/Faq';
import { Features } from '../sections/Features';
import { Hero } from '../sections/Hero';
import { HowItWorks } from '../sections/HowItWorks';
import { Pricing } from '../sections/Pricing';
import type { Route } from './+types/home';

export const meta: Route.MetaFunction = () => pageMeta(homeSeo, '/');

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <Faq />
      <Download />
    </>
  );
}
