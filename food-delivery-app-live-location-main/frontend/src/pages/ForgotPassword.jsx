import axios from 'axios';
import React, { useState } from 'react'
import { IoIosArrowRoundBack } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { ClipLoader } from 'react-spinners';
function ForgotPassword() {
  const [step, setStep] = useState(1)
  const [email,setEmail]=useState("")
  const [otp,setOtp]=useState("")
  const [newPassword,setNewPassword]=useState("")
  const [confirmPassword,setConfirmPassword]=useState("")
  const [err,setErr]=useState("")
  const [notificationMethod, setNotificationMethod] = useState('email'); // Default to email
  const navigate=useNavigate()
const [loading,setLoading]=useState(false)
  const handleSendOtp=async () => {
    setLoading(true)
    try {
      const result=await axios.post(`${serverUrl}/api/auth/send-otp`,{
        email,
        notificationMethod
      },{withCredentials:true})
      console.log(result)
      setErr("")
      setStep(2)
      setLoading(false)
    } catch (error) {
       setErr(error.response.data.message)
       setLoading(false)
    }
  }
  const handleVerifyOtp=async () => {
      setLoading(true)
    try {
      const result=await axios.post(`${serverUrl}/api/auth/verify-otp`,{email,otp},{withCredentials:true})
      console.log(result)
      setErr("")
      setStep(3)
        setLoading(false)
    } catch (error) {
        setErr(error?.response?.data?.message)
          setLoading(false)
    }
  }
  const handleResetPassword=async () => {
    if(newPassword!=confirmPassword){
      return null
    }
    setLoading(true)
    try {
      const result=await axios.post(`${serverUrl}/api/auth/reset-password`,{email,newPassword},{withCredentials:true})
      setErr("")
      console.log(result)
        setLoading(false)
      navigate("/signin")
    } catch (error) {
     setErr(error?.response?.data?.message)
       setLoading(false)
    }
  }


  return (
    <div className='flex w-full items-center justify-center min-h-screen p-4 bg-[#F9FAFB]'>
       {/* Back Button */}
       <div className='fixed top-6 left-6 z-50 bg-white/80 backdrop-blur-md p-3 rounded-full shadow-soft hover:shadow-lg transition-all hover:scale-110 cursor-pointer group' onClick={() => navigate("/signin")}>
                <IoIosArrowRoundBack size={28} className='text-gray-700 group-hover:text-orange-600 transition-colors' />
        </div>

      <div className='bg-white rounded-3xl shadow-premium w-full max-w-md p-8 md:p-10 border border-gray-100 animate-in zoom-in-95 duration-300'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-display font-bold text-gray-900 mb-2'>Forgot Password?</h1>
          <p className='text-gray-500 text-sm'>
             {step===1 && "Enter your email to receive an OTP"}
             {step===2 && "Enter the OTP sent to your registered email"}
             {step===3 && "Create a secure new password"}
          </p>
        </div>

        {step == 1 && (
          <div className='space-y-6'>
                <div>
                     <label htmlFor="email" className='block text-gray-700 text-sm font-bold mb-2 ml-1'>Email Address</label>
                     <input type="email" className='w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium' placeholder='name@example.com' onChange={(e)=>setEmail(e.target.value)} value={email} required/>
                </div>
                
                {/* Notification Method Selection */}
                <div className='bg-gray-50 p-4 rounded-xl border border-gray-200'>
                  <label className='block text-gray-700 text-xs font-bold uppercase tracking-wider mb-3'>Receive OTP via:</label>
                  <div className='flex gap-4'>
                    {['email', 'sms', 'both'].map((method) => (
                      <label key={method} className='flex items-center gap-2 cursor-pointer'>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${notificationMethod === method ? 'border-orange-500' : 'border-gray-300'}`}>
                              {notificationMethod === method && <div className='w-3 h-3 bg-orange-500 rounded-full' />}
                             <input
                                type="radio"
                                name="notificationMethod"
                                value={method}
                                checked={notificationMethod === method}
                                onChange={(e) => setNotificationMethod(e.target.value)}
                                className="hidden"
                              />
                        </div>
                        <span className='text-sm font-medium capitalize text-gray-700'>{method}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <button className={`w-full bg-orange-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-orange-500/30 hover:bg-orange-700 transition-all hover:scale-[1.02] active:scale-[0.98]`} onClick={handleSendOtp} disabled={loading}>
                    {loading?<ClipLoader size={20} color='white'/>:"Send OTP"}
                </button>
                 {err && <p className='text-red-500 text-center text-xs font-bold'>*{err}</p>}
          </div>
        )}

        {step == 2 && (
          <div className='space-y-6 animate-in slide-in-from-right-4'>
                 <div>
                    <label htmlFor="otp" className='block text-gray-700 text-sm font-bold mb-2 ml-1'>Verification Code</label>
                    <input type="text" className='w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium text-center tracking-[0.5em] text-lg' placeholder='• • • • • •' onChange={(e)=>setOtp(e.target.value)} value={otp} required maxLength={6}/>
                </div>
                <button className={`w-full bg-orange-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-orange-500/30 hover:bg-orange-700 transition-all hover:scale-[1.02] active:scale-[0.98]`} onClick={handleVerifyOtp} disabled={loading}>
                    {loading?<ClipLoader size={20} color='white'/>:"Verify Code"}
                </button>
                {err && <p className='text-red-500 text-center text-xs font-bold'>*{err}</p>}
                
                <p className='text-center text-xs text-gray-500 cursor-pointer hover:text-orange-600' onClick={()=>setStep(1)}>
                    Wrong Email? <span className='font-bold'>Change it</span>
                </p>
          </div>
        )}

        {step == 3 && (
          <div className='space-y-6 animate-in slide-in-from-right-4'>
                 <div>
                    <label htmlFor="newPassword" className='block text-gray-700 text-sm font-bold mb-2 ml-1'>New Password</label>
                    <input type="password" className='w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium' placeholder='Enter new password' onChange={(e)=>setNewPassword(e.target.value)} value={newPassword}/>
                </div>
                <div>
                    <label htmlFor="ConfirmPassword" className='block text-gray-700 text-sm font-bold mb-2 ml-1'>Confirm Password</label>
                    <input type="password" className='w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium' placeholder='Confirm new password' onChange={(e)=>setConfirmPassword(e.target.value)} value={confirmPassword} required/>
                </div>
                <button className={`w-full bg-orange-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-orange-500/30 hover:bg-orange-700 transition-all hover:scale-[1.02] active:scale-[0.98]`} onClick={handleResetPassword} disabled={loading}>
                     {loading?<ClipLoader size={20} color='white'/>:"Reset Password"}
                </button>
                {err && <p className='text-red-500 text-center text-xs font-bold'>*{err}</p>}
          </div>
        )}
      </div>
    </div>
  )
}

export default ForgotPassword
