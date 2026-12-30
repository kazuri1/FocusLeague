import nodemailer from 'nodemailer';
import { env } from './env.js';
import { HttpError } from './errors.js';

export interface Email {
  subject: string;
  text: string;
  html: string;
}

export async function sendEmail(to: string, email: Email): Promise<void> {
  const { smtp } = env;
  if (!smtp) throw new HttpError(503, 'Email is not set up on this server yet.');

  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    connectionTimeout: 10_000,
  });
  try {
    await transport.sendMail({ from: smtp.from, to, ...email });
  } catch (error) {
    console.error('Email could not be sent', error);
    throw new HttpError(502, 'The email could not be sent. Please try again later.');
  } finally {
    transport.close();
  }
}
