import { Resend } from 'resend';
import { env } from '@/env';
import { emailDeliveryMode, emailFrom } from './config';
import type { EmailMessage } from './templates';

let resend: Resend | undefined;

// Reserved test domains (RFC 2606) used by seeded and demo accounts. Sending
// to them only produces bounces, which hurt the sender domain's reputation.
const undeliverableDomain =
  /@(?:[^@]+\.)?(?:example\.(?:com|org|net)|example|invalid|test|localhost)$/i;

export function isUndeliverable(address: string) {
  return undeliverableDomain.test(address.trim());
}

export async function sendEmail(message: EmailMessage) {
  if (isUndeliverable(message.to)) {
    console.info(`[email] skipped reserved address ${message.to}`);
    return;
  }

  if (emailDeliveryMode() === 'log') {
    console.info(
      `[email] to=${message.to} subject="${message.subject}"\n${message.text}`,
    );
    return;
  }

  resend ??= new Resend(env.RESEND_API_KEY);

  const { error } = await resend.emails.send({
    from: emailFrom(),
    to: message.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });

  if (error) {
    throw new Error(
      `Resend failed to send "${message.subject}": ${error.message}`,
    );
  }
}
