import { useEffect } from 'react';
import Hero from '../components/sections/Hero';
import SelectedWork from '../components/sections/SelectedWork';
import AboutSection from '../components/sections/AboutSection';
import TechStack from '../components/sections/TechStack';
import ContactSection from '../components/sections/ContactSection';
import { useSEO } from '../utils/useSEO';

// JSON-LD structured data for SEO
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': 'https://saiefadnan.vercel.app/#person',
      name: 'Saief Md. Hossain Adnan',
      jobTitle: 'Software Engineer',
      url: 'https://saiefadnan.vercel.app',
      email: 'saiefadnan079@gmail.com',
      sameAs: [
        'https://github.com/saiefadnan',
        'https://www.linkedin.com/in/saief-md-adnan-48293523a/',
      ],
      knowsAbout: [
        'React', 'Node.js', 'Flutter', 'Android', 'Firebase',
        'MongoDB', 'REST APIs', 'Full-Stack Web Development',
        'Mobile App Development', 'Python', 'LangChain',
      ],
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Military Institute of Science and Technology (MIST)',
        address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
      },
    },
    {
      '@type': 'WebSite',
      '@id': 'https://saiefadnan.vercel.app/#website',
      url: 'https://saiefadnan.vercel.app',
      name: 'Saief Md. Hossain Adnan — Portfolio',
      author: { '@id': 'https://saiefadnan.vercel.app/#person' },
    },
  ],
};

const HomePage = () => {
  useSEO({
    title: null, // use default full title
    description:
      'Saief Md. Hossain Adnan — Software Engineer from Dhaka, Bangladesh. Building full-stack web applications, Android platforms, and AI-integrated tools. Open to full-time and freelance opportunities.',
    canonicalPath: '/',
  });

  // Inject JSON-LD
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'homepage-jsonld';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
    return () => document.getElementById('homepage-jsonld')?.remove();
  }, []);

  return (
    <main id="main-content">
      <Hero />
      <SelectedWork />
      <AboutSection />
      <TechStack />
      <ContactSection />
    </main>
  );
};

export default HomePage;
