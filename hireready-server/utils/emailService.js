const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Graceful fallback if email credentials are not set
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('⚠️ EMAIL_USER and EMAIL_PASS environment variables are not set. Logging email to console:');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Message: ${options.message || options.html}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"HireReady Career Platform" <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message || '',
    html: options.html || '',
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
