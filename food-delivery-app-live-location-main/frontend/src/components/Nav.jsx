import React, { useEffect, useState } from 'react'
import { FaLocationDot } from "react-icons/fa6";
import { IoIosSearch } from "react-icons/io";
import { FiShoppingCart } from "react-icons/fi";
import { useDispatch, useSelector } from 'react-redux';
import { RxCross2 } from "react-icons/rx";
import axios from 'axios';
import { serverUrl } from '../App';
import { setSearchItems, setUserData } from '../redux/userSlice';
import { FaPlus } from "react-icons/fa6";
import { TbReceipt2 } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';
import logo from '../assets/FOOD EXPRESS-LOGO.png';
function Nav() {
    const { userData, currentCity ,cartItems} = useSelector(state => state.user)
        const { myShopData} = useSelector(state => state.owner)
    const [showInfo, setShowInfo] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [query,setQuery]=useState("")
    const dispatch = useDispatch()
    const navigate=useNavigate()
    const handleLogOut = async () => {
        try {
            const result = await axios.get(`${serverUrl}/api/auth/signout`, { withCredentials: true })
            dispatch(setUserData(null))
        } catch (error) {
            console.log(error)
        }
    }

    const handleSearchItems=async () => {
      try {
        const result=await axios.get(`${serverUrl}/api/item/search-items?query=${query}&city=${currentCity}`,{withCredentials:true})
    dispatch(setSearchItems(result.data))
      } catch (error) {
        console.log(error)
      }
    }

    useEffect(()=>{
        if(query){
handleSearchItems()
        }else{
              dispatch(setSearchItems(null))
        }

    },[query])

    return (
        <div className='w-full h-[80px] flex items-center justify-between md:justify-center gap-[30px] px-[20px] fixed top-0 z-[9999] glass transition-all'>

            {showSearch && userData.role == "user" && <div className='w-[90%] h-[70px] bg-white shadow-soft rounded-2xl items-center gap-[20px] flex fixed top-[80px] left-[5%] md:hidden z-50 animate-in slide-in-from-top-2'>
                <div className='flex items-center w-[30%] overflow-hidden gap-[10px] px-[15px] border-r border-gray-200'>
                    <FaLocationDot size={20} className="text-orange-600" />
                    <div className='w-[80%] truncate text-sm font-medium text-gray-700'>{currentCity}</div>
                </div>
                <div className='w-[80%] flex items-center gap-[10px] px-2'>
                    <IoIosSearch size={22} className='text-gray-400' />
                    <input type="text" placeholder='Search...' className='px-2 text-gray-700 outline-none w-full bg-transparent font-medium' onChange={(e)=>setQuery(e.target.value)} value={query}/>
                </div>
            </div>}

            {/* Logo */}
            <img src={logo} alt='Food Express Logo' className='h-[50px] object-contain hover:scale-105 transition-transform cursor-pointer' onClick={() => navigate('/')} />
            
            {/* Desktop Search Bar */}
            {userData.role == "user" && <div className='md:w-[50%] lg:w-[40%] h-[50px] bg-gray-100/50 hover:bg-white border border-transparent hover:border-gray-200 shadow-sm hover:shadow-soft rounded-full items-center gap-[15px] hidden md:flex transition-all duration-300 px-4'>
                <div className='flex items-center max-w-[150px] overflow-hidden gap-[8px] pr-4 border-r border-gray-300'>
                    <FaLocationDot size={16} className="text-orange-600" />
                    <div className='truncate text-sm font-semibold text-gray-700 cursor-pointer'>{currentCity}</div>
                </div>
                <div className='flex-1 flex items-center gap-[10px]'>
                    <IoIosSearch size={20} className='text-gray-400' />
                    <input type="text" placeholder='Search for food, groceries...' className='text-sm text-gray-700 outline-none w-full bg-transparent placeholder:text-gray-400' onChange={(e)=>setQuery(e.target.value)} value={query}/>
                </div>
            </div>}

            {/* Right Actions */}
            <div className='flex items-center gap-5'>
                {userData.role == "user" && (showSearch ? 
                    <button className='p-2 bg-gray-100 rounded-full md:hidden'><RxCross2 size={22} className='text-gray-600' onClick={() => setShowSearch(false)} /></button> : 
                    <button className='p-2 bg-gray-100 rounded-full md:hidden'><IoIosSearch size={22} className='text-orange-600' onClick={() => setShowSearch(true)} /></button>)
                }

                {userData.role == "owner"? <>
                 {myShopData && <> <button className='hidden md:flex items-center gap-2 px-4 py-2 cursor-pointer rounded-full bg-orange-600 text-white font-medium shadow-lg hover:shadow-orange-500/30 transition-all hover:-translate-y-0.5' onClick={()=>navigate("/add-item")}>
                        <FaPlus size={16} />
                        <span>Add Item</span>
                    </button>
                      <button className='md:hidden flex items-center p-3 cursor-pointer rounded-full bg-orange-600 text-white shadow-lg' onClick={()=>navigate("/add-item")}>
                        <FaPlus size={18} />
                    </button></>}
                   
                    <div className='hidden md:flex items-center gap-2 cursor-pointer px-4 py-2 rounded-full hover:bg-gray-100 text-gray-700 font-medium transition-colors' onClick={()=>navigate("/my-orders")}>
                      <TbReceipt2 size={20}/>
                      <span>Orders</span>
                    </div>
                     <div className='md:hidden flex items-center p-2 cursor-pointer rounded-full hover:bg-gray-100 text-gray-700' onClick={()=>navigate("/my-orders")}>
                      <TbReceipt2 size={24}/>
                    </div>
                </>: (
                    <>
                 {userData.role=="user" &&    <div className='relative cursor-pointer p-2 hover:bg-gray-100 rounded-full transition-colors group' onClick={()=>navigate("/cart")}>
                    <FiShoppingCart size={24} className='text-gray-700 group-hover:text-orange-600 transition-colors' />
                    {cartItems.length > 0 && <span className='absolute top-0 right-0 h-5 w-5 bg-red-500 text-white text-[10px] mobile:text-[12px] font-bold flex items-center justify-center rounded-full border-2 border-white'>{cartItems.length}</span>}
                </div>}   
           
                <button className='hidden md:block px-4 py-2 rounded-full hover:bg-gray-100 text-gray-700 text-sm font-semibold transition-colors' onClick={()=>navigate("/my-orders")}>
                    My Orders
                </button>
                    </>
                )}

                {/* Profile */}
                <div className='w-[42px] h-[42px] rounded-full flex items-center justify-center bg-gradient-to-br from-orange-400 to-orange-600 text-white text-[18px] shadow-lg shadow-orange-500/20 font-bold cursor-pointer hover:ring-4 ring-orange-100 transition-all' onClick={() => setShowInfo(prev => !prev)}>
                    {userData?.fullName.slice(0, 1)}
                </div>
                
                {showInfo && <div className={`fixed top-[85px] right-[20px] w-[200px] bg-white shadow-premium border border-gray-100 rounded-2xl p-2 flex flex-col gap-1 z-[9999] animate-in fade-in zoom-in-95 duration-200`}>
                    <div className='px-4 py-3 border-b border-gray-100 mb-1'>
                        <p className='text-xs text-gray-400 font-medium uppercase tracking-wider'>Signed in as</p>
                        <p className='text-sm font-bold text-gray-900 truncate'>{userData.fullName}</p>
                    </div>
                    {userData.role=="user" && <div className='md:hidden px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer' onClick={()=>navigate("/my-orders")}>My Orders</div>}
                    <div className='px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors' onClick={handleLogOut}>Log Out</div>
                </div>}

            </div>
        </div>
    )
}


export default Nav
