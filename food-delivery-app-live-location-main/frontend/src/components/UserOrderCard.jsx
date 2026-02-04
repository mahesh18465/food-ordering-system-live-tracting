import axios from 'axios'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { serverUrl } from '../App'
import AiDeliveryChat from './AiDeliveryChat'

function UserOrderCard({ data }) {
    const navigate = useNavigate()
    const [selectedRating, setSelectedRating] = useState({})//itemId:rating
    const [showAiChat, setShowAiChat] = useState(false)

    const formatDate = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleString('en-GB', {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })

    }

    const handleRating = async (itemId, rating) => {
        try {
            const result = await axios.post(`${serverUrl}/api/item/rating`, { itemId, rating }, { withCredentials: true })
            setSelectedRating(prev => ({
                ...prev, [itemId]: rating
            }))
        } catch (error) {
            console.log(error)
        }
    }

    const getContactPerson = () => {
        // Check if any shopOrder has a delivery boy assigned
        for (const shopOrder of data.shopOrders) {
            if (shopOrder.assignedDeliveryBoy) {
                return {
                    name: shopOrder.assignedDeliveryBoy.fullName || shopOrder.assignedDeliveryBoy.name,
                    mobile: shopOrder.assignedDeliveryBoy.mobile,
                    role: 'deliveryBoy'
                };
            }
        }
        
        // Otherwise, contact the shop owner
        return {
            name: data.shopOrders?.[0]?.shop?.name || 'Shop',
            mobile: data.shopOrders?.[0]?.owner?.mobile || 'N/A',
            role: 'shopOwner'
        };
    };
    
    const contactPerson = getContactPerson();
    
    const handleCall = () => {
        if (contactPerson.mobile && contactPerson.mobile !== 'N/A') {
            window.location.href = `tel:${contactPerson.mobile}`;
        } else {
            alert('Contact number not available');
        }
    };
    
    const handleChat = () => {
        // Navigate to support chat with context of this order and the appropriate person
        navigate(`/support-chat?orderId=${data._id}&contactRole=${contactPerson.role}`);
    };

    const handleAiChat = () => {
        // Show the AI chat modal
        setShowAiChat(true);
    };

    return (
        <div className='bg-white rounded-lg shadow p-4 space-y-4'>
            <div className='flex justify-between border-b pb-2'>
                <div>
                    <p className='font-semibold'>
                        order #{data._id.slice(-6)}
                    </p>
                    <p className='text-sm text-gray-500'>
                        Date: {formatDate(data.createdAt)}
                    </p>
                </div>
                <div className='text-right'>
                    {data.paymentMethod == "cod" ? <p className='text-sm text-gray-500'>{data.paymentMethod?.toUpperCase()}</p> : <p className='text-sm text-gray-500 font-semibold'>Payment: {data.payment ? "true" : "false"}</p>}

                    <p className='font-medium text-blue-600'>{data.shopOrders?.[0].status}</p>
                </div>
            </div>

            {data.shopOrders.map((shopOrder, index) => (
                <div className='"border rounded-lg p-3 bg-[#fffaf7] space-y-3' key={index}>
                    <p>{shopOrder.shop.name}</p>

                    <div className='flex space-x-4 overflow-x-auto pb-2'>
                        {shopOrder.shopOrderItems.map((item, index) => (
                            <div key={index} className='flex-shrink-0 w-40 border rounded-lg p-2 bg-white"'>
                                <img src={item.item.image} alt="" className='w-full h-24 object-cover rounded' />
                                <p className='text-sm font-semibold mt-1'>{item.name}</p>
                                <p className='text-xs text-gray-500'>Qty: {item.quantity} x ₹{item.price}</p>

                                {shopOrder.status == "delivered" && <div className='flex space-x-1 mt-2'>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button className={`text-lg ${selectedRating[item.item._id] >= star ? 'text-yellow-400' : 'text-gray-400'}`} onClick={() => handleRating(item.item._id,star)}>★</button>
                                    ))}
                                </div>}


                            </div>
                        ))}
                    </div>
                    <div className='flex justify-between items-center border-t pt-2'>
                        <p className='font-semibold'>Subtotal: {shopOrder.subtotal}</p>
                        <span className='text-sm font-medium text-blue-600'>{shopOrder.status}</span>
                    </div>
                </div>
            ))}

            <div className='flex justify-between items-center border-t pt-2'>
                <p className='font-semibold'>Total: ₹{data.totalAmount}</p>
                <div className='flex space-x-2'>
                    <button className='bg-[#ff4d2d] hover:bg-[#e64526] text-white px-4 py-2 rounded-lg text-sm' onClick={() => navigate(`/track-order/${data._id}`)}>Track Order</button>
                    <button className='bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm' onClick={handleCall}>
                        Call {contactPerson.role === 'deliveryBoy' ? 'Delivery Boy' : 'Shop'}
                    </button>
                    <button className='bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm' onClick={handleChat}>
                        Chat
                    </button>
                    {contactPerson.role === 'deliveryBoy' && (
                        <button className='bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm' onClick={handleAiChat}>
                            AI Chat
                        </button>
                    )}
                </div>
            </div>

            {/* AI Chat Modal */}
            {showAiChat && (
                <AiDeliveryChat 
                    orderId={data._id} 
                    deliveryBoyId={data.shopOrders?.[0]?.assignedDeliveryBoy?._id} 
                    onClose={() => setShowAiChat(false)} 
                />
            )}
        </div>
    )
}

export default UserOrderCard