import React, { useEffect, useState } from 'react'
import { IoIosArrowRoundBack } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import { TbCurrentLocation } from "react-icons/tb";
import { IoLocationSharp } from "react-icons/io5";
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { useDispatch, useSelector } from 'react-redux';
import "leaflet/dist/leaflet.css"
import { setAddress, setLocation } from '../redux/mapSlice';
import { MdDeliveryDining } from "react-icons/md";
import { FaCreditCard } from "react-icons/fa";
import axios from 'axios';
import { FaMobileScreenButton } from "react-icons/fa6";
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { addMyOrder, setTotalAmount } from '../redux/userSlice';
function RecenterMap({ location }) {
  if (location.lat && location.lon) {
    const map = useMap()
    map.setView([location.lat, location.lon], 16, { animate: true })
  }
  return null

}

function CheckOut() {
  const { location, address } = useSelector(state => state.map)
    const { cartItems ,totalAmount,userData} = useSelector(state => state.user)
  const [addressInput, setAddressInput] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cod")
  const navigate=useNavigate()
  const dispatch = useDispatch()
  const apiKey = import.meta.env.VITE_GEOAPIKEY
  const deliveryFee=totalAmount>500?0:40
  const AmountWithDeliveryFee=totalAmount+deliveryFee






  const onDragEnd = (e) => {
    const { lat, lng } = e.target._latlng
    dispatch(setLocation({ lat, lon: lng }))
    getAddressByLatLng(lat, lng)
  }
  const getCurrentLocation = () => {
      const latitude=userData.location.coordinates[1]
      const longitude=userData.location.coordinates[0]
      dispatch(setLocation({ lat: latitude, lon: longitude }))
      getAddressByLatLng(latitude, longitude)
   

  }

  const getAddressByLatLng = async (lat, lng) => {
    try {

      const result = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&format=json&apiKey=${apiKey}`)
      dispatch(setAddress(result?.data?.results[0].address_line2))
    } catch (error) {
      console.log(error)
    }
  }

  const getLatLngByAddress = async () => {
    try {
      const result = await axios.get(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(addressInput)}&apiKey=${apiKey}`)
      const { lat, lon } = result.data.features[0].properties
      dispatch(setLocation({ lat, lon }))
    } catch (error) {
      console.log(error)
    }
  }

  const handlePlaceOrder=async () => {
    try {
      const result=await axios.post(`${serverUrl}/api/order/place-order`,{
        paymentMethod,
        deliveryAddress:{
          text:addressInput,
          latitude:location.lat,
          longitude:location.lon
        },
        totalAmount:AmountWithDeliveryFee,
        cartItems
      },{withCredentials:true})

      if(paymentMethod=="cod"){
      dispatch(addMyOrder(result.data))
      navigate("/order-placed")
      }else{
        const orderId=result.data.orderId
        const razorOrder=result.data.razorOrder
          openRazorpayWindow(orderId,razorOrder)
       }
    
    } catch (error) {
      console.log(error)
    }
  }

