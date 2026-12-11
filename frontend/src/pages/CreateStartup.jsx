import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CardNav from "../components/CardNav";
import { useAuth } from '../hooks/useAuth';
import { createStartup } from '../services/userStartupService';

const CreateStartup = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    legal_status: '',
    address: '',
    email: '',
    phone: '',
    sector: '',
    maturity: '',
    website: '',
    description: '',
    social_media_url: '',
    project_status: '',
    needs: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Options for select fields
  const legalStatusOptions = [
    'SAS', 'SARL', 'SA', 'EURL', 'SNC', 'SCS', 'SCA',
    'GmbH', 'Ltd', 'SpA', 'BV', 'AS', 'Oy', 'Kft'
  ];

  const sectorOptions = [
    'DeepTech', 'FinTech', 'HealthTech', 'EdTech', 'SaaS',
    'Logistics', 'Sustainability', 'AI', 'Blockchain', 'IoT'
  ];

  const maturityOptions = [
    'Idea', 'Prototype', 'MVP', 'Product-Market Fit', 'Scale-up', 'Growth'
  ];

  const projectStatusOptions = [
    'Early Stage', 'Seed', 'Scale-up', 'Growth'
  ];

  const needsOptions = [
    'Funding', 'Mentorship', 'Strategic Partnerships', 'Talent Acquisition'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Ajouter l'ID de l'utilisateur aux données
      const startupDataWithUser = {
        ...formData,
        user_id: user.id
      };

      console.log('Création de startup avec données:', startupDataWithUser);

      const result = await createStartup(startupDataWithUser);

      if (result.success) {
        console.log('Startup créée:', result.data);
        navigate('/startup');
      } else {
        setError(result.error || 'Error creating startup');
        if (result.errors) {
          console.error('Validation errors:', result.errors);
        }
      }

    } catch (err) {
      console.error('Startup creation error:', err);
      setError('Error creating startup');
    } finally {
      setLoading(false);
    }
  };

  // Check permissions
  if (!isAuthenticated || user?.role !== 'founder') {
    return (
      <div className="min-h-screen bg-white">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />

        <div className="pt-32 pb-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Access <span className="text-[#C174F2]">Restricted</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              You must be logged in as a founder to create a startup.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <CardNav
        baseColor="#fff"
        menuColor="#333"
        buttonBgColor="#C174F2"
        buttonTextColor="#fff"
        fixed={true}
      />

      <div className="pt-32 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Create a <span className="text-[#C174F2]">Startup</span>
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Add your entrepreneurial project to the platform
            </p>
          </div>

          {/* Error messages */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-8 space-y-6">
            {/* General information */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">General Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Startup Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    placeholder="Your startup name"
                  />
                </div>

                <div>
                  <label htmlFor="legal_status" className="block text-sm font-medium text-gray-700 mb-2">
                    Legal Status
                  </label>
                  <select
                    id="legal_status"
                    name="legal_status"
                    value={formData.legal_status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                  >
                    <option value="">Select a status</option>
                    {legalStatusOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sector" className="block text-sm font-medium text-gray-700 mb-2">
                    Industry Sector *
                  </label>
                  <select
                    id="sector"
                    name="sector"
                    value={formData.sector}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                  >
                    <option value="">Select a sector</option>
                    {sectorOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="maturity" className="block text-sm font-medium text-gray-700 mb-2">
                    Maturity Level *
                  </label>
                  <select
                    id="maturity"
                    name="maturity"
                    value={formData.maturity}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                  >
                    <option value="">Select maturity level</option>
                    {maturityOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Project Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                  placeholder="Describe your project, vision, and objectives..."
                />
              </div>
            </div>

            {/* Contact information */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    placeholder="contact@startup.com"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    placeholder="+33 1 23 45 67 89"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    placeholder="123 Innovation Street, 75001 Paris, France"
                  />
                </div>

                <div>
                  <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    placeholder="https://www.startup.com"
                  />
                </div>

                <div>
                  <label htmlFor="social_media_url" className="block text-sm font-medium text-gray-700 mb-2">
                    Social Media
                  </label>
                  <input
                    type="url"
                    id="social_media_url"
                    name="social_media_url"
                    value={formData.social_media_url}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    placeholder="https://linkedin.com/company/startup"
                  />
                </div>
              </div>
            </div>

            {/* Status and needs */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Status and Needs</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="project_status" className="block text-sm font-medium text-gray-700 mb-2">
                    Project Status
                  </label>
                  <select
                    id="project_status"
                    name="project_status"
                    value={formData.project_status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                  >
                    <option value="">Select status</option>
                    {projectStatusOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="needs" className="block text-sm font-medium text-gray-700 mb-2">
                    Main Needs
                  </label>
                  <select
                    id="needs"
                    name="needs"
                    value={formData.needs}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                  >
                    <option value="">Select needs</option>
                    {needsOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate('/startup')}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Create Startup'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateStartup;