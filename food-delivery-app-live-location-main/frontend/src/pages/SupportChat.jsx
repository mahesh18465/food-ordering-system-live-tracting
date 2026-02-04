import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { serverUrl } from '../App';

function SupportChat() {
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get('orderId');
    const contactRole = searchParams.get('contactRole');
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const { userData } = useSelector((state) => state.user);
    const [contactInfo, setContactInfo] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initialize socket connection
        const newSocket = io(serverUrl.replace('/api', ''));
        setSocket(newSocket);

        // Fetch order details to get contact information
        const fetchOrderDetails = async () => {
            try {
                const response = await fetch(`${serverUrl}/api/order/get-order-by-id/${orderId}`, {
                    credentials: 'include'
                });
                const orderData = await response.json();
                
                if (orderData) {
                    if (contactRole === 'deliveryBoy' && orderData.shopOrders?.[0]?.assignedDeliveryBoy) {
                        setContactInfo(orderData.shopOrders[0].assignedDeliveryBoy);
                    } else if (contactRole === 'shopOwner' && orderData.shopOrders?.[0]?.owner) {
                        setContactInfo(orderData.shopOrders[0].owner);
                    }
                }
                setLoading(false);
            } catch (error) {
                console.error('Error fetching order details:', error);
                setLoading(false);
            }
        };

        fetchOrderDetails();

        // Join room for this specific order
        if (newSocket && orderId && userData) {
            newSocket.emit('join-support-room', { orderId, userId: userData._id });
        }

        // Listen for messages
        newSocket.on('support-message', (message) => {
            setMessages(prev => [...prev, message]);
        });

        return () => {
            newSocket.close();
        };
    }, [orderId, contactRole, userData]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket) return;

        const messageData = {
            orderId,
            senderId: userData._id,
            senderName: userData.name,
            message: newMessage,
            timestamp: new Date(),
            contactRole
        };

        // Add message to local state
        setMessages(prev => [...prev, { ...messageData, isOwn: true }]);
        
        // Emit to socket
        socket.emit('support-message', messageData);
        
        // Clear input
        setNewMessage('');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Loading chat...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-md p-4 mb-4">
                    <h1 className="text-2xl font-bold text-gray-800">Support Chat</h1>
                    <p className="text-gray-600">
                        Chat with {contactRole === 'deliveryBoy' ? 'Delivery Boy' : 'Shop Owner'} for Order #{orderId?.slice(-6)}
                    </p>
                    {contactInfo && (
                        <p className="text-gray-600">
                            Contact: {contactInfo.fullName || contactInfo.name} ({contactInfo.mobile})
                        </p>
                    )}
                </div>

                <div className="bg-white rounded-lg shadow-md p-4 mb-4 h-96 overflow-y-auto">
                    {messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-gray-500">
                            No messages yet. Start the conversation!
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`flex ${msg.senderId === userData._id ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                            msg.senderId === userData._id
                                                ? 'bg-blue-500 text-white'
                                                : 'bg-gray-200 text-gray-800'
                                        }`}
                                    >
                                        <p className="font-semibold">{msg.senderName}</p>
                                        <p>{msg.message}</p>
                                        <p className="text-xs mt-1 opacity-70">
                                            {new Date(msg.timestamp).toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <form onSubmit={handleSendMessage} className="bg-white rounded-lg shadow-md p-4">
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder={`Type your message to ${contactRole === 'deliveryBoy' ? 'delivery boy' : 'shop owner'}...`}
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            type="submit"
                            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
                        >
                            Send
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SupportChat;