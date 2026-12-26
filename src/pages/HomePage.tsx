import { About } from '../features/landing/sections/About';
import { Contact } from '../features/landing/sections/Contact';
import { Features } from '../features/landing/sections/Features';
import { Hero } from '../features/landing/sections/Hero';
import { HowItWorks } from '../features/landing/sections/HowItWorks';
import { Plans } from '../features/landing/sections/Plans';
import { Roles } from '../features/landing/sections/Roles';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <Roles />
      <Plans />
      <About />
      <Contact />
    </>
  );
}
