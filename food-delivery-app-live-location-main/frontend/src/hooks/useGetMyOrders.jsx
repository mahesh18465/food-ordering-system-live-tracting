import axios from 'axios'
import React, { useEffect } from 'react'
import { serverUrl } from '../App'
import { useDispatch, useSelector } from 'react-redux'
import { setMyOrders, setUserData } from '../redux/userSlice'
import { setMyShopData } from '../redux/ownerSlice'

function useGetMyOrders() {
    const dispatch=useDispatch()
    const {userData}=useSelector(state=>state.user)
  useEffect(()=>{
  const fetchOrders=async () => {
    try {
      // Only fetch orders for users who have order history (users and owners)
      // Delivery boys have a separate system for tracking their assignments
      if (userData?.role === 'user' || userData?.role === 'owner') {
        const result=await axios.get(`${serverUrl}/api/order/my-orders`,{withCredentials:true})
        dispatch(setMyOrders(result.data))
      }

    } catch (error) {
        console.log(error)
    }
}
  fetchOrders()

 
  
  },[userData])
}

export default useGetMyOrders