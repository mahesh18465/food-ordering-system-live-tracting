import React, { useState } from 'react'
import { FaLeaf } from "react-icons/fa";
import { FaDrumstickBite } from "react-icons/fa";
import { FaStar } from "react-icons/fa";
import { FaRegStar } from "react-icons/fa6";
import { FaMinus } from "react-icons/fa";
import { FaPlus } from "react-icons/fa";
import { FaShoppingCart } from "react-icons/fa";
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../redux/userSlice';

function FoodCard({data}) {
const [quantity,setQuantity]=useState(0)
const dispatch=useDispatch()
const {cartItems}=useSelector(state=>state.user)
    const renderStars=(rating)=>{   //r=3
        const stars=[];
        for (let i = 1; i <= 5; i++) {
           stars.push(
            (i<=rating)?(
                <FaStar className='text-yellow-500 text-lg'/>
            ):(
                <FaRegStar className='text-yellow-500 text-lg'/>
            )
           )
            
        }
return stars
    }

const handleIncrease=()=>{
    const newQty=quantity+1
    setQuantity(newQty)
}
const handleDecrease=()=>{
    if(quantity>0){
const newQty=quantity-1
    setQuantity(newQty)
    }
    
}

  return (
    <div className='w-[260px] rounded-3xl bg-white shadow-soft hover:shadow-premium transition-all duration-300 flex flex-col overflow-hidden group hover:-translate-y-1 my-2'>
      <div className='relative w-full h-[180px] overflow-hidden'>
        <div className='absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm text-[10px] font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1'>
            {data.foodType=="veg" ? <><FaLeaf className='text-green-500'/> VEG</> : <><FaDrumstickBite className='text-red-500'/> NON-VEG</>}
        </div>
        <img src={data.image} alt={data.name} className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-110'/>
        <div className='absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
      </div>

      <div className="flex-1 flex flex-col p-5">
        <div className="flex justify-between items-start mb-2">
            <h1 className='font-display font-bold text-gray-900 text-lg leading-tight truncate pr-2 flex-1'>{data.name}</h1>
            <div className='flex items-center gap-1 bg-green-50 px-1.5 py-0.5 rounded-md border border-green-100'>
                <FaStar className='text-green-600 text-[10px]'/>
                <span className='text-xs font-bold text-green-700'>{data.rating?.average || "4.2"}</span>
            </div>
        </div>
        
        <p className="text-xs text-gray-500 line-clamp-2 mb-4">Delicious {data.foodType} meal prepared with fresh ingredients.</p>

        <div className='flex items-center justify-between mt-auto pt-4 border-t border-gray-50'>
            <div className='flex flex-col'>
                <span className='text-xs text-gray-400 font-medium line-through'>₹{data.price + 50}</span>
                <span className='font-display font-bold text-gray-900 text-xl'>₹{data.price}</span>
            </div>

            {quantity === 0 ? (
                <button 
                    onClick={() => {
                        setQuantity(1);
                        dispatch(addToCart({
                             id:data._id,
                             name:data.name,
                             price:data.price,
                             image:data.image,
                             shop:data.shop,
                             quantity: 1,
                             foodType:data.foodType
                        }))
                    }}
                    className='bg-orange-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/30 hover:bg-orange-700 transition-all hover:scale-105 active:scale-95 flex items-center gap-2'
                >
                    ADD <FaPlus size={10} />
                </button>
            ) : (
                <div className='flex items-center bg-gray-900 rounded-xl overflow-hidden shadow-lg p-1'>
                    <button className='w-8 h-8 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors' onClick={handleDecrease}>
                        <FaMinus size={10}/>
                    </button>
                    <span className='w-8 text-center font-bold text-white text-sm'>{quantity}</span>
                    <button className='w-8 h-8 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors' onClick={handleIncrease}>
                        <FaPlus size={10}/>
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  )
}

export default FoodCard
