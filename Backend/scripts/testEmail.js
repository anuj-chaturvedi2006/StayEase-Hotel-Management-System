require("dotenv").config();

const sendEmail = require("../services/emailService");

const testEmail = async () => {
  try {
    await sendEmail({
      to: process.env.SMTP_EMAIL,
      subject: "StayEase Email Test",
      html: `
        <h2>Welcome to StayEase!</h2>
        <p>Gmail SMTP is working successfully.</p>
        <p>Your email service is ready.</p>
      `,
    });

    console.log("Test email sent successfully!");
  } catch (error) {
    console.error("Test failed:", error.message);
  }
};

testEmail();