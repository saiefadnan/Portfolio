import ContactSection from '../components/sections/ContactSection';
import { useSEO } from '../utils/useSEO';

const ContactPage = () => {
  useSEO({ title: 'Contact', description: 'Contact Saief Md. Hossain Adnan about software engineering opportunities and projects.', canonicalPath: '/contact' });
  return <main id="main-content" className="contact-page"><ContactSection standalone /></main>;
};

export default ContactPage;
