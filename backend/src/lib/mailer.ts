import nodemailer from 'nodemailer';

export async function sendPasswordResetEmail(to: string, otp: string): Promise<void> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST ?? 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT ?? 587);
  const from = process.env.SMTP_FROM ?? user ?? 'noreply@eventra.local';

  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n[EVENTRA PASSWORD RESET OTP] Email: ${to} | OTP: ${otp}\n`);
  }

  if (!user || !pass) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject: 'EVENTRA — Password Reset Code',
    text: `Your EVENTRA password reset code is: ${otp}\n\nThis code expires in 10 minutes.`,
  });
}
