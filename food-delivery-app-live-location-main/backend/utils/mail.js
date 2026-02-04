import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

// Validate email configuration
const validateEmailConfig = () => {
  if (!process.env.EMAIL || !process.env.PASS) {
    console.warn('⚠️ Warning: EMAIL or PASS environment variables are not set. Email functionality will not work properly.');
    console.warn('Please set EMAIL (your email address) and PASS (your app password) in your .env file');
    return false;
  }
  
  // Check if using Gmail and warn about App Password requirement
  const emailService = (process.env.EMAIL_SERVICE || 'gmail').toLowerCase();
  const emailHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
  
  if (emailService === 'gmail' || emailHost.includes('gmail')) {
    console.info('💡 Note: For Gmail, make sure to use App Password instead of your regular password');
    console.info('Visit: https://myaccount.google.com/apppasswords to generate one');
  }
  
  return true;
};

validateEmailConfig();

// Create transporter with improved configuration
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASS,
  },
  // Add connection timeout and other options for better reliability
  connectionTimeout: 60000, // 60 seconds
  greetingTimeout: 30000, // 30 seconds
  socketTimeout: 60000, // 60 seconds
  tls: {
    rejectUnauthorized: false,
    // Add minimum TLS version for better compatibility
    minVersion: 'TLSv1.2'
  }
});

// Alternative transporter configuration for backup
const backupTransporter = validateEmailConfig() ? nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASS,
  },
  port: 587,
  secure: false,
  connectionTimeout: 60000,
  greetingTimeout: 30000,
  socketTimeout: 60000,
  tls: {
    rejectUnauthorized: false,
    minVersion: 'TLSv1.2'
  }
}) : null;

// Verify backup transporter configuration (non-blocking)
if (validateEmailConfig() && backupTransporter) {
  backupTransporter.verify((error, success) => {
    if (error) {
      console.warn('Backup email transporter configuration warning:', error.message);
    } else {
      console.log('Backup email transporter is ready to send messages');
    }
  });
} else {
  console.log('Backup email transporter skipped due to missing configuration');
}

// Verify transporter configuration (non-blocking)
if (validateEmailConfig()) {
  transporter.verify((error, success) => {
    if (error) {
      console.warn('Email transporter configuration warning:', error.message);
    } else {
      console.log('Email transporter is ready to send messages');
    }
  });
} else {
  console.log('Email transporter skipped due to missing configuration');
}

