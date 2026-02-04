import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize OpenAI client (using environment variable for API key)
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export const getAiDeliveryResponse = async (req, res) => {
    try {
        const { orderId, message, senderRole } = req.body;
        
        if (!message) {
            return res.status(400).json({ message: 'Message is required' });
        }

        // If OpenAI API key is not configured, use a simple rule-based response
        if (!openai) {
            const aiResponse = generateRuleBasedResponse(message, senderRole);
            return res.status(200).json({ 
                response: aiResponse,
                orderId,
                timestamp: new Date()
            });
        }

        // Use OpenAI API for more sophisticated responses
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: `You are an AI assistant for a food delivery app. You help users communicate with delivery boys. 
                    The delivery boy is on the way with the user's order. Be helpful, friendly, and professional. 
                    Provide realistic responses about delivery status, location, timing, and general delivery-related queries. 
                    Keep responses concise and helpful. If the user asks about specific delivery details that you don't have, 
                    acknowledge that you're an AI assistant and suggest they contact the actual delivery person for precise details.`
                },
                {
                    role: "user",
                    content: message
                }
            ],
            max_tokens: 150,
            temperature: 0.7
        });

        const aiResponse = completion.choices[0]?.message?.content?.trim() || "I understand. I'll pass this along to the delivery person.";

        return res.status(200).json({ 
            response: aiResponse,
            orderId,
            timestamp: new Date()
        });

    } catch (error) {
        console.error('AI Chat Error:', error);
        
        // Fallback to rule-based response if OpenAI fails
        const fallbackResponse = generateRuleBasedResponse(req.body.message, req.body.senderRole);
        
        return res.status(200).json({ 
            response: fallbackResponse,
            orderId: req.body.orderId,
            timestamp: new Date(),
            warning: 'Using fallback response due to AI service unavailability'
        });
    }
};

// Rule-based response generation for when OpenAI is not available
const generateRuleBasedResponse = (userMessage, senderRole) => {
    const lowerCaseMessage = userMessage.toLowerCase();
    
    if (lowerCaseMessage.includes('where') || lowerCaseMessage.includes('location') || lowerCaseMessage.includes('eta') || lowerCaseMessage.includes('when')) {
        return "The delivery person is on the way and approximately 10-15 minutes away. You can track the exact location on the app.";
    } else if (lowerCaseMessage.includes('call') || lowerCaseMessage.includes('phone') || lowerCaseMessage.includes('contact')) {
        return "The delivery person will call you when they arrive at your location. You can also call them directly from the app if needed.";
    } else if (lowerCaseMessage.includes('thanks') || lowerCaseMessage.includes('thank you')) {
        return "You're welcome! The delivery person will make sure your order is delivered safely.";
    } else if (lowerCaseMessage.includes('delay') || lowerCaseMessage.includes('late') || lowerCaseMessage.includes('traffic')) {
        return "I apologize for the delay. The delivery person is doing their best to reach you as soon as possible despite traffic conditions.";
    } else if (lowerCaseMessage.includes('address') || lowerCaseMessage.includes('door') || lowerCaseMessage.includes('instructions')) {
        return "The delivery person has your address as per the order details. If you need to provide specific instructions, please call the delivery person directly.";
    } else if (lowerCaseMessage.includes('order') || lowerCaseMessage.includes('food') || lowerCaseMessage.includes('items')) {
        return "Your order is with the delivery person and will be delivered shortly. Please make sure someone is available to receive it.";
    } else if (lowerCaseMessage.includes('problem') || lowerCaseMessage.includes('issue') || lowerCaseMessage.includes('wrong')) {
        return "I'm sorry to hear there's an issue. Please call the delivery person directly to resolve this, or contact customer support if needed.";
    } else {
        // Default responses
        const responses = [
            "The delivery person is on their way and will deliver your order soon. Is there anything specific you'd like to know?",
            "I understand your concern. The delivery person will handle this when they arrive.",
            "Thanks for the update. The delivery person will make sure everything is handled properly.",
            "Got it! The delivery person will take care of that for you.",
            "I'll make sure the delivery person is aware of your request."
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }
};

export const getAiGreeting = async (req, res) => {
    try {
        const greeting = "Hi! I'm your AI assistant for delivery-related queries. I can help answer questions about your delivery status, estimated time of arrival, and general delivery information. How can I assist you today?";
        
        return res.status(200).json({ 
            greeting,
            timestamp: new Date()
        });
    } catch (error) {
        console.error('AI Greeting Error:', error);
        return res.status(500).json({ message: 'Error generating greeting' });
    }
};