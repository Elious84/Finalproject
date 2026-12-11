import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import CardNav from '../components/CardNav';
import LoadingSpinner from '../components/LoadingSpinner';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import Footer from '../sections/Footer';
import LockIcon from '../assets/lock-closed.svg';

const Profile = () => {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    firstname: '',
    email: ''
  });

  // Password change states
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: ''
  });

  // Redirect if not authenticated (but only after loading is complete)
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
      return;
    }

    // Fetch fresh user data to ensure we have all fields
    const fetchUserData = async () => {
      setIsLoadingData(true);
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await axios.get(`${API_BASE_URL}/api/user`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.data.success) {
            const freshUser = response.data.data.user;
            console.log('Profile: Fresh user data from API:', freshUser);

            // Update localStorage with fresh data
            localStorage.setItem('user', JSON.stringify(freshUser));

            // Initialize form data with fresh user info
            setFormData({
              name: freshUser.name || '',
              firstname: freshUser.firstname || '',
              email: freshUser.email || ''
            });
            console.log('Profile: Form data set with firstname:', freshUser.firstname);
          }
        }
      } catch (error) {
        console.error('Error fetching fresh user data:', error);
        // Fallback to existing user data
        if (user) {
          console.log('Profile: Fallback to existing user data:', user);
          setFormData({
            name: user.name || '',
            firstname: user.firstname || '',
            email: user.email || ''
          });
          console.log('Profile: Form data set with firstname (fallback):', user.firstname);
        }
      } finally {
        setIsLoadingData(false);
      }
    };

    if (!loading && isAuthenticated) {
      fetchUserData();
    }
  }, [loading, isAuthenticated, user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Reset form data if canceling
      if (user) {
        setFormData({
          name: user.name || '',
          firstname: user.firstname || '',
          email: user.email || ''
        });
      }
    }
    setIsEditing(!isEditing);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_BASE_URL}/api/user/profile`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        // Update user data in localStorage
        const updatedUser = { ...user, ...formData };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        // Trigger storage event to update auth state
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'user',
          newValue: JSON.stringify(updatedUser)
        }));

        setSuccess('Profile updated successfully!');
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Profile update error:', error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Failed to update profile. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file.');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image file size must be less than 5MB.');
        return;
      }

      setAvatarFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;

    console.log('Starting avatar upload...', avatarFile);
    setIsUploadingAvatar(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const formData = new FormData();
      formData.append('avatar', avatarFile);

      console.log('Sending request to:', `${API_BASE_URL}/api/user/avatar`);
      console.log('With token:', token ? 'Present' : 'Missing');

      const response = await axios.post(
        `${API_BASE_URL}/api/user/avatar`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      console.log('Upload response:', response.data);

      if (response.data.success) {
        // Update user data in localStorage
        const updatedUser = { ...user, image_url: response.data.data.image_url };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        // Trigger storage event to update auth state
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'user',
          newValue: JSON.stringify(updatedUser)
        }));

        setSuccess('Avatar updated successfully!');
        setAvatarFile(null);
        setAvatarPreview(null);
      }
    } catch (error) {
      console.error('Avatar upload error:', error);
      console.error('Error response:', error.response?.data);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Failed to upload avatar. Please try again.');
      }
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const cancelAvatarUpload = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const deleteAvatar = async () => {
    if (!window.confirm('Are you sure you want to remove your avatar?')) {
      return;
    }

    console.log('Starting avatar deletion...');
    setIsUploadingAvatar(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      console.log('Sending delete request to:', `${API_BASE_URL}/api/user/avatar`);
      const response = await axios.delete(
        `${API_BASE_URL}/api/user/avatar`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      console.log('Delete response:', response.data);

      if (response.data.success) {
        // Update user data in localStorage
        const updatedUser = { ...user, image_url: null };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        // Trigger storage event to update auth state
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'user',
          newValue: JSON.stringify(updatedUser)
        }));

        setSuccess('Avatar removed successfully!');
        // Clear any pending upload
        setAvatarFile(null);
        setAvatarPreview(null);
      }
    } catch (error) {
      console.error('Avatar deletion error:', error);
      console.error('Error response:', error.response?.data);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Failed to remove avatar. Please try again.');
      }
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Password change handlers
  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setIsChangingPassword(true);
    setError('');
    setSuccess('');

    // Validate passwords match
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      setError('New passwords do not match.');
      setIsChangingPassword(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_BASE_URL}/api/user/password`,
        passwordData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setSuccess('Password changed successfully!');
        setShowPasswordForm(false);
        setPasswordData({
          current_password: '',
          new_password: '',
          new_password_confirmation: ''
        });
      }
    } catch (error) {
      console.error('Password change error:', error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Failed to change password. Please try again.');
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  const cancelPasswordChange = () => {
    setShowPasswordForm(false);
    setPasswordData({
      current_password: '',
      new_password: '',
      new_password_confirmation: ''
    });
    setError('');
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size={48} className="text-purple-500 mb-4" />
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // If not authenticated after loading, redirect will happen via useEffect
  // But we can also return null to prevent flash of content
  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-[#C174F2]/10">
      {/* Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 w-full">
        <CardNav
          logo="JEB"
          logoAlt="JEB"
          baseColor="#fff"
          menuColor="#000"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          ease="power3.out"
        />
      </div>

      {/* Loading overlay for data fetching */}
      {isLoadingData && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-40">
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center shadow-sm">
            <LoadingSpinner size={32} className="text-[#C174F2] mb-3" />
            <p className="text-gray-600">Fetching your latest profile data...</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="pt-35 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Profile</h1>
            <p className="text-gray-600">Manage your account information</p>
          </div>

          {/* Profile Card */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            {/* Header with avatar */}
            <div className="px-8 py-6 border-b border-gray-100 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative group">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-3xl overflow-hidden">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Avatar preview"
                          className="w-full h-full object-cover"
                        />
                      ) : user?.image_url ? (
                        <img
                          src={user.image_url}
                          alt="User avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-2xl">
                          👤
                        </div>
                      )}
                    </div>

                    {/* Avatar upload overlay */}
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <label className="cursor-pointer text-white text-sm text-center">
                        <div className="w-6 h-6 mx-auto mb-1">
                          <svg className="w-full h-full" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21C3 22.11 3.89 23 5 23H19C20.11 23 21 22.11 21 21V9M19 9H14V4H19V9Z"/>
                          </svg>
                        </div>
                        <span className="text-xs">Change</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {formData.firstname} {formData.name}
                    </h2>
                    <p className="text-gray-600">{formData.email}</p>
                  </div>
                </div>

                {/* Remove avatar button - positioned on the right */}
                {!avatarFile && user?.image_url && (
                  <button
                    type="button"
                    onClick={deleteAvatar}
                    disabled={isUploadingAvatar}
                    className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isUploadingAvatar ? (
                      <>
                        <LoadingSpinner size={16} className="text-white" />
                        <span>Removing...</span>
                      </>
                    ) : (
                      <>
                        <span>Remove Avatar</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Avatar upload controls */}
              {avatarFile && (
                <div className="mt-4 flex items-center justify-center space-x-3">
                  <button
                    type="button"
                    onClick={handleAvatarUpload}
                    disabled={isUploadingAvatar}
                    className="px-4 py-2 rounded-lg border border-[#C174F2]/30 bg-white text-[#C174F2] hover:bg-[#C174F2]/5 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isUploadingAvatar ? (
                      <>
                        <LoadingSpinner size={16} className="text-[#C174F2]" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <span>Save Avatar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={cancelAvatarUpload}
                    className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Form Content */}
            <div className="p-8">
              {/* Success/Error Messages */}
              {success && (
                <div className="mb-6 p-4 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                  {success}
                </div>
              )}
              {error && (
                <div className="mb-6 p-4 rounded-lg border border-red-200 bg-red-50 text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* First Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstname"
                      value={formData.firstname}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] ${
                        !isEditing ? 'bg-gray-50 text-gray-600 border-gray-200' : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] ${
                        !isEditing ? 'bg-gray-50 text-gray-600 border-gray-200' : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>

                  {/* Email */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] ${
                        !isEditing ? 'bg-gray-50 text-gray-600 border-gray-200' : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>

                  {/* Role (Non-editable) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role
                    </label>
                    <div className="flex items-center">
                      <input
                        type="text"
                        value={user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Not specified'}
                        disabled
                        className="w-full px-4 py-2 border rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed border-gray-200"
                      />
                      <div className="ml-2 text-gray-400">
                        <img src={LockIcon} alt="Locked" className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Role cannot be modified</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 mt-8">
                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={handleEditToggle}
                      className="px-6 py-2 rounded-lg bg-[#C174F2] text-white hover:bg-[#b15be9] transition-colors duration-200 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                      </svg>
                      <span>Edit Profile</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleEditToggle}
                        className="px-6 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="px-6 py-2 rounded-lg bg-[#C174F2] text-white hover:bg-[#b15be9] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isLoading ? (
                          <>
                            <LoadingSpinner size={16} className="text-white" />
                            <span>Saving...</span>
                          </>
                        ) : (
                          <>
                            <span>Save Changes</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Password Change Section */}
          <div className="mt-8 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-100 bg-white">
              <h3 className="text-xl font-semibold text-gray-900">Security</h3>
              <p className="text-gray-600 mt-1">Manage your password and security settings</p>
            </div>

            <div className="p-8">
              {!showPasswordForm ? (
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900">Password</h4>
                    <p className="text-gray-600">Change your account password</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswordForm(true)}
                    className="px-6 py-2 rounded-lg bg-[#C174F2] text-white hover:bg-[#b15be9] transition-colors duration-200 flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1M12 7C13.4 7 14.8 8.6 14.8 10V11C15.4 11 16 11.4 16 12V16C16 16.6 15.6 17 15 17H9C8.4 17 8 16.6 8 16V12C8 11.4 8.4 11 9 11V10C9 8.6 10.6 7 12 7M12 8.2C11.2 8.2 10.2 9.2 10.2 10V11H13.8V10C13.8 9.2 12.8 8.2 12 8.2Z"/>
                    </svg>
                    <span>Change Password</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePasswordSubmit}>
                  <div className="space-y-6">
                    {/* Current Password */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        name="current_password"
                        value={passwordData.current_password}
                        onChange={handlePasswordInputChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                        placeholder="Enter your current password"
                      />
                    </div>

                    {/* New Password */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        name="new_password"
                        value={passwordData.new_password}
                        onChange={handlePasswordInputChange}
                        required
                        minLength={8}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                        placeholder="Enter your new password (min 8 characters)"
                      />
                    </div>

                    {/* Confirm New Password */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        name="new_password_confirmation"
                        value={passwordData.new_password_confirmation}
                        onChange={handlePasswordInputChange}
                        required
                        minLength={8}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                        placeholder="Confirm your new password"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-4">
                      <button
                        type="button"
                        onClick={cancelPasswordChange}
                        className="px-6 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isChangingPassword}
                        className="px-6 py-2 rounded-lg bg-[#C174F2] text-white hover:bg-[#b15be9] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isChangingPassword ? (
                          <>
                            <LoadingSpinner size={16} className="text-white" />
                            <span>Changing Password...</span>
                          </>
                        ) : (
                          <>
                            <span>Change Password</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
        <Footer />
    </div>
  );
};

export default Profile;
