import '../index.css'
import CardNav from '../components/CardNav'
import logo from '../assets/loading.svg';
import PrismOptimized from '../components/PrismOptimized';
import { Link } from 'react-router-dom';
import { memo, useMemo } from 'react';

const Hero = () => {
  const prismProps = useMemo(() => ({
    animationType: "rotate",
    timeScale: 0.5,
    height: 3.5,
    baseWidth: 5.5,
    scale: 3.6,
    hueShift: 0,
    colorFrequency: 0,
    noise: 0,
    glow: 1,
    suspendWhenOffscreen: true
  }), []);

  return (
    <div className='h-[100vh]'>
        <div className='absolute inset-0 z-0'>
          <PrismOptimized {...prismProps} />
        </div>
      <div className='w-full'>
        <CardNav
          logo="JEB"
          logoAlt="JEB"
          baseColor="#fff"
          menuColor="#000"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          ease="power3.out"
          fixed={true}
        />
      </div>
      <div className='relative z-10 flex justify-center flex-col gap-8 items-center min-h-screen'>
        <div className='text-center max-w-4xl mx-auto px-6'>
          <h1 className='drop-shadow-lg text-shadow-lg text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-600 via-slate-800 to-[#C174F2] leading-tight mb-6 animate-pulse'>
            JEB Incubator
          </h1>
          <h2 className='text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-8 drop-shadow-lg text-shadow-lg px-2'>
            We support the startups of tomorrow
          </h2>
          <p className='text-lg sm:text-xl lg:text-2xl text-white font-medium leading-relaxed mb-10 drop-shadow-lg text-shadow-lg max-w-3xl mx-auto px-4'>
            We help entrepreneurs turn their projects into viable businesses through a network of partners, investors, and mentors.
          </p>
          <div className='flex flex-col sm:flex-row gap-4 justify-center items-center'>
            {/* <button className='px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-lg rounded-full hover:scale-105 transform transition-all duration-300 shadow-2xl hover:shadow-purple-500/50'>
              Get Started
            </button> */}
            <a href="#presentation" className='transition-duration cursor-pointer px-6 sm:px-8 py-3 sm:py-4 border-2 border-white text-white font-bold text-base sm:text-lg rounded-full hover:bg-white hover:text-gray-900 transform transition-all duration-300 backdrop-blur-sm'>
              Learn More
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(Hero);