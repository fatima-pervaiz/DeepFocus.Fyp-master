import nodemailer from "nodemailer";

let transporter;

const normalizeAppPassword = (pass) => pass?.replace(/\s+/g, "") ?? "";

const getEmailConfig = () => {
  const config = {
    emailService: process.env.EMAIL_SERVICE?.trim(),
    emailUser: process.env.EMAIL_USER?.trim(),
    emailPass: normalizeAppPassword(process.env.EMAIL_PASS?.trim()),
    emailHost: process.env.EMAIL_HOST?.trim() || "smtp.gmail.com",
    emailPort: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT, 10) : 465,
    emailSecure: process.env.EMAIL_SECURE ? process.env.EMAIL_SECURE.toLowerCase() === "true" : true,
  };
  // Validate essential fields
  if (!config.emailUser || !config.emailPass) {
    console.warn(
      "[emailService] WARNING: EMAIL_USER and EMAIL_PASS must be set for SMTP authentication."
    );
  }
  return config;
};

const emailConfigured = () => {
  const { emailUser, emailPass } = getEmailConfig();
  // Ensure we have user and pass. If emailService is not set, we also need host and port.
  const config = getEmailConfig();
  if (config.emailService) {
    return Boolean(emailUser && emailPass);
  }
  return Boolean(emailUser && emailPass && config.emailHost && config.emailPort);
};

const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  if (!emailConfigured()) {
    // Prevent creating a transporter without proper credentials
    console.error(
      "[emailService] ERROR: Cannot create transporter – incomplete SMTP configuration."
    );
    return null;
  }

  const { emailService, emailUser, emailPass, emailHost, emailPort, emailSecure } = getEmailConfig();
  
  const transportConfig = {
    auth: { user: emailUser, pass: emailPass },
  };

  if (emailService) {
    transportConfig.service = emailService;
  } else {
    transportConfig.host = emailHost;
    transportConfig.port = emailPort;
    transportConfig.secure = emailSecure;
  }

  transporter = nodemailer.createTransport(transportConfig);

  transporter.verify()
    .then(() => console.log("[emailService] Email transporter verified and ready"))
    .catch((err) => console.error("[emailService] Email transporter verification failed:", err));

  return transporter;
};

/**
 * Send an email with OTP
 * @param {string} to - Recipient email
 * @param {string} otp - OTP code
 * @param {string} purpose - Purpose of OTP ("Verification" or "Reset Password")
 */
export const isEmailConfigured = () => emailConfigured();

export const sendOtpEmail = async (to, otp, purpose) => {
  if (!emailConfigured()) {
    console.error(
      "❌ Error sending OTP email: incomplete SMTP configuration. Set EMAIL_USER and EMAIL_PASS (Gmail App Password) in server/.env."
    );
    return false;
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.error("❌ Error: Transporter initialization failed due to missing credentials.");
    return false;
  }
  const { emailUser } = getEmailConfig();
  const mailOptions = {
    from: `"DeepFocus" <${emailUser}>`,
    to,
    subject: `DeepFocus - ${purpose} OTP Code`,
    // Plain text fallback
    text: `Your OTP code for ${purpose} is ${otp}. It is valid for 10 minutes. If you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: #ffffff; font-weight: bold; border-radius: 8px; font-size: 20px;">
            DeepFocus
          </div>
        </div>
        <h2 style="color: #1e293b; text-align: center; margin-bottom: 10px;">${purpose}</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6; text-align: center;">
          Here is your One-Time Password (OTP) for ${purpose.toLowerCase()}. This OTP is valid for 10 minutes.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="display: inline-block; font-size: 36px; font-weight: 800; letter-spacing: 6px; color: #2563eb; background-color: #eff6ff; padding: 12px 30px; border-radius: 12px; border: 1px dashed #bfdbfe;">
            ${otp}
          </span>
        </div>
        <p style="color: #64748b; font-size: 14px; text-align: center; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
          If you did not request this, please ignore this email.
        </p>
      </div>
    `,
    // Additional headers to improve deliverability
    headers: {
      "X-Priority": "3",
      "X-MSMail-Priority": "Normal",
      "X-Mailer": "NodeMailer",
      "Reply-To": emailUser,
    },
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️ Email sent successfully: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error("❌ Error sending OTP email:", error);
    // Return false when sending fails. In development you may want to mock this.
    return false;
  }
};
