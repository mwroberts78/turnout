import { afterEach, describe, expect, it, vi } from 'vitest';
import { emailDeliveryMode } from '@/lib/email/config';
import { isUndeliverable, sendEmail } from '@/lib/email/send';

const resendSend = vi.hoisted(() => vi.fn());

vi.mock('resend', () => ({
  Resend: class {
    emails = { send: resendSend };
  },
}));

vi.mock('@/lib/email/config', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/email/config')>()),
  emailDeliveryMode: vi.fn(),
}));

const message = {
  to: 'avery@turnout-demo.dev',
  subject: 'Hello',
  html: '<p>Hi</p>',
  text: 'Hi',
};

describe('sendEmail', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('only logs in log mode', async () => {
    vi.mocked(emailDeliveryMode).mockReturnValue('log');
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    await sendEmail(message);

    expect(resendSend).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      expect.stringContaining('to=avery@turnout-demo.dev subject="Hello"'),
    );
  });

  it('sends through Resend from the app sender', async () => {
    vi.mocked(emailDeliveryMode).mockReturnValue('resend');
    resendSend.mockResolvedValue({ data: { id: 'email_1' }, error: null });

    await sendEmail(message);

    expect(resendSend).toHaveBeenCalledWith({
      from: 'Turnout <no-reply@mail.roberts-lab.dev>',
      ...message,
    });
  });

  it('throws when Resend reports an error', async () => {
    vi.mocked(emailDeliveryMode).mockReturnValue('resend');
    resendSend.mockResolvedValue({
      data: null,
      error: { message: 'Invalid recipient' },
    });

    await expect(sendEmail(message)).rejects.toThrow('Invalid recipient');
  });

  it('never sends to reserved test domains, even in resend mode', async () => {
    vi.mocked(emailDeliveryMode).mockReturnValue('resend');
    vi.spyOn(console, 'info').mockImplementation(() => {});

    await sendEmail({ ...message, to: 'jordan.alvarez@example.com' });

    expect(resendSend).not.toHaveBeenCalled();
  });
});

describe('isUndeliverable', () => {
  it('matches reserved test domains and their subdomains', () => {
    for (const address of [
      'a@example.com',
      'a@mail.example.org',
      'a@demo.invalid',
      'a@site.test',
      'A@EXAMPLE.NET',
    ]) {
      expect(isUndeliverable(address)).toBe(true);
    }
  });

  it('allows real domains, including ones that merely contain "example"', () => {
    for (const address of [
      'a@gmail.com',
      'a+demo@gmail.com',
      'a@myexample.com',
      'a@example.company',
    ]) {
      expect(isUndeliverable(address)).toBe(false);
    }
  });
});
