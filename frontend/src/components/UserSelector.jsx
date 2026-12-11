import React, { useState, useEffect } from 'react';
import { getUsers } from '../services/userService';

const UserSelector = ({ selectedUsers = [], onSelectionChange, placeholder = "Sélectionner des fondateurs...", multiple = true }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = users.filter(user =>
        `${user.name} ${user.firstname}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [users, searchQuery]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserToggle = (user) => {
    if (multiple) {
      const isSelected = selectedUsers.some(selected => selected.id === user.id);
      if (isSelected) {
        onSelectionChange(selectedUsers.filter(selected => selected.id !== user.id));
      } else {
        onSelectionChange([...selectedUsers, user]);
      }
    } else {
      onSelectionChange([user]);
      setIsDropdownOpen(false);
    }
  };

  const removeUser = (userId) => {
    onSelectionChange(selectedUsers.filter(user => user.id !== userId));
  };

  const isUserSelected = (userId) => {
    return selectedUsers.some(user => user.id === userId);
  };

  return (
    <div className="relative">
      {/* Selected Users Display */}
      {selectedUsers.length > 0 && (
        <div className="mb-3">
          <div className="flex flex-wrap gap-2">
            {selectedUsers.map((user) => (
              <div
                key={user.id}
                className="inline-flex items-center bg-[#C174F2] text-white px-3 py-1 rounded-full text-sm"
              >
                <div className="flex items-center">
                  {user.fullImageUrl && (
                    <img
                      src={user.fullImageUrl}
                      alt={user.name}
                      className="w-6 h-6 rounded-full mr-2 object-cover"
                    />
                  )}
                  <span>{user.name} {user.firstname}</span>
                  {user.email && (
                    <span className="ml-1 text-purple-200">({user.email})</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeUser(user.id)}
                  className="ml-2 text-purple-200 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dropdown Toggle */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none text-left bg-white flex items-center justify-between"
        >
          <span className={selectedUsers.length === 0 ? "text-gray-500" : "text-gray-900"}>
            {selectedUsers.length === 0 
              ? placeholder 
              : `${selectedUsers.length} fondateur${selectedUsers.length > 1 ? 's' : ''} sélectionné${selectedUsers.length > 1 ? 's' : ''}`
            }
          </span>
          <svg className={`w-5 h-5 transform transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown */}
        {isDropdownOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-hidden">
            {/* Search Input */}
            <div className="p-3 border-b border-gray-200">
              <input
                type="text"
                placeholder="Rechercher un utilisateur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Users List */}
            <div className="max-h-48 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  Chargement des utilisateurs...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  {searchQuery ? 'Aucun utilisateur trouvé' : 'Aucun utilisateur disponible'}
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => handleUserToggle(user)}
                    className={`p-3 cursor-pointer hover:bg-gray-50 flex items-center justify-between ${
                      isUserSelected(user.id) ? 'bg-purple-50' : ''
                    }`}
                  >
                    <div className="flex items-center">
                      {user.fullImageUrl && (
                        <img
                          src={user.fullImageUrl}
                          alt={user.name}
                          className="w-8 h-8 rounded-full mr-3 object-cover"
                        />
                      )}
                      <div>
                        <div className="font-medium text-gray-900">
                          {user.name} {user.firstname}
                        </div>
                        {user.email && (
                          <div className="text-sm text-gray-500">{user.email}</div>
                        )}
                        {user.role && (
                          <div className="text-xs text-gray-400">{user.role}</div>
                        )}
                      </div>
                    </div>
                    {isUserSelected(user.id) && (
                      <svg className="w-5 h-5 text-[#C174F2]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserSelector;