
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async ({ to, subject, html }) => {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: [to],
      subject,
      html,
    });

    if (error) {
      console.error("Resend Error:", error);
      throw new Error("Unable to send email");
    }

    return data;
  } catch (error) {
    console.error("Email Sending Error:", error.message);
    throw new Error("Unable to send email");
  }
};

module.exports = sendEmail;
