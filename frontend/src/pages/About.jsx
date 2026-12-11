import React, { useState } from 'react'
import CardNav from '../components/CardNav'
import Footer from '../sections/Footer'
import TextType from '../components/TextType'
import { API_BASE_URL } from '../config/api'

import { MdEmail } from "react-icons/md";
import { FaPhoneVolume } from "react-icons/fa6";
import { FaLocationDot } from "react-icons/fa6";

const About = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setSubmitStatus({
          type: 'success',
          message: data.message,
          details: data.details
        });
        setFormData({ name: '', email: '', message: '' });
      } else {
        setSubmitStatus({
          type: 'error',
          message: data.message || 'Failed to send message',
          errors: data.errors
        });
      }
    } catch (error) {
      setSubmitStatus({
        type: 'error',
        message: 'Connection error. Please try again.',
        details: 'Unable to connect to the server.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const teamMembers = [
    {
      name: "Markus Kohler",
      role: "Deputy Manager - DSI"
    },
    {
      name: "Bylel Jourdin",
      role: "Lead Developer"
    },
    {
      name: "Elena Enka",
      role: "JEB Special Manager"
    },
    {
        name: "Javier Barrera",
        role: "Head Manager"
    }
  ]

  return (
    <div className='bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10 min-h-screen'>
      {/* Navigation */}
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
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-10">

        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-black via-slate-800 to-[#C174F2] bg-clip-text text-transparent mb-8 leading-tight px-4">
            What's JEB Incubator ?
          </h1>
            <TextType text={"JEB Incubator Platform is a comprehensive startup ecosystem that connects entrepreneurs, investors, and administrators in a unified digital environment."}
                typingSpeed={20}
                pauseDuration={200}
                showCursor={true}
                cursorCharacter='|'
                textColors={"#1e2939"}
                className='md:text-xl sm:text-lg text-md bg-gradient-to-r from-black via-slate-800 to-[#C174F2] bg-clip-text text-transparent mb-8 leading-tight px-4'
            />
        </div>

        {/* Mission & Vision Section */}
        <div className="p-8 mb-16 shadow-md rounded-2xl hover:shadow-[#C174F2] transition-[0.2]">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Mission & Vision</h2>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Mission */}
            <div>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-[#C174F2]/10 rounded-full flex items-center justify-center mr-4">
                  <div className="w-3 h-3 bg-[#C174F2] rounded-full"></div>
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Our Mission</h3>
              </div>
              <p className="text-lg text-gray-600 mb-4">
                Facilitate startup discovery, networking and business development through user-friendly
                interfaces and robust management capabilities.
              </p>
              <p className="text-gray-600 text-lg">
                We connect entrepreneurs, investors and administrators in a unified digital environment
                to accelerate innovation.
              </p>
            </div>

            {/* Vision */}
            <div>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-[#C174F2]/10 rounded-full flex items-center justify-center mr-4">
                  <div className="w-4 h-4 bg-gradient-to-br from-[#C174F2] to-[#A855F7] rounded-full"></div>
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Our Vision</h3>
              </div>
              <p className="text-lg text-gray-600 mb-4">
                Become the reference platform for the European entrepreneurial ecosystem,
                creating a bridge between innovation and investment.
              </p>
              <p className="text-gray-600 text-lg">
                We aspire to democratize access to funding and create an environment where every
                innovative idea can find the resources needed to thrive.
              </p>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="p-8 mb-16 shadow-md rounded-2xl hover:shadow-[#C174F2] transition-[0.2]">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Our Team</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="group relative">
                <div className="bg-gradient-to-br from-[#C174F2]/5 to-[#A855F7]/5 rounded-xl p-6 border-l-4 border-[#C174F2] hover:shadow-lg transition-all duration-300 hover:transform hover:scale-105">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 bg-gradient-to-br from-[#C174F2] to-[#A855F7] rounded-lg flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-xl">{member.name.split(' ').map(n => n[0]).join('')}</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-gray-800 mb-1 group-hover:text-[#C174F2] transition-colors">
                        {member.name}
                      </h3>
                      <p className="text-[#C174F2] font-semibold text-sm">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-2 h-2 bg-[#C174F2] rounded-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Section */}
        <div className="shadow-md rounded-2xl hover:shadow-[#C174F2] transition-[0.2] text-black p-8">
          <h2 className="text-3xl font-bold mb-8 text-center">Contact Us</h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div>
              <h3 className="text-xl font-semibold mb-6">Contact Information</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-4"><MdEmail /></span>
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="opacity-90">contact@jeb-incubator.com</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-2xl mr-4"><FaPhoneVolume /></span>
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="opacity-90">+33 1 23 45 67 89</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center mr-4">
                    <div className="w-3 h-3 bg-white rounded-full"><FaLocationDot /></div>
                  </div>
                  <div>
                    <p className="font-medium">Address</p>
                    <p className="opacity-90">123 Innovation Street<br/>75001 Paris, France</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <h3 className="text-xl font-semibold mb-6">Send us a Message</h3>
              
              {/* Status Messages */}
              {submitStatus && (
                <div className={`p-4 rounded-lg mb-6 ${
                  submitStatus.type === 'success' 
                    ? 'bg-green-100 text-green-800 border border-green-300' 
                    : 'bg-red-100 text-red-800 border border-red-300'
                }`}>
                  <p className="font-semibold">{submitStatus.message}</p>
                  {submitStatus.details && (
                    <p className="text-sm mt-1">{submitStatus.details}</p>
                  )}
                  {submitStatus.errors && (
                    <ul className="text-sm mt-2 list-disc list-inside">
                      {Object.entries(submitStatus.errors).map(([field, errors]) => (
                        <li key={field}>{errors.join(', ')}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-lg border-[#E4BEF8] border-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#C174F2] disabled:opacity-50"
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Your email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-lg border-[#E4BEF8] border-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#C174F2] disabled:opacity-50"
                />
                <textarea
                  name="message"
                  placeholder="Your message"
                  rows="4"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-lg border-[#E4BEF8] border-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#C174F2] resize-none disabled:opacity-50"
                ></textarea>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className={`cursor-pointer w-full px-6 py-3 rounded-lg font-semibold transition-colors ${
                    isSubmitting 
                      ? 'bg-gray-400 text-white cursor-not-allowed' 
                      : 'bg-white text-[#C174F2] hover:bg-[#C174F2] hover:text-white'
                  }`}
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default About
