import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, Mail, Phone, MapPin, Package, Heart, Clock, Star, 
  Edit2, Save, X, ChevronRight, Eye, Truck, CheckCircle, AlertCircle, Lock, EyeOff, Gift, Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { orders as ordersAPI, auth } from '../lib/api';
import { LoyaltyWidget, ReferralWidget } from '../components/LoyaltyProgram';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateProfile } = useAuth();
  const { wishlist, removeFromWishlist } = useWishlist();
  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: { street: '', city: '', state: '', postalCode: '', country: '' },
  });

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || { street: '', city: '', state: '', postalCode: '', country: '' },
      });
    }
    fetchOrders();
  }, [isAuthenticated, user]);

  const fetchOrders = async () => {
    try {
      const data = await ordersAPI.getAll();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('addr_')) {
      const field = name.replace('addr_', '');
      setFormData(prev => ({ ...prev, address: { ...prev.address, [field]: value } }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await updateProfile(formData);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'shipped': return <Truck className="w-5 h-5 text-blue-500" />;
      case 'processing': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'cancelled': return <X className="w-5 h-5 text-red-500" />;
      default: return <AlertCircle className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'shipped': return 'bg-blue-100 text-blue-700';
      case 'processing': return 'bg-yellow-100 text-yellow-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  if (!isAuthenticated) return null;

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: Package, color: 'bg-blue-500' },
    { label: 'Wishlist Items', value: wishlist.length, icon: Heart, color: 'bg-pink-500' },
    { label: 'Pending Orders', value: orders.filter(o => o.status === 'processing' || o.status === 'pending').length, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Delivered', value: orders.filter(o => o.status === 'delivered').length, icon: CheckCircle, color: 'bg-green-500' },
  ];

  const recentOrders = orders.slice(0, 5);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'rewards', label: 'Rewards & Referrals', icon: Award },
    { id: 'profile', label: 'Profile Settings', icon: Edit2 },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setPasswordLoading(true);
    setError('');
    setSuccess('');
    try {
      await auth.changePassword(passwordData);
      setSuccess('Password changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const inputClass = 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Welcome back, {user?.name?.split(' ')[0]}!</h1>
              <p className="text-blue-100 mt-1">Manage your orders, wishlist, and account settings</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <nav className="space-y-1">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {stats.map(stat => (
                    <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6">
                      <div className="flex items-center gap-4">
                        <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center`}>
                          <stat.icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{stat.value}</p>
                          <p className="text-sm text-slate-500">{stat.label}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent Orders */}
                <div className="bg-white rounded-xl shadow-sm">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Recent Orders</h2>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
                    >
                      View All <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {isLoading ? (
                      <div className="p-8 text-center text-slate-500">Loading orders...</div>
                    ) : recentOrders.length === 0 ? (
                      <div className="p-8 text-center">
                        <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <p className="text-slate-500">No orders yet</p>
                        <Link to="/bikes" className="text-blue-600 hover:underline text-sm">Start shopping</Link>
                      </div>
                    ) : (
                      recentOrders.map(order => (
                        <div key={order._id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                          <div className="flex items-center gap-4">
                            {getStatusIcon(order.status)}
                            <div>
                              <p className="font-medium">Order #{order._id?.slice(-8).toUpperCase()}</p>
                              <p className="text-sm text-slate-500">
                                {new Date(order.createdAt).toLocaleDateString()} • {order.items?.length || 0} items
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">₹{order.total?.toLocaleString('en-IN')}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                              {order.status || 'Pending'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid md:grid-cols-3 gap-4">
                  <Link
                    to="/bikes"
                    className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center gap-4"
                  >
                    <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center">
                      <Package className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Browse Bikes</p>
                      <p className="text-sm text-slate-500">Explore our collection</p>
                    </div>
                  </Link>
                  <button
                    onClick={() => setActiveTab('wishlist')}
                    className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center gap-4 text-left"
                  >
                    <div className="bg-pink-100 w-12 h-12 rounded-xl flex items-center justify-center">
                      <Heart className="w-6 h-6 text-pink-600" />
                    </div>
                    <div>
                      <p className="font-semibold">My Wishlist</p>
                      <p className="text-sm text-slate-500">{wishlist.length} items saved</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center gap-4 text-left"
                  >
                    <div className="bg-green-100 w-12 h-12 rounded-xl flex items-center justify-center">
                      <Edit2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Edit Profile</p>
                      <p className="text-sm text-slate-500">Update your info</p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-xl font-bold">Order History</h2>
                  <p className="text-slate-500 text-sm mt-1">Track and manage all your orders</p>
                </div>
                <div className="divide-y divide-slate-100">
                  {isLoading ? (
                    <div className="p-8 text-center text-slate-500">Loading orders...</div>
                  ) : orders.length === 0 ? (
                    <div className="p-12 text-center">
                      <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                      <p className="text-slate-500 mb-4">Start shopping to see your orders here</p>
                      <Link
                        to="/bikes"
                        className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Browse Bikes
                      </Link>
                    </div>
                  ) : (
                    orders.map(order => (
                      <div key={order._id} className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="font-bold text-lg">Order #{order._id?.slice(-8).toUpperCase()}</h3>
                              <span className={`text-xs px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
                                {order.status || 'Pending'}
                              </span>
                            </div>
                            <p className="text-sm text-slate-500 mt-1">
                              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { 
                                year: 'numeric', month: 'long', day: 'numeric' 
                              })}
                            </p>
                          </div>
                          <p className="text-2xl font-bold text-blue-600 mt-2 md:mt-0">₹{order.total?.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="grid gap-3">
                          {order.items?.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                              <img
                                src={item.bike?.image || item.image || '/placeholder.jpg'}
                                onError={(e) => {
                                  e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
                                }}
                                alt={item.bike?.name || item.name}
                                className="w-16 h-16 object-cover rounded-lg"
                              />
                              <div className="flex-1">
                                <p className="font-medium">{item.bike?.name || item.name}</p>
                                <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                              </div>
                              <p className="font-semibold">₹{((item.price || item.bike?.price) * item.quantity)?.toLocaleString('en-IN')}</p>
                            </div>
                          ))}
                        </div>
                        {order.shippingAddress && (
                          <div className="mt-4 pt-4 border-t border-slate-100">
                            <p className="text-sm text-slate-500 flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                            </p>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Wishlist Tab */}
            {activeTab === 'wishlist' && (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-xl font-bold">My Wishlist</h2>
                  <p className="text-slate-500 text-sm mt-1">{wishlist.length} items saved for later</p>
                </div>
                {wishlist.length === 0 ? (
                  <div className="p-12 text-center">
                    <Heart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Your wishlist is empty</h3>
                    <p className="text-slate-500 mb-4">Save bikes you love to your wishlist</p>
                    <Link
                      to="/bikes"
                      className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Browse Bikes
                    </Link>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4 p-6">
                    {wishlist.map(bike => (
                      <div key={bike._id} className="flex gap-4 p-4 border border-slate-200 rounded-xl hover:shadow-md transition-shadow">
                        <Link to={`/bikes/${bike._id}`}>
                          <img
                            src={bike.image || '/placeholder.jpg'}
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
                            }}
                            alt={bike.name}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                        </Link>
                        <div className="flex-1">
                          <Link to={`/bikes/${bike._id}`} className="font-semibold hover:text-blue-600">
                            {bike.name}
                          </Link>
                          <p className="text-sm text-slate-500">{bike.brand}</p>
                          <p className="text-lg font-bold text-blue-600 mt-1">₹{bike.price?.toLocaleString('en-IN')}</p>
                          <div className="flex gap-2 mt-2">
                            <Link
                              to={`/bikes/${bike._id}`}
                              className="text-xs bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700"
                            >
                              View
                            </Link>
                            <button
                              onClick={() => removeFromWishlist(bike._id)}
                              className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded-lg hover:bg-red-200"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Rewards & Referrals Tab */}
            {activeTab === 'rewards' && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <LoyaltyWidget />
                  <ReferralWidget />
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold mb-4">How to Earn Points</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <Package className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                      <p className="font-semibold">Make Purchases</p>
                      <p className="text-sm text-slate-600">Earn 1 point per ₹100 spent</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <User className="w-8 h-8 mx-auto text-green-600 mb-2" />
                      <p className="font-semibold">Refer Friends</p>
                      <p className="text-sm text-slate-600">Earn 500 points per referral</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg text-center">
                      <Star className="w-8 h-8 mx-auto text-purple-600 mb-2" />
                      <p className="font-semibold">Write Reviews</p>
                      <p className="text-sm text-slate-600">Earn 50 points per review</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-bold">Profile Settings</h2>
                    <p className="text-slate-500 text-sm mt-1">Update your personal information</p>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" /> Edit
                    </button>
                  )}
                </div>

                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
                    {success}
                  </div>
                )}

                {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                        <input
                          type="email"
                          value={user?.email}
                          disabled
                          className={`${inputClass} bg-slate-100`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-4">Shipping Address</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-slate-700 mb-2">Street Address</label>
                          <input
                            type="text"
                            name="addr_street"
                            value={formData.address.street}
                            onChange={handleChange}
                            className={inputClass}
                            placeholder="123 Main Street"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">City</label>
                          <input
                            type="text"
                            name="addr_city"
                            value={formData.address.city}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">State</label>
                          <input
                            type="text"
                            name="addr_state"
                            value={formData.address.state}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Postal Code</label>
                          <input
                            type="text"
                            name="addr_postalCode"
                            value={formData.address.postalCode}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Country</label>
                          <input
                            type="text"
                            name="addr_country"
                            value={formData.address.country}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="submit"
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Save className="w-4 h-4" /> Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditing(false);
                          setError('');
                          setSuccess('');
                        }}
                        className="flex items-center gap-2 bg-slate-200 text-slate-700 px-6 py-2 rounded-lg hover:bg-slate-300 transition-colors"
                      >
                        <X className="w-4 h-4" /> Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                        <User className="w-8 h-8 text-slate-400" />
                        <div>
                          <p className="text-sm text-slate-500">Full Name</p>
                          <p className="font-medium">{user?.name || 'Not set'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                        <Mail className="w-8 h-8 text-slate-400" />
                        <div>
                          <p className="text-sm text-slate-500">Email</p>
                          <p className="font-medium">{user?.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                        <Phone className="w-8 h-8 text-slate-400" />
                        <div>
                          <p className="text-sm text-slate-500">Phone</p>
                          <p className="font-medium">{user?.phone || 'Not set'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                        <MapPin className="w-8 h-8 text-slate-400" />
                        <div>
                          <p className="text-sm text-slate-500">Address</p>
                          <p className="font-medium">
                            {user?.address?.street
                              ? `${user.address.street}, ${user.address.city}`
                              : 'Not set'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-xl font-bold">Security Settings</h2>
                  <p className="text-slate-500 mt-1">Manage your password and security preferences</p>
                </div>
                <div className="p-6">
                  {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">{error}</div>
                  )}
                  {success && (
                    <div className="bg-green-50 text-green-600 p-4 rounded-lg mb-6">{success}</div>
                  )}

                  <form onSubmit={handlePasswordChange} className="max-w-md space-y-6">
                    <h3 className="font-semibold text-lg mb-4">Change Password</h3>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.current ? 'text' : 'password'}
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                          className={inputClass}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.new ? 'text' : 'password'}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                          className={inputClass}
                          required
                          minLength={6}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Must be at least 6 characters</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.confirm ? 'text' : 'password'}
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          className={inputClass}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-slate-400 font-medium"
                    >
                      {passwordLoading ? 'Changing...' : 'Change Password'}
                    </button>
                  </form>

                  <div className="mt-8 pt-8 border-t">
                    <h3 className="font-semibold text-lg mb-4">Account Security</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-slate-400" />
                          <div>
                            <p className="font-medium">Email Address</p>
                            <p className="text-sm text-slate-500">{user?.email}</p>
                          </div>
                        </div>
                        <span className="text-green-600 text-sm font-medium">Verified</span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Lock className="w-5 h-5 text-slate-400" />
                          <div>
                            <p className="font-medium">Password</p>
                            <p className="text-sm text-slate-500">Last changed: Unknown</p>
                          </div>
                        </div>
                        <span className="text-blue-600 text-sm font-medium">Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
