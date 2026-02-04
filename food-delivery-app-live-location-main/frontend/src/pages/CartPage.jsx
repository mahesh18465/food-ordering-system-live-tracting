import React from 'react'
import { IoIosArrowRoundBack } from "react-icons/io";
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import CartItemCard from '../components/CartItemCard';

function CartPage() {
    const navigate = useNavigate()
    const { cartItems, totalAmount } = useSelector(state => state.user)

    // Format currency for better display
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            maximumFractionDigits: 0,
        }).format(amount);
    }

    return (
        <div className='min-h-screen bg-gradient-to-b from-gray-50 to-white flex justify-center items-start p-4 md:p-8'>
            <div className='w-full max-w-3xl'>
                {/* Header Section */}
                <div className='mb-8'>
                    <div className='flex items-center gap-4 mb-2'>
                        <button 
                            onClick={() => navigate("/")}
                            className='flex items-center gap-2 text-gray-600 hover:text-[#ff4d2d] transition-colors duration-200 group p-2 -ml-2'
                            aria-label="Go back to home"
                        >
                            <IoIosArrowRoundBack 
                                size={32} 
                                className='text-[#ff4d2d] group-hover:-translate-x-1 transition-transform duration-200'
                            />
                            <span className='font-medium hidden sm:inline'>Continue Shopping</span>
                        </button>
                        <h1 className='text-2xl md:text-3xl font-bold text-gray-900'>Shopping Cart</h1>
                    </div>
                    <div className='h-1 w-20 bg-gradient-to-r from-[#ff4d2d] to-orange-400 rounded-full ml-14'></div>
                </div>

                {cartItems?.length === 0 ? (
                    // Empty Cart State
                    <div className='flex flex-col items-center justify-center py-16 md:py-24'>
                        <div className='w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6'>
                            <div className='w-16 h-16 md:w-20 md:h-20 bg-white rounded-full flex items-center justify-center shadow-inner'>
                                <div className='text-3xl md:text-4xl'>🛒</div>
                            </div>
                        </div>
                        <h2 className='text-xl md:text-2xl font-semibold text-gray-800 mb-3'>Your cart is empty</h2>
                        <p className='text-gray-500 mb-8 max-w-md text-center px-4'>
                            Looks like you haven't added any items to your cart yet.
                        </p>
                        <button
                            onClick={() => navigate("/")}
                            className='bg-gradient-to-r from-[#ff4d2d] to-orange-500 text-white px-8 py-3.5 rounded-lg font-semibold text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0'
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Cart Items Section */}
                        <div className='mb-6'>
                            <div className='bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden'>
                                <div className='px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white'>
                                    <h2 className='text-lg font-semibold text-gray-800'>
                                        Items in Cart ({cartItems.length})
                                    </h2>
                                </div>
                                <div className='divide-y divide-gray-100'>
                                    {cartItems?.map((item, index) => (
                                        <CartItemCard data={item} key={index} />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Order Summary Section */}
                        <div className='bg-white rounded-2xl shadow-md border border-gray-200 p-6'>
                            <h2 className='text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100'>
                                Order Summary
                            </h2>
                            
                            {/* Summary Details */}
                            <div className='space-y-4 mb-6'>
                                <div className='flex justify-between items-center'>
                                    <span className='text-gray-600'>Subtotal</span>
                                    <span className='font-medium'>₹{formatCurrency(totalAmount)}</span>
                                </div>
                                <div className='flex justify-between items-center'>
                                    <span className='text-gray-600'>Delivery Fee</span>
                                    <span className='text-green-600 font-medium'>FREE</span>
                                </div>
                                <div className='flex justify-between items-center text-sm text-gray-500'>
                                    <span>Estimated Tax</span>
                                    <span>Calculated at checkout</span>
                                </div>
                                
                                {/* Total */}
                                <div className='pt-6 border-t border-gray-200 mt-4'>
                                    <div className='flex justify-between items-center'>
                                        <div>
                                            <span className='text-lg font-bold text-gray-900'>Total Amount</span>
                                            <p className='text-sm text-gray-500 mt-1'>Inclusive of all taxes</p>
                                        </div>
                                        <div className='text-right'>
                                            <span className='text-2xl md:text-3xl font-bold text-[#ff4d2d]'>
                                                ₹{formatCurrency(totalAmount)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className='space-y-4'>
                                <button 
                                    onClick={() => navigate("/checkout")}
                                    className='w-full bg-gradient-to-r from-[#ff4d2d] to-orange-500 text-white py-4 px-6 rounded-xl font-bold text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0'
                                >
                                    Proceed to Checkout
                                </button>
                                
                                <div className='flex items-center justify-center gap-2 text-sm text-gray-500 pt-2'>
                                    <div className='w-2 h-2 bg-green-500 rounded-full'></div>
                                    <span>Secure SSL encrypted checkout</span>
                                </div>
                                
                                <button 
                                    onClick={() => navigate("/")}
                                    className='w-full border-2 border-gray-300 text-gray-700 py-3.5 rounded-xl font-medium hover:border-gray-400 hover:bg-gray-50 transition-colors duration-200'
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default CartPage