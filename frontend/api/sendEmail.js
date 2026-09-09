import nodemailer from 'nodemailer';

/**
 * Vercel serverless function — handles contact form email sending.
 * Credentials are read from server-side Vercel environment variables:
 *   EMAIL    — the Gmail address to send from/to
 *   PASSWORD — the Gmail app password (NOT account password)
 *
 * Set these in: Vercel Dashboard > Project > Settings > Environment Variables
 */
export default async function handler(req, res) {
  // Only POST allowed
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { name, email, subject, text } = req.body ?? {};

  // Server-side validation
  if (!name || typeof name !== 'string' || name.trim().length < 1) {
    return res.status(400).json({ success: false, error: 'Name is required' });
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Valid email is required' });
  }
  if (!subject || typeof subject !== 'string' || subject.trim().length < 1) {
    return res.status(400).json({ success: false, error: 'Subject is required' });
  }
  if (!text || typeof text !== 'string' || text.trim().length < 10) {
    return res.status(400).json({ success: false, error: 'Message must be at least 10 characters' });
  }

  // Sanitize inputs (trim whitespace)
  const safeName    = name.trim().slice(0, 100);
  const safeEmail   = email.trim().slice(0, 200);
  const safeSubject = subject.trim().slice(0, 200);
  const safeText    = text.trim().slice(0, 5000);

  const { EMAIL, PASSWORD } = process.env;

  if (!EMAIL || !PASSWORD) {
    console.error('Missing EMAIL or PASSWORD environment variables');
    return res.status(500).json({ success: false, error: 'Server configuration error' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: EMAIL, pass: PASSWORD },
    });

    const info = await transporter.sendMail({
      from: `"${safeName}" <${safeEmail}>`,
      replyTo: safeEmail,
      to: EMAIL,
      subject: `[Portfolio] ${safeSubject}`,
      text: `${safeText}\n\n---\nFrom: ${safeName} <${safeEmail}>`,
    });

    // Basic rate-limit headers (informational; real rate limiting needs Redis/KV)
    res.setHeader('X-RateLimit-Policy', '10 requests per hour per IP recommended');

    return res.status(200).json({ success: true, id: info.messageId });
  } catch (err) {
    // Don't leak internal error details to client
    console.error('Email send error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to send email' });
  }
}
