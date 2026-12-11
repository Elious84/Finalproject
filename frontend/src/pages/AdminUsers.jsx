import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CardNav from '../components/CardNav';
import { useAuth } from '../hooks/useAuth';
import { getUsers, getUserById, updateUser } from '../services/userService';
import loadingSvg from '../assets/loading.svg';

const AdminUsers = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [currentView, setCurrentView] = useState('list');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    const initializeData = async () => {
      if (authLoading) return;

      if (!isAuthenticated || user?.role !== 'admin') {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }

      if (id) {
        setCurrentView('edit');
        const u = await getUserById(id);
        setEditingUser(u);
        setIsEditOpen(true);
        setLoading(false);
      } else {
        setCurrentView('list');
        // Load users with fresh data for admin
        await loadUsers(false);
      }
    };

    initializeData();
  }, [isAuthenticated, user, authLoading, id]);

  const loadUsers = async (useCache = false) => {
    setLoading(true);
    try {
      // For admin pages, skip cache to ensure fresh data
      const data = await getUsers({}, !useCache);
      setUsers(data);
      setFilteredUsers(data);
      setError('');
    } catch (err) {
      console.error('Error loading users:', err);
      setError('Error loading users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = users;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(u =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.firstname || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    }

    if (selectedRole) {
      filtered = filtered.filter(u => (u.role || '').toLowerCase() === selectedRole.toLowerCase());
    }

    setFilteredUsers(filtered);
  }, [users, searchQuery, selectedRole]);

  const getUniqueRoles = () => {
    return [...new Set(users.map(u => u.role).filter(Boolean))];
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      // TODO: Implement delete API
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Error deleting user');
    }
  };

  const handleEditUser = (userId) => {
    navigate(`/admin/users/${userId}`);
  };

  const handleFieldChange = (field, value) => {
    setEditingUser(prev => ({ ...prev, [field]: value }));
  };

  const handleCloseEdit = () => {
    setIsEditOpen(false);
    setEditingUser(null);
    navigate('/admin/users');
  };

  const submitEdit = async () => {
    if (!editingUser) return;
    try {
      const payload = {
        name: editingUser.name,
        firstname: editingUser.firstname,
        email: editingUser.email,
        role: editingUser.role,
      };
      await updateUser(editingUser.jebId || editingUser.id, payload);
      await loadUsers(false); // Reload with fresh data
      handleCloseEdit();
    } catch (err) {
      console.error('Failed to update user', err);
      alert('Failed to update user');
    }
  };

  // Check permissions
  if ((!isAuthenticated || user?.role !== 'admin') && !loading && !authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="pt-20 md:pt-24 pb-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Access <span className="text-[#C174F2]">Restricted</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              You must be logged in as an admin to access this page.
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="flex items-center justify-center min-h-[60vh]">
          <img src={loadingSvg} alt="Loading" className="h-12 w-12" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="pt-20 md:pt-24 pb-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl font-bold text-red-600 mb-4">Error</h1>
            <p className="text-lg text-gray-600 mb-8">{error}</p>
            <button
              onClick={loadUsers}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Edit Modal
  const showEditModal = isEditOpen && editingUser;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
      <CardNav
        baseColor="#fff"
        menuColor="#333"
        buttonBgColor="#C174F2"
        buttonTextColor="#fff"
        fixed={true}
      />

      <div className="max-w-7xl mx-auto px-4 pt-20 md:pt-24 pb-10">
        {/* Edit Modal */}
        {showEditModal && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/50" onClick={handleCloseEdit} />
            <div className="relative z-10 w-full max-w-2xl bg-white rounded-xl shadow-xl border border-gray-200 p-0">
              <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Edit User</h2>
                <button onClick={handleCloseEdit} className="text-gray-500 hover:text-gray-800">✕</button>
              </div>
              <div className="p-6 max-h-[80vh] overflow-y-auto">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Firstname</label>
                      <input
                        type="text"
                        value={editingUser?.firstname || ''}
                        onChange={(e) => handleFieldChange('firstname', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                      <input
                        type="text"
                        value={editingUser?.name || ''}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={editingUser?.email || ''}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                      <select
                        value={editingUser?.role || ''}
                        onChange={(e) => handleFieldChange('role', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
                      >
                        <option value="">Select role</option>
                        <option value="user">user</option>
                        <option value="founder">founder</option>
                        <option value="investor">investor</option>
                        <option value="admin">admin</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button onClick={handleCloseEdit} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button onClick={submitEdit} className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors">Save changes</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Header */}
        <div className="mb-8">
          <button onClick={() => navigate('/admin')} className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage <span className="text-[#C174F2]">Users</span></h1>
              <p className="text-lg text-gray-600">View and manage all users</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search name, firstname, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              >
                <option value="">All Roles</option>
                {getUniqueRoles().map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Count */}
        <div className="mb-4">
          <p className="text-gray-600">Showing {filteredUsers.length} of {users.length} users</p>
        </div>

        {/* List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{u.firstname ? `${u.firstname} ${u.name}` : (u.name || '—')}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{u.email || '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{u.role || '—'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2 flex-col">
                          <button onClick={() => handleEditUser(u.id)} className="text-[#C174F2] hover:text-[#A85FD9]">Edit</button>
                          <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 hover:text-red-900">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