// Common email styles and header
const getEmailTemplate = (title, userName, content, footerText = '') => {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
          * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
          }
          body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f7f9fc;
          }
          .email-container {
              max-width: 600px;
              margin: 0 auto;
              background: #ffffff;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
          }
          .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 40px 30px;
              text-align: center;
              color: white;
          }
          .logo {
              font-size: 32px;
              font-weight: bold;
              margin-bottom: 10px;
              color: white;
          }
          .greeting {
              font-size: 24px;
              margin-top: 10px;
              color: white;
          }
          .content {
              padding: 40px 30px;
          }
          .otp-box {
              background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
              color: white;
              font-size: 48px;
              font-weight: bold;
              text-align: center;
              padding: 25px;
              margin: 30px 0;
              border-radius: 12px;
              letter-spacing: 8px;
              box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
          }
          .message-box {
              background: #f8f9fa;
              padding: 25px;
              border-radius: 12px;
              border-left: 5px solid #667eea;
              margin: 25px 0;
          }
          .info-box {
              background: #e3f2fd;
              padding: 20px;
              border-radius: 10px;
              margin: 20px 0;
              border: 1px solid #bbdefb;
          }
          .footer {
              text-align: center;
              padding: 30px;
              background: #f8f9fa;
              color: #666;
              border-top: 1px solid #eee;
          }
          .btn {
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              text-decoration: none;
              padding: 14px 32px;
              border-radius: 50px;
              font-weight: 600;
              margin: 20px 0;
              box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
          }
          .expiry-note {
              color: #e74c3c;
              font-weight: bold;
              margin: 15px 0;
          }
          .company-info {
              text-align: center;
              margin-top: 20px;
              color: #777;
              font-size: 14px;
          }
          .highlight {
              color: #667eea;
              font-weight: bold;
          }
          .status-badge {
              display: inline-block;
              padding: 8px 16px;
              border-radius: 20px;
              font-weight: bold;
              margin: 10px 0;
          }
          .status-pending { background: #fff3cd; color: #856404; }
          .status-preparing { background: #cce5ff; color: #004085; }
          .status-delivering { background: #d4edda; color: #155724; }
          .status-delivered { background: #d1ecf1; color: #0c5460; }
          .status-cancelled { background: #f8d7da; color: #721c24; }
      </style>
  </head>
  <body>
      <div class="email-container">
          <div class="header">
              <div class="logo">🍽️ FoodExpress</div>
              <h1>${title}</h1>
              ${userName ? `<div class="greeting">Hi ${userName},</div>` : ''}
          </div>
          
          <div class="content">
              ${content}
          </div>
          
          <div class="footer">
              <p>${footerText || 'Thank you for choosing our service!'}</p>
              <p class="company-info">
                  © ${new Date().getFullYear()} FoodExpress. All rights reserved.<br>
                  Need help? Contact us at support@foodexpress.com
              </p>
          </div>
      </div>
  </body>
  </html>`;
};

export const sendOtpMail = async (to, otp, userName = '') => {
    if (!to) {
        throw new Error('Recipient email is required');
    }
    
    const content = `
        <div class="message-box">
            <p>We received a request to reset your password. Please use the OTP below to verify your identity and create a new password.</p>
        </div>
        
        <div class="otp-box">
            ${otp}
        </div>
        
        <div class="expiry-note">
            ⏰ This OTP will expire in 5 minutes
        </div>
        
        <div class="info-box">
            <p><strong>🔒 Security Tips:</strong></p>
            <ul style="margin-left: 20px; margin-top: 10px;">
                <li>Never share your OTP with anyone</li>
                <li>Create a strong password with mix of letters, numbers & symbols</li>
                <li>If you didn't request this, please ignore this email</li>
            </ul>
        </div>
        
        <div style="text-align: center;">
            <p>Need help? Our support team is always ready to assist you.</p>
        </div>
    `;
    
    const html = getEmailTemplate(
        "Reset Your Password",
        userName,
        content,
        "For security reasons, do not share this OTP with anyone."
    );
    
    // Function to attempt sending email with retry logic
    const sendEmailWithRetry = async (transporterToUse, attempts = 3) => {
        if (!transporterToUse) {
            throw new Error('Email transporter is not properly configured');
        }
        
        for (let i = 0; i < attempts; i++) {
            try {
                const info = await transporterToUse.sendMail({
                    from: `"FoodExpress" <${process.env.EMAIL}>`,
                    to,
                    subject: `🔐 Password Reset OTP - FoodExpress`,
                    html
                });
                
                if (info && info.accepted) {
                    return info;
                }
            } catch (error) {
                console.error(`Attempt ${i + 1} failed to send OTP email:`, error.message);
                if (i === attempts - 1) throw error; // Throw error if all attempts failed
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between retries
            }
        }
    };
    
    let info;
    try {
        // Try primary transporter first
        info = await sendEmailWithRetry(transporter);
    } catch (primaryError) {
        console.warn('Primary transporter failed, trying backup transporter...');
        if (backupTransporter) {
            try {
                // Try backup transporter
                info = await sendEmailWithRetry(backupTransporter);
            } catch (backupError) {
                // Both transporters failed, log the errors but don't crash the app
                console.error('Both email transporters failed:', {
                    primaryError: primaryError.message,
                    backupError: backupError.message
                });
                // In production, you might want to continue without sending the email
                // rather than crashing the application
                return null; // Return null to indicate email wasn't sent
            }
        } else {
            console.warn('Backup transporter not available, using primary transporter only');
            console.error('Primary transporter failed:', primaryError.message);
            // Don't crash the app if email sending fails
            return null; // Return null to indicate email wasn't sent
        }
    }

    console.log('Password reset OTP email sent to:', to);
}

export const sendDeliveryOtpMail = async (user, otp) => {
    if (!user || !user.email) {
        throw new Error('User email is required');
    }
    
    const content = `
        <div class="message-box">
            <p>Your order is out for delivery! Please provide the following OTP to the delivery person to complete your order.</p>
        </div>
        
        <div class="otp-box">
            ${otp}
        </div>
        
        <div class="expiry-note">
            ⏰ This OTP will expire in 5 minutes
        </div>
        
        <div class="info-box">
            <p><strong>📦 Delivery Instructions:</strong></p>
            <ul style="margin-left: 20px; margin-top: 10px;">
                <li>Share this OTP only with the verified delivery person</li>
                <li>Verify the delivery person's identity before sharing OTP</li>
                <li>Check your order items before accepting delivery</li>
                <li>Contact support immediately if anything seems suspicious</li>
            </ul>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
            <p>Your food is on its way! 🚚</p>
        </div>
    `;
    
    const html = getEmailTemplate(
        "Delivery OTP - Order Verification",
        user.name,
        content,
        "Your satisfaction is our priority. Enjoy your meal!"
    );
    
    // Function to attempt sending email with retry logic
    const sendEmailWithRetry = async (transporterToUse, attempts = 3) => {
        if (!transporterToUse) {
            throw new Error('Email transporter is not properly configured');
        }
        
        for (let i = 0; i < attempts; i++) {
            try {
                const info = await transporterToUse.sendMail({
                    from: `"FoodExpress Delivery" <${process.env.EMAIL}>`,
                    to: user.email,
                    subject: `🚚 Delivery OTP for Your FoodExpress Order`,
                    html
                });
                
                if (info && info.accepted) {
                    return info;
                }
            } catch (error) {
                console.error(`Attempt ${i + 1} failed to send delivery OTP email:`, error.message);
                if (i === attempts - 1) throw error; // Throw error if all attempts failed
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between retries
            }
        }
    };
    
    let info;
    try {
        // Try primary transporter first
        info = await sendEmailWithRetry(transporter);
    } catch (primaryError) {
        console.warn('Primary transporter failed, trying backup transporter...');
        try {
            // Try backup transporter
            info = await sendEmailWithRetry(backupTransporter);
        } catch (backupError) {
            // Both transporters failed, log the errors but don't crash the app
            console.error('Both email transporters failed:', {
                primaryError: primaryError.message,
                backupError: backupError.message
            });
            // In production, you might want to continue without sending the email
            // rather than crashing the application
            return null; // Return null to indicate email wasn't sent
        }
    }
    
    console.log('Delivery OTP email sent to:', user.email);
}

export const sendOrderStatusMail = async (user, orderId, status) => {
    if (!user || !user.email) {
        throw new Error('User email is required');
    }
    
    const statusConfig = {
        'pending': {
            title: 'Order Received',
            message: `We've received your order #${orderId} and it's now being processed by our kitchen.`,
            badge: 'status-pending',
            badgeText: 'ORDER RECEIVED'
        },
        'preparing': {
            title: 'Cooking in Progress',
            message: `Chefs are preparing your delicious meal for order #${orderId}.`,
            badge: 'status-preparing',
            badgeText: 'PREPARING'
        },
        'out for delivery': {
            title: 'On Its Way to You',
            message: `Great news! Your order #${orderId} is out for delivery and will reach you shortly.`,
            badge: 'status-delivering',
            badgeText: 'OUT FOR DELIVERY'
        },
        'delivered': {
            title: 'Order Delivered Successfully',
            message: `Your order #${orderId} has been delivered. We hope you enjoy every bite!`,
            badge: 'status-delivered',
            badgeText: 'DELIVERED'
        },
        'cancelled': {
            title: 'Order Cancelled',
            message: `Your order #${orderId} has been cancelled as per your request.`,
            badge: 'status-cancelled',
            badgeText: 'CANCELLED'
        }
    };
    
    const config = statusConfig[status] || {
        title: 'Order Status Update',
        message: `Your order #${orderId} status is now ${status}.`,
        badge: 'status-pending',
        badgeText: status.toUpperCase()
    };
    
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div class="status-badge ${config.badge}">
                ${config.badgeText}
            </div>
            <h2 style="color: #333; margin: 20px 0;">${config.title}</h2>
        </div>
        
        <div class="message-box">
            <p>${config.message}</p>
            <p style="margin-top: 15px;"><strong>Order ID:</strong> <span class="highlight">#${orderId}</span></p>
            <p><strong>Status Update:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        ${status === 'out for delivery' ? `
            <div class="info-box">
                <p><strong>🚚 Delivery Update:</strong></p>
                <p>Your delivery partner will contact you shortly. Please keep your phone accessible.</p>
            </div>
        ` : ''}
        
        ${status === 'delivered' ? `
            <div style="text-align: center; margin: 30px 0;">
                <p style="font-size: 18px; color: #27ae60;">🎉 Enjoy your meal!</p>
                <p>We hope you love your food as much as we loved preparing it for you.</p>
            </div>
        ` : ''}
        
        <div style="text-align: center; margin-top: 30px;">
            <p>Track your order in real-time through our app.</p>
        </div>
    `;
    
    const html = getEmailTemplate(
        config.title,
        user.name,
        content,
        "Thank you for choosing FoodExpress!"
    );
    
    // Function to attempt sending email with retry logic
    const sendEmailWithRetry = async (transporterToUse, attempts = 3) => {
        if (!transporterToUse) {
            throw new Error('Email transporter is not properly configured');
        }
        
        for (let i = 0; i < attempts; i++) {
            try {
                const info = await transporterToUse.sendMail({
                    from: `"FoodExpress Order Updates" <${process.env.EMAIL}>`,
                    to: user.email,
                    subject: `📦 ${config.title} - Order #${orderId}`,
                    html
                });
                
                if (info && info.accepted) {
                    return info;
                }
            } catch (error) {
                console.error(`Attempt ${i + 1} failed to send order status email:`, error.message);
                if (i === attempts - 1) throw error; // Throw error if all attempts failed
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between retries
            }
        }
    };
    
    let info;
    try {
        // Try primary transporter first
        info = await sendEmailWithRetry(transporter);
    } catch (primaryError) {
        console.warn('Primary transporter failed, trying backup transporter...');
        if (backupTransporter) {
            try {
                // Try backup transporter
                info = await sendEmailWithRetry(backupTransporter);
            } catch (backupError) {
                // Both transporters failed, log the errors but don't crash the app
                console.error('Both email transporters failed:', {
                    primaryError: primaryError.message,
                    backupError: backupError.message
                });
                // In production, you might want to continue without sending the email
                // rather than crashing the application
                return null; // Return null to indicate email wasn't sent
            }
        } else {
            console.warn('Backup transporter not available, using primary transporter only');
            console.error('Primary transporter failed:', primaryError.message);
            // Don't crash the app if email sending fails
            return null; // Return null to indicate email wasn't sent
        }
    }
    
    console.log('Order status email sent to:', user.email, 'for order:', orderId);
};

export const sendWelcomeMail = async (user) => {
    if (!user || !user.email) {
        throw new Error('User email is required');
    }
    
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #333;">Welcome to FoodExpress Family! 🎉</h2>
            <p>We're thrilled to have you onboard. Get ready for a delicious journey!</p>
        </div>
        
        <div class="message-box">
            <p><strong>Here's what you can do with your new account:</strong></p>
            <ul style="margin-left: 20px; margin-top: 15px;">
                <li>🍕 Browse from 100+ restaurants</li>
                <li>🚚 Enjoy fast delivery in 30 minutes or less</li>
                <li>⭐ Rate your favorite dishes</li>
                <li>💝 Get exclusive member-only offers</li>
                <li>📱 Track orders in real-time</li>
            </ul>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
            <a href="#" class="btn">Start Ordering Now</a>
        </div>
        
        <div class="info-box">
            <p><strong>🎁 Special Welcome Gift:</strong></p>
            <p>Use code <span class="highlight">WELCOME50</span> on your first order to get 50% OFF up to ₹200!</p>
            <p style="margin-top: 10px; font-size: 14px;">Valid for first order only. Expires in 7 days.</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
            <p>Download our app for better experience:</p>
            <div style="margin: 20px 0;">
                <a href="#" style="margin: 0 10px;">
                    <img src="https://img.icons8.com/color/48/000000/google-play.png" alt="Google Play" width="48">
                </a>
                <a href="#" style="margin: 0 10px;">
                    <img src="https://img.icons8.com/color/48/000000/apple-app-store.png" alt="App Store" width="48">
                </a>
            </div>
        </div>
    `;
    
    const html = getEmailTemplate(
        "Welcome to FoodExpress!",
        user.name,
        content,
        "Hungry? We're just a tap away!"
    );
    
    // Function to attempt sending email with retry logic
    const sendEmailWithRetry = async (transporterToUse, attempts = 3) => {
        if (!transporterToUse) {
            throw new Error('Email transporter is not properly configured');
        }
        
        for (let i = 0; i < attempts; i++) {
            try {
                const info = await transporterToUse.sendMail({
                    from: `"FoodExpress Team" <${process.env.EMAIL}>`,
                    to: user.email,
                    subject: `🎉 Welcome to FoodExpress, ${user.name}!`,
                    html
                });
                
                if (info && info.accepted) {
                    return info;
                }
            } catch (error) {
                console.error(`Attempt ${i + 1} failed to send welcome email:`, error.message);
                if (i === attempts - 1) throw error; // Throw error if all attempts failed
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between retries
            }
        }
    };
    
    let info;
    try {
        // Try primary transporter first
        info = await sendEmailWithRetry(transporter);
    } catch (primaryError) {
        console.warn('Primary transporter failed, trying backup transporter...');
        if (backupTransporter) {
            try {
                // Try backup transporter
                info = await sendEmailWithRetry(backupTransporter);
            } catch (backupError) {
                // Both transporters failed, log the errors but don't crash the app
                console.error('Both email transporters failed:', {
                    primaryError: primaryError.message,
                    backupError: backupError.message
                });
                // In production, you might want to continue without sending the email
                // rather than crashing the application
                return null; // Return null to indicate email wasn't sent
            }
        } else {
            console.warn('Backup transporter not available, using primary transporter only');
            console.error('Primary transporter failed:', primaryError.message);
            // Don't crash the app if email sending fails
            return null; // Return null to indicate email wasn't sent
        }
    }
    
    console.log('Welcome email sent to:', user.email);
};

export const sendRegistrationConfirmation = async (user) => {
    if (!user || !user.email) {
        throw new Error('User email is required');
    }
    
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #333;">Account Created Successfully! ✅</h2>
            <p>Your FoodExpress account is now active and ready to use.</p>
        </div>
        
        <div class="message-box">
            <p><strong>Account Details:</strong></p>
            <table style="width: 100%; margin-top: 15px;">
                <tr>
                    <td style="padding: 10px 0; width: 40%;"><strong>Name:</strong></td>
                    <td style="padding: 10px 0;">${user.name}</td>
                </tr>
                <tr>
                    <td style="padding: 10px 0;"><strong>Email:</strong></td>
                    <td style="padding: 10px 0;">${user.email}</td>
                </tr>
                <tr>
                    <td style="padding: 10px 0;"><strong>Account Created:</strong></td>
                    <td style="padding: 10px 0;">${new Date().toLocaleDateString()}</td>
                </tr>
            </table>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
            <a href="#" class="btn">Login to Your Account</a>
        </div>
        
        <div class="info-box">
            <p><strong>🔒 Account Security:</strong></p>
            <ul style="margin-left: 20px; margin-top: 10px;">
                <li>Never share your password</li>
                <li>Log out from shared devices</li>
                <li>Enable 2-factor authentication for extra security</li>
                <li>Report suspicious activity immediately</li>
            </ul>
        </div>
    `;
    
    const html = getEmailTemplate(
        "Registration Successful",
        user.name,
        content,
        "Start exploring delicious food options now!"
    );
    
    // Function to attempt sending email with retry logic
    const sendEmailWithRetry = async (transporterToUse, attempts = 3) => {
        if (!transporterToUse) {
            throw new Error('Email transporter is not properly configured');
        }
        
        for (let i = 0; i < attempts; i++) {
            try {
                const info = await transporterToUse.sendMail({
                    from: `"FoodExpress Security" <${process.env.EMAIL}>`,
                    to: user.email,
                    subject: `✅ Account Created - FoodExpress`,
                    html
                });
                
                if (info && info.accepted) {
                    return info;
                }
            } catch (error) {
                console.error(`Attempt ${i + 1} failed to send registration confirmation email:`, error.message);
                if (i === attempts - 1) throw error; // Throw error if all attempts failed
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between retries
            }
        }
    };
    
    let info;
    try {
        // Try primary transporter first
        info = await sendEmailWithRetry(transporter);
    } catch (primaryError) {
        console.warn('Primary transporter failed, trying backup transporter...');
        if (backupTransporter) {
            try {
                // Try backup transporter
                info = await sendEmailWithRetry(backupTransporter);
            } catch (backupError) {
                // Both transporters failed, log the errors but don't crash the app
                console.error('Both email transporters failed:', {
                    primaryError: primaryError.message,
                    backupError: backupError.message
                });
                // In production, you might want to continue without sending the email
                // rather than crashing the application
                return null; // Return null to indicate email wasn't sent
            }
        } else {
            console.warn('Backup transporter not available, using primary transporter only');
            console.error('Primary transporter failed:', primaryError.message);
            // Don't crash the app if email sending fails
            return null; // Return null to indicate email wasn't sent
        }
    }
    
    console.log('Registration confirmation email sent to:', user.email);
};

