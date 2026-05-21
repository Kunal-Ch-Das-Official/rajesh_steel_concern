import nodemailer from "nodemailer";

import envConfig from "../config/envConfig";

interface TypeWelcomeMailOptions {
  to: string;
  subject: string;
  html: any;
}
const sendWelcomeMail = async (
  options: TypeWelcomeMailOptions
): Promise<void> => {
  const transporter = nodemailer.createTransport({
    host: envConfig.SMTP_PROTOCOL,
    port: Number(envConfig.SMTP_PORT || 465),
    secure: true, // true for 465, false for other ports
    auth: {
      user: envConfig.SMTP_SENDER, // <-- your email address
      pass: envConfig.SMTP_PASS, // <-- the app password
    },
  });

  // Example send
  await transporter.sendMail({
    from: `"Rajesh Steel Concern" <${envConfig.SMTP_SENDER}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
  });
};

export default sendWelcomeMail;
