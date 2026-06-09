const nodemailer = require('nodemailer');

const sendCredentialsEmail = async (toEmail, name, voterId, secretKey) => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, '') : '';

  if (!emailUser || !emailPass || emailUser === 'your-email@gmail.com') {
    console.warn('Mailer Warning: EMAIL_USER or EMAIL_PASS not configured properly. Skipping real email sending.');
    return false;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  const mailOptions = {
    from: `"VoteSecure" <${emailUser}>`,
    to: toEmail,
    subject: '🔑 Your Secure Voter Credentials - VoteSecure',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0d1117; color: #c9d1d9; padding: 40px 20px; border-radius: 12px; max-width: 600px; margin: 0 auto; border: 1px solid #30363d;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #58a6ff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: 1px;">VoteSecure</h1>
          <p style="color: #8b949e; font-size: 14px; margin-top: 5px;">Blockchain-Based Decentralized Voting System</p>
        </div>
        
        <div style="background-color: #161b22; border: 1px solid #30363d; border-radius: 8px; padding: 24px; margin-bottom: 30px;">
          <p style="font-size: 16px; line-height: 1.6; margin-top: 0; color: #f0f6fc;">Hello <strong>${name}</strong>,</p>
          <p style="font-size: 14px; line-height: 1.6; color: #c9d1d9;">
            Your registration request has been processed successfully. To access the decentralized voting platform and sign your ballot on the blockchain, please use the secure credentials generated for you below.
          </p>
          
          <div style="margin: 25px 0; padding: 20px; background-color: rgba(88, 166, 255, 0.05); border: 1px dashed #58a6ff; border-radius: 6px;">
            <div style="margin-bottom: 15px;">
              <span style="display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #8b949e; margin-bottom: 4px;">Voter ID / User ID</span>
              <strong style="font-family: monospace; font-size: 18px; color: #58a6ff; letter-spacing: 0.5px;">${voterId}</strong>
            </div>
            <div>
              <span style="display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #8b949e; margin-bottom: 4px;">Secret Passkey (AES-256 Encrypted)</span>
              <strong style="font-family: monospace; font-size: 16px; color: #ff7b72; letter-spacing: 0.5px;">${secretKey}</strong>
            </div>
          </div>
          
          <p style="font-size: 13px; line-height: 1.5; color: #ff7b72; margin-bottom: 0; font-weight: 600;">
            ⚠️ CRITICAL SECURITY WARNING:<br/>
            Never share your Secret Passkey with anyone. It is used to generate your cryptographic signature and verify your identity on-chain. If lost or shared, your voting capability may be compromised.
          </p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h3 style="color: #f0f6fc; font-size: 15px; margin-bottom: 10px;">Next Steps to Cast Your Vote:</h3>
          <ol style="font-size: 14px; line-height: 1.8; color: #8b949e; padding-left: 20px; margin: 0;">
            <li>Navigate to the login screen and sign in with your email, password, and the <strong>Voter ID</strong> above.</li>
            <li>Connect your <strong>MetaMask browser extension wallet</strong> when prompted.</li>
            <li>Authorize the transaction signature using your <strong>Secret Passkey</strong> to register your wallet identity securely.</li>
            <li>Proceed to the Voting Dashboard to cast your ballot.</li>
          </ol>
        </div>
        
        <hr style="border: 0; border-top: 1px solid #21262d; margin: 30px 0;" />
        
        <div style="text-align: center; font-size: 12px; color: #8b949e; line-height: 1.5;">
          <p style="margin: 0;">This is an automated security transmission from the VoteSecure Identity Node.</p>
          <p style="margin: 5px 0 0 0;">Secured by Ethereum Smart Contracts · Hosted on IPFS Node</p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[MAILER] Credentials email successfully sent to ${toEmail}. MessageId: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('[MAILER ERROR] Failed to send credentials email:', error);
    return false;
  }
};

const sendWelcomeBackEmail = async (toEmail, name, voterId) => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, '') : '';

  if (!emailUser || !emailPass || emailUser === 'your-email@gmail.com') {
    console.warn('Mailer Warning: EMAIL_USER or EMAIL_PASS not configured properly. Skipping welcome back email.');
    return false;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  const mailOptions = {
    from: `"VoteSecure" <${emailUser}>`,
    to: toEmail,
    subject: '🔔 Successful Sign-In Alert - VoteSecure',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0d1117; color: #c9d1d9; padding: 40px 20px; border-radius: 12px; max-width: 600px; margin: 0 auto; border: 1px solid #30363d;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #58a6ff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: 1px;">VoteSecure</h1>
          <p style="color: #8b949e; font-size: 14px; margin-top: 5px;">Blockchain-Based Decentralized Voting System</p>
        </div>
        
        <div style="background-color: #161b22; border: 1px solid #30363d; border-radius: 8px; padding: 24px; margin-bottom: 30px;">
          <p style="font-size: 16px; line-height: 1.6; margin-top: 0; color: #f0f6fc;">Welcome back, <strong>${name}</strong>!</p>
          <p style="font-size: 14px; line-height: 1.6; color: #c9d1d9;">
            This is a security notification to confirm that you have successfully logged in to your **VoteSecure** account.
          </p>
          
          <div style="margin: 20px 0; padding: 15px; background-color: rgba(56, 139, 253, 0.05); border: 1px solid #388bfd; border-radius: 6px; font-size: 13px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="color: #8b949e; padding: 4px 0; width: 100px;"><strong>Voter ID:</strong></td>
                <td style="color: #f0f6fc; font-family: monospace; font-size: 14px;">${voterId}</td>
              </tr>
              <tr>
                <td style="color: #8b949e; padding: 4px 0;"><strong>Sign-In Time:</strong></td>
                <td style="color: #f0f6fc;">${new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })} (IST)</td>
              </tr>
              <tr>
                <td style="color: #8b949e; padding: 4px 0;"><strong>Status:</strong></td>
                <td style="color: #3fb950; font-weight: bold;">Verified Identity</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 13px; line-height: 1.5; color: #8b949e; margin-bottom: 0;">
            If this login was you, no action is needed. If you did not authorize this login, please contact the network administrator immediately.
          </p>
        </div>
        
        <hr style="border: 0; border-top: 1px solid #21262d; margin: 30px 0;" />
        
        <div style="text-align: center; font-size: 12px; color: #8b949e; line-height: 1.5;">
          <p style="margin: 0;">This is an automated security transmission from the VoteSecure Identity Node.</p>
          <p style="margin: 5px 0 0 0;">Secured by Ethereum Smart Contracts · Hosted on IPFS Node</p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[MAILER] Welcome back email successfully sent to ${toEmail}. MessageId: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('[MAILER ERROR] Failed to send welcome back email:', error);
    return false;
  }
};

module.exports = { sendCredentialsEmail, sendWelcomeBackEmail };
