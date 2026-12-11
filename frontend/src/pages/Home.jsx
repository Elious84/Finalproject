import React from 'react'
import Hero from '../sections/Hero'
import Presentation from '../sections/Presentation'
import ProjectsExample from '../sections/ProjectsExample'
import Footer from '../sections/Footer'

const Home = () => {
  return (
    <div className='bg-gradient-to-br from-white via-slate-50 to-[#C174F2]/10'>
        <Hero />
        <Presentation />
        <ProjectsExample />
        <Footer />
    </div>
  )
}

export default Home