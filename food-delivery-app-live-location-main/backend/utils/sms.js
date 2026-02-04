import twilio from 'twilio';
import dotenv from 'dotenv';
import https from 'https';

dotenv.config();

// Twilio client initialization
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
    );
}

// Function to send SMS via Twilio
const sendSmsViaTwilio = async (to, message) => {
    try {
        const result = await twilioClient.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: to
        });
        
        console.log('Twilio SMS sent:', result.sid);
        return result;
    } catch (error) {
        console.error('Twilio SMS error:', error);
        throw error;
    }
};

// Function to send SMS via MSG91
const sendSmsViaMsg91 = async (to, message, templateId) => {
    return new Promise((resolve, reject) => {
        // Format phone number for MSG91 (remove + and leading zeros)
        const formattedNumber = to.replace('+', '').replace(/^0+/, '');
        
        const data = JSON.stringify({
            mobiles: formattedNumber,
            message: message,
            template_id: templateId
        });

        const options = {
            hostname: 'api.msg91.com',
            port: 443,
            path: '/v5/sms',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'AuthKey': process.env.MSG91_AUTH_KEY,
                'Content-Length': data.length
            }
        };

        const req = https.request(options, (res) => {
            let responseData = '';
            
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            
            res.on('end', () => {
                try {
                    const result = JSON.parse(responseData);
                    console.log('MSG91 SMS sent:', result);
                    resolve(result);
                } catch (parseError) {
                    console.error('MSG91 response parse error:', parseError);
                    reject(parseError);
                }
            });
        });

        req.on('error', (error) => {
            console.error('MSG91 SMS error:', error);
            reject(error);
        });

        req.write(data);
        req.end();
    });
};

// Main function to send SMS based on configured service
export const sendSms = async (to, message, templateId = null) => {
    try {
        const service = process.env.SMS_SERVICE || 'twilio';
        
        // Normalize phone number to E.164 format (specifically for India +91 if 10 digits)
        let formattedTo = to.trim();
        if (!formattedTo.startsWith('+')) {
            if (formattedTo.length === 10) {
                formattedTo = `+91${formattedTo}`;
            } else if (formattedTo.length === 12 && formattedTo.startsWith('91')) {
                formattedTo = `+${formattedTo}`;
            }
        }

        // Check if the destination number is the same as the Twilio number to avoid error 21266
        if (service === 'twilio' && process.env.TWILIO_PHONE_NUMBER === formattedTo) {
            console.log('Skipping SMS to same number as Twilio number to avoid error');
            return { sid: null, status: 'skipped', message: 'SMS not sent to avoid same number error' };
        }
        
        if (service === 'twilio') {
            if (!twilioClient) {
                throw new Error('Twilio is not configured properly');
            }
            try {
                return await sendSmsViaTwilio(formattedTo, message);
            } catch (twilioError) {
                if (twilioError.code === 21408) {
                    console.error('\n⚠️  TWILIO GEOGRAPHIC PERMISSION ERROR ⚠️');
                    console.error('Permission to send SMS to this region (India) is not enabled in your Twilio account.');
                    console.error('FIX: Go to Twilio Console -> Messaging -> Settings -> Geo-Permissions and enable "India".\n');
                }
                throw twilioError;
            }
        } else if (service === 'msg91') {
            if (!process.env.MSG91_AUTH_KEY) {
                throw new Error('MSG91 is not configured properly');
            }
            return await sendSmsViaMsg91(formattedTo, message, templateId);
        } else {
            throw new Error(`Unsupported SMS service: ${service}`);
        }
    } catch (error) {
        console.error('SMS sending failed:', error.message || error);
        throw error;
    }
};

// Function to send delivery OTP via SMS
export const sendDeliveryOtpSms = async (user, otp) => {
    if (!user || !user.mobile) {
        throw new Error('User mobile number is required');
    }
    
    const message = `Your delivery OTP is ${otp}. It expires in 5 minutes. Please provide this to the delivery person.`;
    
    try {
        const result = await sendSms(user.mobile, message);
        return result;
    } catch (error) {
        console.error('Failed to send delivery OTP SMS:', error);
        throw error;
    }
};

// Function to send order status updates via SMS
export const sendOrderStatusSms = async (user, orderId, status) => {
    if (!user || !user.mobile) {
        throw new Error('User mobile number is required');
    }
    
    const statusMessages = {
        'pending': `Your order #${orderId} has been placed and is pending.`,
        'preparing': `Your order #${orderId} is being prepared.`,
        'out of delivery': `Your order #${orderId} is out for delivery.`,
        'delivered': `Your order #${orderId} has been delivered. Enjoy your meal!`
    };
    
    const message = statusMessages[status] || `Your order #${orderId} status is now ${status}.`;
    
    try {
        const result = await sendSms(user.mobile, message);
        return result;
    } catch (error) {
        console.error('Failed to send order status SMS:', error);
        throw error;
    }
};