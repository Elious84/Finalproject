import React from 'react'
import logo from '../assets/logo.png';

const Footer = () => {
  return (
    <div className='pt-[8rem]'>
        <div className='bg-[#EED5FB] px-4 sm:px-6 md:px-8 lg:px-16 xl:px-[10rem] py-6 sm:py-8 lg:py-[2rem]'>
            <div className='max-w-7xl mx-auto'>
                <div className='grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12'>
                    {/* Logo and description section */}
                    <div className='lg:col-span-1'>
                        <div className='flex flex-col gap-4'>
                            <div className='max-w-12'>
                                <img src={logo} alt="JEB Incubator Logo" className='w-full h-auto' />
                            </div>
                            <p className='font-semibold text-sm sm:text-base'>Where innovation meets opportunity.</p>
                            <p className='text-xs sm:text-sm text-gray-600'>© 2025 JEB Incubator. All rights reserved.</p>
                        </div>
                    </div>

                    {/* Navigation sections */}
                    <div className='lg:col-span-3'>
                        <div className='grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6'>
                            <div className='flex flex-col'>
                                <h2 className='font-semibold pb-3 text-base lg:text-lg'>Public Area</h2>
                                <div className='space-y-2'>
                                    <a href='/projects-catalog' className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>Browse Startups</a>
                                    <a href='/news-catalog' className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>News Feed</a>
                                    <a href='/events-calendar' className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>Events Calendar</a>
                                    <a href='/about' className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>About</a>
                                </div>
                            </div>
                            <div className='flex flex-col'>
                                <h2 className='font-semibold pb-3 text-base lg:text-lg'>Startup Area</h2>
                                <div className='space-y-2'>
                                    <a className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>Opportunity Tracking</a>
                                    <a className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>Startup profile</a>
                                    <a className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>Internal Messaging</a>
                                </div>
                            </div>
                            <div className='flex flex-col'>
                                <h2 className='font-semibold pb-3 text-base lg:text-lg'>Connect</h2>
                                <div className='space-y-2'>
                                    <a className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>X (Twitter)</a>
                                    <a className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>LinkedIn</a>
                                    <a className='hover:underline cursor-pointer transition-colors text-sm sm:text-base block'>Support</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}

export default Footer