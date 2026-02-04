import React from 'react'

function CategoryCard({name,image,onClick}) {
  return (
    <div className='w-[100px] h-[100px] md:w-[160px] md:h-[160px] rounded-3xl shrink-0 overflow-hidden bg-white shadow-soft hover:shadow-premium transition-all duration-300 relative cursor-pointer group' onClick={onClick}>
     <img src={image} alt={name} className='w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500'/>
     <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity' />
     <div className='absolute bottom-0 w-full p-3 text-center'>
        <span className='text-white text-xs md:text-base font-bold tracking-wide drop-shadow-md'>{name}</span>
     </div>
    </div>
  )
}

export default CategoryCard
