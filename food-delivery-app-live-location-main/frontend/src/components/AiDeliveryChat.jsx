import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { serverUrl } from '../App';

function AiDeliveryChat({ orderId, deliveryBoyId, onClose }) {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const { userData } = useSelector((state) => state.user);
    
    // Sample initial messages to demonstrate the chat
    useEffect(() => {
        setMessages([
            {
                id: 1,
                sender: 'ai',
                text: 'Hi! I\'m your AI assistant for delivery-related queries. I can help answer questions about your delivery status, estimated time of arrival, and general delivery information. How can I assist you today?',
                timestamp: new Date()
            }
        ]);
    }, []);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = async () => {
        if (!inputMessage.trim()) return;

        // Add user message to chat
        const userMessage = {
            id: Date.now(),
            sender: 'user',
            text: inputMessage,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsLoading(true);

        try {
            // Call the backend AI API
            const response = await fetch(`${serverUrl}/api/ai-chat/delivery-response`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    orderId,
                    message: inputMessage,
                    senderRole: 'user'
                }),
                credentials: 'include'
            });

            const data = await response.json();

            const aiResponse = {
                id: Date.now() + 1,
                sender: 'ai',
                text: data.response,
                timestamp: new Date()
            };
            
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error('Error getting AI response:', error);
            
            // Fallback response
            const fallbackResponse = {
                id: Date.now() + 1,
                sender: 'ai',
                text: "I'm sorry, I'm having trouble connecting to the AI service right now. Please try again later or contact support directly.",
                timestamp: new Date()
            };
            
            setMessages(prev => [...prev, fallbackResponse]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md h-[600px] flex flex-col">
                {/* Chat Header */}
                <div className="bg-[#ff4d2d] text-white p-4 rounded-t-xl flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-white bg-opacity-30 rounded-full flex items-center justify-center">
                            <span className="font-bold">AI</span>
                        </div>
                        <div>
                            <h3 className="font-semibold">AI Delivery Assistant</h3>
                            <p className="text-xs opacity-80">Online now</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Messages Container */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                    message.sender === 'user'
                                        ? 'bg-blue-500 text-white rounded-br-none'
                                        : 'bg-purple-200 text-gray-800 rounded-bl-none'
                                }`}
                            >
                                <p>{message.text}</p>
                                <p className="text-xs mt-1 opacity-70">
                                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    ))}
                    
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-purple-200 text-gray-800 px-4 py-2 rounded-lg rounded-bl-none">
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t bg-white">
                    <div className="flex space-x-2">
                        <textarea
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask about your delivery..."
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                            rows="1"
                            style={{ minHeight: '44px', maxHeight: '100px' }}
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={isLoading || !inputMessage.trim()}
                            className="bg-[#ff4d2d] hover:bg-[#e64526] disabled:bg-gray-300 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                            </svg>
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                        AI-powered assistance for delivery-related queries
                    </p>
                </div>
            </div>
        </div>
    );
}

export default AiDeliveryChat;