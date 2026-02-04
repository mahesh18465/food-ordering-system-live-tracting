import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { IoSend } from "react-icons/io5";
import { HiSparkles } from "react-icons/hi2";
import { ClipLoader } from 'react-spinners';
import { serverUrl } from '../App';

function DeliveryChat({ orderId, senderId, role = "delivery_boy" }) {
    const [newMessage, setNewMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const chatBoxRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const { socket } = useSelector((state) => state.user);

    useEffect(() => {
        if (!socket) return;

        socket.emit("join-room", orderId);
        
        const handleMessage = (message) => {
            if (message.roomId === orderId) {
                setMessages((prev) => [...prev, message]);
            }
        };

        socket.on("send-message", handleMessage);

        return () => {
            socket.off("send-message", handleMessage);
        };
    }, [socket, orderId]);

    useEffect(() => {
        const getAllMessages = async () => {
            try {
                const result = await axios.post(`${serverUrl}/api/chat/messages`, { roomId: orderId });
                setMessages(result.data);
            } catch (error) {
                console.log("Error fetching messages:", error);
            }
        };
        getAllMessages();
    }, [orderId]);

    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTo({
                top: chatBoxRef.current.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [messages]);

    const sendMsg = () => {
        if (!newMessage.trim() || !socket) return;

        const message = {
            roomId: orderId,
            text: newMessage,
            senderId: senderId,
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            })
        };
        
        socket.emit("send-message", message);
        setNewMessage("");
        setSuggestions([]);
    };

    const getSuggestion = async () => {
        setLoading(true);
        try {
            // Get the last message sent by the OTHER person
            const lastMessage = messages?.filter(m => m.senderId?.toString() !== senderId?.toString())?.at(-1);
            const result = await axios.post(`${serverUrl}/api/chat/ai-suggestions`, { 
                message: lastMessage?.text || "Checking status", 
                role: role
            });
            setSuggestions(result.data);
        } catch (error) {
            console.log("Error getting AI suggestions:", error);
            setSuggestions(["Got it!", "Ok thanks", "Looking forward"]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='bg-white rounded-[24px] shadow-lg border border-gray-100 p-4 h-[450px] flex flex-col'>
            <style>
                {`
                    @keyframes slideIn {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .msg-animation {
                        animation: slideIn 0.3s ease-out forwards;
                    }
                    .no-scrollbar::-webkit-scrollbar {
                        display: none;
                    }
                `}
            </style>

            <div className='flex justify-between items-center mb-3'>
                <span className='font-bold text-gray-800 text-sm'>
                    {role === "user" ? "Quick Replies for You" : "Quick Replies"}
                </span>
                <button
                    disabled={loading}
                    onClick={getSuggestion}
                    className="px-3 py-1.5 text-[10px] font-bold flex items-center gap-1.5 bg-purple-50 text-purple-600 rounded-full shadow-sm border border-purple-100 hover:bg-purple-100 transition-all active:scale-95"
                >
                    {loading ? <ClipLoader size={12} color="#9333ea" /> : <HiSparkles size={12} />}
                    {loading ? "Generating..." : "AI Suggest"}
                </button>
            </div>

            <div className='flex gap-2 flex-wrap mb-3 overflow-x-auto no-scrollbar'>
                {suggestions.map((s, i) => (
                    <div
                        key={i}
                        className="px-3 py-1.5 text-[10px] bg-green-50 border border-green-100 cursor-pointer text-green-700 rounded-full font-bold hover:bg-green-100 transition-all active:scale-95 whitespace-nowrap"
                        onClick={() => setNewMessage(s)}
                    >
                        {s}
                    </div>
                ))}
            </div>

            <div className='flex-1 overflow-y-auto p-2 space-y-4 no-scrollbar' ref={chatBoxRef}>
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center opacity-30">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No messages yet</p>
                    </div>
                ) : (
                    messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${msg.senderId?.toString() === senderId?.toString() ? "justify-end" : "justify-start"} msg-animation`}
                        >
                            <div className={`px-4 py-2.5 max-w-[80%] rounded-2xl shadow-sm text-sm
                                ${msg.senderId?.toString() === senderId?.toString()
                                    ? "bg-[#10B981] text-white rounded-br-none"
                                    : "bg-gray-100 text-gray-800 rounded-bl-none border border-gray-200"
                                }`}>
                                <p className="font-medium">{msg.text}</p>
                                <p className={`text-[9px] mt-1 opacity-70 text-right font-bold`}>{msg.time}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className='flex gap-2 mt-4 pt-4 border-t border-gray-50'>
                <input 
                    type="text" 
                    placeholder='Type a message...' 
                    className='flex-1 bg-gray-50 px-4 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-[#10B981]/20 border border-gray-100 text-sm' 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMsg()}
                />
                <button 
                    className={`p-3 rounded-xl transition-all active:scale-90 shadow-md
                        ${newMessage.trim() ? "bg-[#10B981] text-white" : "bg-gray-100 text-gray-300 cursor-not-allowed"}
                    `}
                    onClick={sendMsg}
                >
                    <IoSend size={18} />
                </button>
            </div>
        </div>
    );
}

export default DeliveryChat;