export const sendOrderInvoice = async (user, order) => {
    if (!user || !user.email) {
        throw new Error('User email is required');
    }
    
    // Calculate totals
    let subtotal = 0;
    let totalItems = 0;
    
    order.shopOrders.forEach(shopOrder => {
        shopOrder.shopOrderItems.forEach(item => {
            subtotal += item.price * item.quantity;
            totalItems += item.quantity;
        });
    });
    
    const deliveryFee = 50;
    const taxRate = 0.05;
    const taxAmount = subtotal * taxRate;
    const discount = order.discount || 0;
    const grandTotal = subtotal + taxAmount + deliveryFee - discount;
    
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #333;">Order Invoice 🧾</h2>
            <p>Thank you for your order! Here's your detailed invoice.</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; margin-bottom: 25px;">
            <table style="width: 100%;">
                <tr>
                    <td style="padding: 8px 0;"><strong>Invoice #:</strong></td>
                    <td style="padding: 8px 0;">${order._id ? order._id.toString().slice(-8) : 'N/A'}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Order Date:</strong></td>
                    <td style="padding: 8px 0;">${new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Payment ID:</strong></td>
                    <td style="padding: 8px 0;">${order.razorpayPaymentId || 'N/A'}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Delivery Address:</strong></td>
                    <td style="padding: 8px 0;">${order.deliveryAddress?.text || 'N/A'}</td>
                </tr>
            </table>
        </div>
        
        <h3 style="color: #333; margin: 30px 0 20px 0;">Order Summary</h3>
        
        <div style="background: white; border: 1px solid #eee; border-radius: 10px; padding: 20px; margin-bottom: 25px;">
            ${order.shopOrders.map((shopOrder, index) => `
                <div style="${index > 0 ? 'margin-top: 25px; padding-top: 25px; border-top: 2px dashed #eee;' : ''}">
                    <h4 style="color: #667eea; margin-bottom: 15px;">${shopOrder.shop.name}</h4>
                    ${shopOrder.shopOrderItems.map(item => `
                        <div style="display: flex; justify-content: space-between; margin: 10px 0; padding: 10px; background: #fafafa; border-radius: 8px;">
                            <div>
                                <strong>${item.item.name}</strong>
                                <div style="color: #666; font-size: 14px; margin-top: 5px;">Qty: ${item.quantity}</div>
                            </div>
                            <div style="text-align: right;">
                                <div>₹${item.price} × ${item.quantity}</div>
                                <strong style="color: #333;">₹${(item.price * item.quantity).toFixed(2)}</strong>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `).join('')}
        </div>
        
        <div style="background: #f8f9fa; padding: 25px; border-radius: 12px;">
            <div style="display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0;">
                <span>Subtotal (${totalItems} items):</span>
                <strong>₹${subtotal.toFixed(2)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0;">
                <span>Delivery Fee:</span>
                <strong>₹${deliveryFee.toFixed(2)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0;">
                <span>Tax (5%):</span>
                <strong>₹${taxAmount.toFixed(2)}</strong>
            </div>
            ${discount > 0 ? `
                <div style="display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0; color: #27ae60;">
                    <span>Discount Applied:</span>
                    <strong>-₹${discount.toFixed(2)}</strong>
                </div>
            ` : ''}
            <div style="display: flex; justify-content: space-between; margin: 20px 0; padding: 20px 0; border-top: 2px solid #ddd; font-size: 18px;">
                <span><strong>Total Amount:</strong></span>
                <strong style="color: #27ae60;">₹${grandTotal.toFixed(2)}</strong>
            </div>
        </div>
        
        <div style="text-align: center; margin: 40px 0;">
            <div style="background: #e3f2fd; padding: 20px; border-radius: 10px; display: inline-block;">
                <p style="margin: 0;">💰 <strong>Payment Status:</strong> <span style="color: #27ae60;">PAID</span></p>
                <p style="margin: 10px 0 0 0;">🕒 <strong>Estimated Delivery:</strong> 30-45 minutes</p>
            </div>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
            <p>Thank you for ordering with FoodExpress! We hope you enjoy your meal. 🍽️</p>
        </div>
    `;
    
    const html = getEmailTemplate(
        "Order Invoice",
        user.name,
        content,
        "Save this invoice for your records. Happy eating!"
    );
    
    // Function to attempt sending email with retry logic
    const sendEmailWithRetry = async (transporterToUse, attempts = 3) => {
        if (!transporterToUse) {
            throw new Error('Email transporter is not properly configured');
        }
        
        for (let i = 0; i < attempts; i++) {
            try {
                const info = await transporterToUse.sendMail({
                    from: `"FoodExpress Billing" <${process.env.EMAIL}>`,
                    to: user.email,
                    subject: `🧾 Invoice #${order._id ? order._id.toString().slice(-6) : ''} - FoodExpress`,
                    html
                });
                
                if (info && info.accepted) {
                    return info;
                }
            } catch (error) {
                console.error(`Attempt ${i + 1} failed to send invoice email:`, error.message);
                if (i === attempts - 1) throw error; // Throw error if all attempts failed
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between retries
            }
        }
    };
    
    let info;
    try {
        // Try primary transporter first
        info = await sendEmailWithRetry(transporter);
    } catch (primaryError) {
        console.warn('Primary transporter failed, trying backup transporter...');
        if (backupTransporter) {
            try {
                // Try backup transporter
                info = await sendEmailWithRetry(backupTransporter);
            } catch (backupError) {
                // Both transporters failed, log the errors but don't crash the app
                console.error('Both email transporters failed:', {
                    primaryError: primaryError.message,
                    backupError: backupError.message
                });
                // In production, you might want to continue without sending the email
                // rather than crashing the application
                return null; // Return null to indicate email wasn't sent
            }
        } else {
            console.warn('Backup transporter not available, using primary transporter only');
            console.error('Primary transporter failed:', primaryError.message);
            // Don't crash the app if email sending fails
            return null; // Return null to indicate email wasn't sent
        }
    }
    
    console.log('Order invoice email sent to:', user.email, 'for order:', order._id ? order._id.toString() : 'N/A');
};