const openRazorpayWindow=(orderId,razorOrder)=>{

  const options={
 key:import.meta.env.VITE_RAZORPAY_KEY_ID,
 amount:razorOrder.amount,
 currency:'INR',
 name:"Food Express",
 description:"Food Delivery Website",
 order_id:razorOrder.id,
 handler:async function (response) {
  try {
    const result=await axios.post(`${serverUrl}/api/order/verify-payment`,{
      razorpay_payment_id:response.razorpay_payment_id,
      orderId
    },{withCredentials:true})
        dispatch(addMyOrder(result.data))
      navigate("/order-placed")
  } catch (error) {
    console.log(error)
  }
 }
  }

  const rzp=new window.Razorpay(options)
  rzp.open()


}


  useEffect(() => {
    setAddressInput(address)
  }, [address])
  return (
    <div className='min-h-screen bg-[#F9FAFB] flex justify-center p-4 md:p-8 animate-in fade-in duration-500'>
      
      {/* Back Button */}
      <button 
        onClick={() => navigate("/")}
        className='fixed top-6 left-6 z-50 bg-white/80 backdrop-blur-md p-3 rounded-full shadow-soft hover:shadow-lg transition-all hover:scale-110 group'
      >
        <IoIosArrowRoundBack size={28} className='text-gray-700 group-hover:text-orange-600 transition-colors' />
      </button>

      <div className='w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-3 gap-8 mt-16 lg:mt-0'>
        
        {/* Left Column: Delivery & Map */}
        <div className='lg:col-span-2 space-y-8'>
             <div className='bg-white rounded-3xl p-6 md:p-8 shadow-soft'>
                <h1 className='text-3xl font-display font-bold text-gray-900 mb-6'>Checkout</h1>
                
                {/* Address Section */}
                <section className='mb-8'>
                    <h2 className='text-xl font-bold flex items-center gap-2 text-gray-800 mb-4'>
                        <span className='w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600'>
                            <IoLocationSharp />
                        </span>
                        Delivery Location
                    </h2>
                    
                    <div className='flex gap-3 mb-6'>
                        <div className="relative flex-1">
                            <input 
                                type="text" 
                                className='w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 pl-10 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all' 
                                placeholder='Search for your delivery location...' 
                                value={addressInput} 
                                onChange={(e) => setAddressInput(e.target.value)} 
                            />
                            <IoSearchOutline className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        </div>
                        <button 
                            className='bg-gray-900 hover:bg-black text-white px-4 rounded-xl flex items-center justify-center transition-colors shadow-lg' 
                            onClick={getLatLngByAddress}
                        >
                            <IoSearchOutline size={20} />
                        </button>
                        <button 
                            className='bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-blue-500/30' 
                            onClick={getCurrentLocation}
                        >
                            <TbCurrentLocation size={20} />
                        </button>
                    </div>

                    <div className='rounded-2xl overflow-hidden border-2 border-white shadow-lg ring-1 ring-gray-100 h-72 md:h-80 relative group'>
                        <MapContainer
                            className={"w-full h-full z-0"}
                            center={[location?.lat, location?.lon]}
                            zoom={16}
                            scrollWheelZoom={false}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <RecenterMap location={location} />
                            <Marker position={[location?.lat, location?.lon]} draggable eventHandlers={{ dragend: onDragEnd }} />
                        </MapContainer>
                        <div className='absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none'>
                             <span className='bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold text-gray-700 shadow-md transform translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all'>
                                Drag marker to adjust location
                             </span>
                        </div>
                    </div>
                </section>
             </div>

             {/* Payment Section */}
             <div className='bg-white rounded-3xl p-6 md:p-8 shadow-soft'>
                <h2 className='text-xl font-bold mb-6 text-gray-800'>Payment Method</h2>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    <div 
                        onClick={() => setPaymentMethod("cod")}
                        className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${paymentMethod === "cod" ? "border-orange-500 bg-orange-50/50 shadow-md ring-1 ring-orange-500" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"}`}
                    >
                         {paymentMethod === "cod" && <div className="absolute top-3 right-3 w-4 h-4 bg-orange-500 rounded-full border-2 border-white"></div>}
                        <div className='w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-3 text-green-600 text-2xl'>
                             <MdDeliveryDining />
                        </div>
                        <h3 className='font-bold text-gray-900'>Cash On Delivery</h3>
                        <p className='text-xs text-gray-500 mt-1 font-medium'>Pay comfortably when orders arrive</p>
                    </div>

                    <div 
                        onClick={() => setPaymentMethod("online")}
                        className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${paymentMethod === "online" ? "border-purple-500 bg-purple-50/50 shadow-md ring-1 ring-purple-500" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"}`}
                    >
                        {paymentMethod === "online" && <div className="absolute top-3 right-3 w-4 h-4 bg-purple-500 rounded-full border-2 border-white"></div>}
                        <div className='flex items-center gap-2 mb-3'>
                            <span className='w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 text-xl'><FaMobileScreenButton /></span>
                            <span className='w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl'><FaCreditCard /></span>
                        </div>
                        <h3 className='font-bold text-gray-900'>Pay Online</h3>
                        <p className='text-xs text-gray-500 mt-1 font-medium'>Secure payment via UPI, Card, Netbanking</p>
                    </div>
                </div>
             </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className='lg:col-span-1'>
            <div className='bg-white rounded-3xl p-6 md:p-8 shadow-soft sticky top-24'>
                <h2 className='text-xl font-bold mb-6 text-gray-800'>Order Summary</h2>
                
                <div className='space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar'>
                    {cartItems.map((item,index)=>(
                        <div key={index} className='flex gap-4 items-center'>
                             <img src={item.image} alt={item.name} className='w-16 h-16 rounded-xl object-cover bg-gray-100'/>
                             <div className='flex-1 min-w-0'>
                                 <h4 className='font-bold text-gray-900 truncate'>{item.name}</h4>
                                 <p className='text-xs text-gray-500 font-medium'>Qty: {item.quantity}</p>
                             </div>
                             <span className='font-bold text-gray-900'>₹{item.price * item.quantity}</span>
                        </div>
                    ))}
                </div>

                <div className='my-6 border-t border-dashed border-gray-200'></div>

                <div className='space-y-3 text-sm font-medium'>
                    <div className='flex justify-between text-gray-600'>
                        <span>Subtotal</span>
                        <span>₹{totalAmount}</span>
                    </div>
                    <div className='flex justify-between text-gray-600'>
                        <span>Delivery Fee</span>
                        <span className={deliveryFee === 0 ? 'text-green-600' : ''}>{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
                    </div>
                    <div className='flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-100 mt-2'>
                        <span>Total Pay</span>
                        <span className='text-orange-600'>₹{AmountWithDeliveryFee}</span>
                    </div>
                </div>

                <button 
                    className='w-full mt-8 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-orange-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]' 
                    onClick={handlePlaceOrder}
                > 
                    {paymentMethod=="cod" ? "Place COD Order" : "Pay Securely"}
                </button>
                
                <p className='text-center text-[10px] text-gray-400 mt-4 font-medium uppercase tracking-wider'>
                    100% Secure Payment
                </p>
            </div>
        </div>

      </div>
    </div>
  )
}

export default CheckOut
