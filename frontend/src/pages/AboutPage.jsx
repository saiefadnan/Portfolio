import AboutSection from '../components/sections/AboutSection';
import { useSEO } from '../utils/useSEO';

const AboutPage = () => {
  useSEO({ title: 'About', description: 'About Saief Md. Hossain Adnan, software engineer from Dhaka.', canonicalPath: '/about' });
  return <main id="main-content" className="about-page"><h1 className="about-page__title">About</h1><AboutSection /></main>;
};

export default AboutPage;
