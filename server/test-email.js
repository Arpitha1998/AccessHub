import "dotenv/config";
import { sendEmail } from "./src/config/email.js";

const testEmail = async () => {
  try {
    const recipient = process.env.SMTP_USER;

    const result = await sendEmail({
      to: recipient,
      subject: "Axis Hub - Test Email",
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Axis Hub Email Configuration Successful!</h2>
          <p>This is a test email from your Axis Hub application.</p>
          <p>Your Nodemailer and Gmail SMTP integration is working.</p>
          <p>You can now proceed with implementing email verification.</p>
          <br />
          <strong>Axis Hub Team</strong>
        </div>
      `,
    });

    console.log("Test email sent successfully!");
    console.log("Recipient:", recipient);
    console.log("Message ID:", result.messageId);
  } catch (error) {
    console.error("Failed to send test email:");
    console.error(error);
    process.exitCode = 1;
  }
};

testEmail();