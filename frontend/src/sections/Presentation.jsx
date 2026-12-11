import React from 'react'
import workingStartupImage from '../assets/working-startup.jpg'
import { GrValidate } from "react-icons/gr";

const Presentation = () => {
  return (
    <div className='flex items-center justify-center flex-col pt-[5rem] pb-16 min-h-screen border-t-4 border-t-purple-500' id="presentation">
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='text-center mb-16'>
          <h1 className='text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-black via-slate-800 to-[#C174F2] bg-clip-text text-transparent mb-8 leading-tight px-4'>
            Why choose JEB Incubator ?
          </h1>
          <p className='text-lg sm:text-xl lg:text-2xl text-slate-600 font-medium leading-relaxed max-w-4xl mx-auto px-4'>
            We help entrepreneurs turn their projects into viable businesses through a network of partners, investors, and mentors.
          </p>
        </div>

        <div className='flex flex-col lg:flex-row justify-between items-center gap-12 lg:gap-16'>
          <div className='w-full lg:w-[55%] relative'>
            <div className='absolute inset-0 bg-gradient-to-r from-[#C174F2]/60 to-[#C174F2] rounded-3xl transform rotate-3 opacity-20'></div>
            <img
              src={workingStartupImage}
              alt="Working startup team"
              className='relative w-full h-auto object-cover rounded-3xl shadow-2xl transform transition-transform duration-300 hover:scale-105'
              loading="lazy"
            />
          </div>

          <div className='w-full lg:w-[40%] space-y-8'>
            <div className='bg-white rounded-2xl p-6 shadow-lg border-l-4 border-[#C174F2] transform transition-all duration-300 hover:shadow-xl hover:scale-105'>
              <div className='flex items-center gap-4 mb-3'>
                <div className='bg-[#C174F2]/10 p-2 rounded-full'>
                  <GrValidate className='text-[#C174F2] text-xl' />
                </div>
                <h2 className='text-xl font-bold text-black'>Discover high-potential projects</h2>
              </div>
              <p className='text-slate-600 leading-relaxed'>Each startup is carefully selected and receives personalized support to maximize its chances of success.</p>
            </div>

            <div className='bg-white rounded-2xl p-6 shadow-lg border-l-4 border-[#C174F2] transform transition-all duration-300 hover:shadow-xl hover:scale-105'>
              <div className='flex items-center gap-4 mb-3'>
                <div className='bg-[#C174F2]/10 p-2 rounded-full'>
                  <GrValidate className='text-[#C174F2] text-xl' />
                </div>
                <h2 className='text-xl font-bold text-black'>Connect to a unique ecosystem</h2>
              </div>
              <p className='text-slate-600 leading-relaxed'>Investors, partners, institutions, and talented individuals come together here to collaborate and support local and international entrepreneurship.</p>
            </div>

            <div className='bg-white rounded-2xl p-6 shadow-lg border-l-4 border-[#C174F2] transform transition-all duration-300 hover:shadow-xl hover:scale-105'>
              <div className='flex items-center gap-4 mb-3'>
                <div className='bg-[#C174F2]/10 p-2 rounded-full'>
                  <GrValidate className='text-[#C174F2] text-xl' />
                </div>
                <h2 className='text-xl font-bold text-black'>Follow the progress of startups in real time</h2>
              </div>
              <p className='text-slate-600 leading-relaxed'>Detailed profiles, news, needs, and fundraising: total transparency to better understand each project and seize opportunities.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Presentation