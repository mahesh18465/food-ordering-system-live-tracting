import React, { useEffect, useRef, useState } from 'react'
import Nav from './Nav'
import { categories } from '../category'
import CategoryCard from './CategoryCard'
import { FaCircleChevronLeft } from "react-icons/fa6";
import { FaCircleChevronRight } from "react-icons/fa6";
import { useSelector } from 'react-redux';
import FoodCard from './FoodCard';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../App';

function UserDashboard() {
  const {currentCity,shopInMyCity,itemsInMyCity,searchItems}=useSelector(state=>state.user)
  const cateScrollRef=useRef()
  const shopScrollRef=useRef()
  const navigate=useNavigate()
  const [showLeftCateButton,setShowLeftCateButton]=useState(false)
  const [showRightCateButton,setShowRightCateButton]=useState(false)
   const [showLeftShopButton,setShowLeftShopButton]=useState(false)
  const [showRightShopButton,setShowRightShopButton]=useState(false)
  const [updatedItemsList,setUpdatedItemsList]=useState([])

const handleFilterByCategory=(category)=>{
if(category=="All"){
  setUpdatedItemsList(itemsInMyCity)
}else{
  const filteredList=itemsInMyCity?.filter(i=>i.category===category)
  setUpdatedItemsList(filteredList)
}

}

useEffect(()=>{
setUpdatedItemsList(itemsInMyCity)
},[itemsInMyCity])


  const updateButton=(ref,setLeftButton,setRightButton)=>{
const element=ref.current
if(element){
setLeftButton(element.scrollLeft>0)
setRightButton(element.scrollLeft+element.clientWidth<element.scrollWidth)

}
  }
  const scrollHandler=(ref,direction)=>{
    if(ref.current){
      ref.current.scrollBy({
        left:direction=="left"?-200:200,
        behavior:"smooth"
      })
    }
  }




  useEffect(()=>{
    if(cateScrollRef.current){
      updateButton(cateScrollRef,setShowLeftCateButton,setShowRightCateButton)
      updateButton(shopScrollRef,setShowLeftShopButton,setShowRightShopButton)
      cateScrollRef.current.addEventListener('scroll',()=>{
        updateButton(cateScrollRef,setShowLeftCateButton,setShowRightCateButton)
      })
      shopScrollRef.current.addEventListener('scroll',()=>{
         updateButton(shopScrollRef,setShowLeftShopButton,setShowRightShopButton)
      })
     
    }

    return ()=>{cateScrollRef?.current?.removeEventListener("scroll",()=>{
        updateButton(cateScrollRef,setShowLeftCateButton,setShowRightCateButton)
      })
         shopScrollRef?.current?.removeEventListener("scroll",()=>{
        updateButton(shopScrollRef,setShowLeftShopButton,setShowRightShopButton)
      })}

  },[categories])


  return (

    <div className='w-full min-h-screen flex flex-col items-center bg-[#F9FAFB] overflow-y-auto pb-20'>
      <Nav />

      {/* Hero / Search Results Section */}
      {searchItems && searchItems.length>0 && (
        <div className='w-full max-w-7xl flex flex-col gap-6 items-start p-6 bg-white shadow-soft rounded-3xl mt-24 mb-8 mx-4 animate-in fade-in slide-in-from-bottom-4'>
            <h1 className='text-gray-900 text-3xl font-display font-bold border-b border-gray-100 pb-4 w-full'>
              Search Results
            </h1>
            <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center'>
              {searchItems.map((item)=>(
                <FoodCard data={item} key={item._id}/>
              ))}
            </div>
        </div>
      )}

      {/* Main Content Container */}
      <div className='w-full max-w-7xl flex flex-col gap-12 px-4 md:px-8 pt-[100px]'>
          
          {/* Inspiration / Categories */}
          <section className='flex flex-col gap-6 w-full'>
            <div className='flex justify-between items-end'>
                 <div>
                    <h2 className='text-gray-900 text-2xl md:text-3xl font-display font-bold'>Inspiration for your first order</h2>
                    <p className='text-gray-500 text-sm mt-1'>Explore top categories</p>
                 </div>
                 <div className='flex gap-2'>
                    {showLeftCateButton && <button className='w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-700' onClick={()=>scrollHandler(cateScrollRef,"left")}><FaCircleChevronLeft size={24}/></button>}
                    {showRightCateButton && <button className='w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-700' onClick={()=>scrollHandler(cateScrollRef,"right")}><FaCircleChevronRight size={24}/></button>}
                 </div>
            </div>
            
            <div className='w-full flex overflow-x-auto gap-6 pb-4 scroll-smooth px-2' ref={cateScrollRef}>
                {categories.map((cate, index) => (
                  <CategoryCard name={cate.category} image={cate.image} key={index} onClick={()=>handleFilterByCategory(cate.category)}/>
                ))}
            </div>
          </section>

          {/* Best Shops */}
          <section className='flex flex-col gap-6 w-full'>
             <div className='flex justify-between items-end'>
                <h2 className='text-gray-900 text-2xl md:text-3xl font-display font-bold'>Best Shops in <span className='text-brand-primary'>{currentCity}</span></h2>
                <div className='flex gap-2'>
                    {showLeftShopButton &&  <button className='w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-700' onClick={()=>scrollHandler(shopScrollRef,"left")}><FaCircleChevronLeft size={24}/></button>}
                    {showRightShopButton &&  <button className='w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-gray-50 text-gray-700' onClick={()=>scrollHandler(shopScrollRef,"right")}><FaCircleChevronRight size={24}/></button>}
                </div>
             </div>

             <div className='w-full flex overflow-x-auto gap-6 pb-4 px-2' ref={shopScrollRef}>
                {shopInMyCity?.map((shop, index) => (
                  <CategoryCard name={shop.name} image={shop.image} key={index} onClick={()=>navigate(`/shop/${shop._id}`)}/>
                ))}
             </div>
          </section>

          {/* Suggested Items */}
          <section className='flex flex-col gap-6 w-full mb-10'>
             <h2 className='text-gray-900 text-2xl md:text-3xl font-display font-bold'>Suggested Food Items</h2>
             <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 justify-items-center'>
                {updatedItemsList?.map((item,index)=>(
                  <FoodCard key={index} data={item}/>
                ))}
             </div>
          </section>
      </div>
    </div>
  )
}

export default UserDashboard
