"use server";

import { Resend } from 'resend';

// Only instantiate Resend if the API key is present
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const ALLOWED_CATEGORIES = new Set(['Bug', 'Payment', 'Feature', 'Other']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitTicket(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const username = String(formData.get('username') ?? '').trim();
  const rawCategory = String(formData.get('category') ?? 'Other').trim();
  const message = String(formData.get('message') ?? '').trim();

  if (!email || !message) {
    return { success: false, error: 'Email and message are required' };
  }

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { success: false, error: 'Please provide a valid email address' };
  }

  if (username.length > 64) {
    return { success: false, error: 'Username must be 64 characters or fewer' };
  }

  if (message.length < 5 || message.length > 2000) {
    return { success: false, error: 'Message must be between 5 and 2000 characters' };
  }

  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : 'Other';
  const subject = `[Support] ${category} - from ${username || email}`;
  const textBody = `
New support ticket submitted:

Category: ${category}
Email: ${email}
Instagram Username: ${username || 'N/A'}

Message:
${message}
  `;

  try {
    if (resend) {
      await resend.emails.send({
        from: 'Support Ticket <support@followins.app>',
        to: 'amatama.inc@gmail.com',
        replyTo: email,
        subject,
        text: textBody,
      });
      return { success: true };
    } else {
      console.log('--- MOCK EMAIL SEND ---');
      console.log('To: amatama.inc@gmail.com');
      console.log('Subject:', subject);
      console.log('Body:', textBody);
      console.log('-------------------------');
      console.log('Please set RESEND_API_KEY to send actual emails.');

      return { success: true, mock: true };
    }
  } catch (error) {
    console.error('Error submitting ticket:', error);
    return { success: false, error: 'Failed to submit the support ticket. Please try again later.' };
  }
}
