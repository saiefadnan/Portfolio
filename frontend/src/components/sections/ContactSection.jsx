import { useState } from 'react';
import { FiGithub, FiLinkedin, FiMail, FiSend, FiLoader } from 'react-icons/fi';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { personal } from '../../data/personal';
import { audioEngine } from '../../utils/audioEngine';
import ScrambleText from '../ui/ScrambleText';
import './ContactSection.css';

const INITIAL_FORM = { name: '', email: '', subject: '', message: '' };
const projectTypes = ['Website', 'Web App', 'E-commerce', '3D / WebGL', 'Other'];
const budgetRanges = ['< $2k', '$2k – $5k', '$5k – $10k', '$10k+'];

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const ContactSection = ({ standalone = false }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [budget, setBudget] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (!form.name.trim()) {
      toast.error('Please enter your name.');
      return;
    }
    if (!form.email.trim() || !isValidEmail(form.email)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (!form.subject.trim()) {
      toast.error(standalone ? 'Please choose a project type.' : 'Please enter a subject.');
      return;
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      toast.error('Please enter a message (at least 10 characters).');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/sendEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          text: `${standalone && budget ? `Budget: ${budget}\n\n` : ''}${form.message.trim()}`,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Message sent! I\'ll get back to you soon.');
        setForm(INITIAL_FORM);
        setBudget('');
      } else {
        toast.error('Something went wrong. Please try emailing directly.');
      }
    } catch {
      toast.error('Failed to send — please email me directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`contact${standalone ? ' contact--page' : ''}`} id="contact" aria-labelledby="contact-heading">
      <div className="contact__inner">
        <div className="contact__left">
          <div className="contact__label" aria-hidden="true">{standalone ? '[ TRANSMISSION FORM ]' : 'Contact'}</div>
          {standalone ? (
            <h1 className="contact__heading" id="contact-heading"><ScrambleText text="Send a message" duration={440} /></h1>
          ) : (
            <h2 className="contact__heading" id="contact-heading">Have a project or opportunity in mind?</h2>
          )}
          <p className="contact__subheading">
            {standalone ? 'Tell me about your project — what you want to build, your timeline, and anything else I should know. I usually reply within 24 hours.' : "I'm open to full-time software engineering roles and interesting freelance projects. Let's talk."}
          </p>

          <div className="contact__direct" aria-label="Direct contact options">
            <a
              href={`mailto:${personal.email}`}
              className="contact__direct-link"
            >
              <FiMail size={16} aria-hidden="true" />
              {personal.email}
            </a>
            <a
              href={personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="contact__direct-link"
            >
              <FiLinkedin size={16} aria-hidden="true" />
              LinkedIn
            </a>
            <a
              href={personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="contact__direct-link"
            >
              <FiGithub size={16} aria-hidden="true" />
              GitHub
            </a>
          </div>

          <p className="contact__response-note">
            I typically respond within 24–48 hours.
          </p>
        </div>

        <div className="contact__right">
          <form
            className="contact__form"
            onSubmit={handleSubmit}
            noValidate
            aria-label="Contact form"
          >
            <div className="contact__form-row">
              <div className="contact__field">
                <label htmlFor="contact-name" className="contact__label">
                  {standalone ? '01  YOUR NAME' : 'Your name'} <span className="contact__required" aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  className="contact__input"
                  placeholder={standalone ? 'Jane Doe' : 'Saief Adnan'}
                  value={form.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  aria-required="true"
                />
              </div>

              <div className="contact__field">
                <label htmlFor="contact-email" className="contact__label">
                  {standalone ? '02  EMAIL ADDRESS' : 'Email address'} <span className="contact__required" aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  className="contact__input"
                  placeholder={standalone ? 'jane@company.com' : 'you@example.com'}
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  aria-required="true"
                />
              </div>
            </div>

            {standalone ? (
              <>
                <fieldset className="contact__field contact__choices">
                  <legend className="contact__label">03&nbsp; PROJECT TYPE <span className="contact__required" aria-hidden="true">*</span></legend>
                  <div>{projectTypes.map((type, index) => <button key={type} type="button" className={form.subject === type ? 'is-selected' : ''} aria-pressed={form.subject === type} onClick={() => { audioEngine.playClick(); setForm((prev) => ({ ...prev, subject: type })); }}><small>0{index}</small>{type}</button>)}</div>
                </fieldset>
                <fieldset className="contact__field contact__choices">
                  <legend className="contact__label">04&nbsp; BUDGET</legend>
                  <div>{budgetRanges.map((range) => <button key={range} type="button" className={budget === range ? 'is-selected' : ''} aria-pressed={budget === range} onClick={() => { audioEngine.playClick(); setBudget(range); }}>{range}</button>)}</div>
                </fieldset>
              </>
            ) : (
              <div className="contact__field">
                <label htmlFor="contact-subject" className="contact__label">Subject <span className="contact__required" aria-hidden="true">*</span></label>
                <input id="contact-subject" name="subject" type="text" className="contact__input" placeholder="Job opportunity / Project inquiry / ..." value={form.subject} onChange={handleChange} required aria-required="true" />
              </div>
            )}

            <div className="contact__field">
                <label htmlFor="contact-message" className="contact__label">
                {standalone ? '05  MESSAGE' : 'Message'} <span className="contact__required" aria-hidden="true">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                className="contact__textarea"
                placeholder="Tell me about the project or opportunity..."
                value={form.message}
                onChange={handleChange}
                maxLength={2000}
                required
                rows={6}
                aria-required="true"
              />
              {standalone && (
                <div className="contact__char-count" aria-live="polite">
                  {form.message.length} / 2000
                </div>
              )}
            </div>

            <button
              type="submit"
              className={`contact__submit${loading ? ' contact__submit--loading' : ''}`}
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <FiLoader className="contact__spinner" size={16} aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <FiSend size={16} aria-hidden="true" />
                  Send message
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
      />
    </section>
  );
};

export default ContactSection;
