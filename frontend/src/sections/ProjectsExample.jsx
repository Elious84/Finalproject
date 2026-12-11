import React, { useEffect, useState } from 'react'
import { getStartups } from '../services/startupService'
import loadingSvg from '../assets/loading.svg'

const ProjectsExample = () => {
  const [startups, setStartups] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        console.log('ProjectsExample: Starting to load startups...')
        setIsLoading(true)
        setError(null)
        const data = await getStartups({})
        console.log('ProjectsExample: Received data:', data)
        setStartups(Array.isArray(data) ? data.slice(0, 4) : [])
      } catch (e) {
        console.error('ProjectsExample: Error loading startups:', e)
        setError(e?.message || 'Failed to load projects')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className='pt-[10rem]'>
        <h1 className='text-center text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-black via-slate-800 to-[#C174F2] bg-clip-text text-transparent mb-8 leading-tight px-4'>
            Discover the startups shaping the future.
        </h1>
        <div className='flex flex-col lg:flex-row items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-8 pt-[3rem]'>
            <div className='w-full lg:w-1/2 space-y-6'>
                <p className='text-lg sm:text-xl text-slate-600 font-medium leading-relaxed'>
                    Our incubator empowers ambitious founders to transform bold ideas into thriving businesses. From early-stage concepts to market-ready <span className='text-[#C174F2] font-semibold'>solutions</span>, each project represents the creativity and determination of tomorrow’s leaders.
                </p>
                <p className='text-lg sm:text-xl text-slate-600 font-medium leading-relaxed'>
                    <span className='text-[#C174F2] font-semibold'>Explore </span> initiatives across technology, health, sustainability, education, and beyond. Every project is carefully nurtured through mentorship, resources, and a strong network of partners, ensuring both innovation and impact.
                </p>
                <p className='text-lg sm:text-xl text-slate-600 font-medium leading-relaxed'>
                    Whether you are an investor, partner, or curious visitor, this is your gateway to discover promising ventures, follow their progress, and engage with the <span className='text-[#C174F2] font-semibold'>entrepreneurs</span> shaping a better future.
                </p>
                <div className='flex justify-center'>
                    <a
                      href="/projects-catalog"
                      className="cursor-pointer bg-gradient-to-r from-black to-slate-800 hover:from-[#C174F2] hover:to-[#C174F2] text-white font-semibold py-3 px-6 sm:px-8 rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-lg shadow-md border-2 border-transparent hover:border-[#C174F2]/40 text-sm sm:text-base flex items-center justify-center"
                    >
                        Project catalog
                    </a>
                </div>
            </div>
            <div className='w-full lg:w-1/2 flex justify-center lg:justify-end'>
                <div className='text-white w-full relative'>
                    {isLoading ? (
                      <div className='flex items-center justify-center py-10'>
                        <img src={loadingSvg} alt="Loading..." className="w-8 h-8" />
                      </div>
                    ) : error ? (
                      <div className='flex items-center justify-center text-sm text-red-400 py-10'>Failed to load</div>
                    ) : (
                      <div className='grid grid-cols-2 gap-4 w-full'>
                        {startups.map((startup) => (
                          <div key={startup.id} className='w-full h-full'>
                            <div className="rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md hover:shadow-[#C174F2] transition-all w-full h-full flex flex-col">
                              <div className="p-4 flex-1 flex flex-col">
                                <h2 className="text-base sm:text-lg font-semibold text-gray-900 line-clamp-1">{startup.name}</h2>

                                <div className="flex flex-wrap gap-2 mb-3 mt-2">
                                  {startup.sector && (
                                    <span className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[10px] sm:text-xs font-medium text-purple-700 ring-1 ring-purple-200">
                                      {startup.sector}
                                    </span>
                                  )}
                                </div>

                                <p className="text-gray-700 text-xs sm:text-sm line-clamp-4 flex-1">
                                  {startup.description}
                                </p>

                                <div className="grid grid-cols-2 gap-2 my-3 text-[10px] sm:text-xs">
                                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-2">
                                    <div className="flex items-center gap-1 mb-1">
                                      <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                      </svg>
                                      <span className="text-gray-600 font-medium">Location</span>
                                    </div>
                                    <p className="text-gray-900 truncate">{startup.location}</p>
                                  </div>

                                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-2">
                                    <div className="flex items-center gap-1 mb-1">
                                      <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                      </svg>
                                      <span className="text-gray-600 font-medium">Maturity</span>
                                    </div>
                                    <p className="text-gray-900">{startup.maturity}</p>
                                  </div>
                                </div>

                                <div className="flex items-end justify-between pt-1">
                                  <div className="flex gap-1 flex-col">
                                    {Array.isArray(startup.founders) && startup.founders.slice(0,2).map((founder, idx) => (
                                      <p key={idx} className="text-gray-900 text-xs sm:text-sm font-medium line-clamp-1">
                                        {typeof founder === 'string' ? founder : founder?.name}
                                      </p>
                                    ))}
                                  </div>
                                  {startup.jebId ? (
                                    <a href={"/projects/" + startup.jebId} className="text-[#C174F2] hover:underline text-xs sm:text-sm font-medium">
                                      See more
                                    </a>
                                  ) : (
                                    <span className="text-gray-400 text-xs sm:text-sm font-medium cursor-not-allowed">
                                      Details unavailable
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  )
}

export default ProjectsExample