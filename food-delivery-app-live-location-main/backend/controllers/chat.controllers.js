import Message from "../models/message.model.js";
import dotenv from "dotenv";

dotenv.config();

export const saveMessage = async (req, res) => {
    try {
        const { roomId, text, senderId, time } = req.body;
        const newMessage = new Message({
            roomId,
            text,
            senderId,
            time
        });
        await newMessage.save();
        res.status(200).json(newMessage);
    } catch (error) {
        console.error("Save message error:", error);
        res.status(500).json({ message: "Error saving message" });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { roomId } = req.body;
        const messages = await Message.find({ roomId }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    } catch (error) {
        console.error("Get messages error:", error);
        res.status(500).json({ message: "Error fetching messages" });
    }
};

export const getAiSuggestions = async (req, res) => {
    try {
        const { message, role } = req.body;
        
        if (!process.env.GEMINI_API_KEY) {
            console.log("No GEMINI_API_KEY found");
            return res.status(200).json(["Got it!", "Thanks!", "On my way!"]);
        }

        const prompt = `You are an expert AI for a food delivery platform.
Your task is to generate exactly 3 short, professional, and context-aware WhatsApp-style reply suggestions.

👉 If current role is "user" (Customer):
- Response context: Replying to the delivery person.
- Examples: "Where are you?", "Please leave at door", "Call me when you arrive", "Thank you!", "Coming down now".

👉 If current role is "delivery_boy" (Delivery Agent):
- Response context: Replying to the customer.
- Examples: "I've arrived!", "I'm 5 minutes away", "Please share OTP", "I can't find your location", "Entering building".

👉 If input message is "Checking status" (Initial conversation state):
- Customer should say: "When will my order arrive?", "Is everything okay?", "Looking forward to my food! 😋"
- Delivery Agent should say: "I'm heading to the shop now 🛵", "I've picked up your order!", "I'll be there shortly!"

⚠️ Rules:
- Return ONLY comma-separated suggestions.
- NO numbering, NO extra text.
- Max 8 words per suggestion.
- Sparse emojis (max 1 per suggestion).

Current Role: ${role === 'user' ? 'Customer' : 'Delivery Agent'}
Last Message Received: "${message}"`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                "contents": [
                    {
                        "parts": [
                            {
                                "text": prompt
                            }
                        ]
                    }
                ]
            })
        });

        const data = await response.json();
        const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const suggestions = replyText
            .split(",")
            .map((s) => s.trim().replace(/^["']|["']$/g, ''))
            .filter(s => s.length > 0 && !s.includes(":"));
        
        return res.status(200).json(
            suggestions.length > 0 ? suggestions.slice(0, 3) : ["Got it, thanks!", "Coming soon", "On my way!"]
        );

    } catch (error) {
        console.error("Gemini AI error:", error);
        return res.status(200).json(["Got it!", "Thanks!", "On my way!"]);
    }
};
