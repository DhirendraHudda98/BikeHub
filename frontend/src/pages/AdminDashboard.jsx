import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, Users, Package, ShoppingCart, Plus, Edit2, Trash2, 
  Bike, TrendingUp, DollarSign, AlertTriangle, Search, Filter,
  ChevronDown, Eye, Shield, UserX, UserCheck, RefreshCw, Download,
  Settings, Home, Menu, X, LogOut, Tag, Mail, MessageSquare, Check, Clock, PieChart, Sun, Moon, Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { admin as adminAPI, bikes as bikesAPI } from '../lib/api';
import SalesReports from '../components/SalesReports';
import AbandonedCartManager from '../components/AbandonedCartManager';
import './AdminDashboard.css';

const emptyBikeForm = { 
  name: '', brand: '', price: '', category: 'Sports', description: '', 
  image: '', engine: '', displacement: '', power: '', 
  color: '', stockQuantity: '10' 
};

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  
  // Data states
  const [stats, setStats] = useState(null);
  const [bikes, setBikes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [newsletters, setNewsletters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Bike form states
  const [showBikeForm, setShowBikeForm] = useState(false);
  const [editingBike, setEditingBike] = useState(null);
  const [bikeForm, setBikeForm] = useState(emptyBikeForm);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  
  // Filter states
  const [orderFilter, setOrderFilter] = useState('all');
  const [bikeSearch, setBikeSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [contactFilter, setContactFilter] = useState('all');
  const [adminTheme, setAdminTheme] = useState(() => localStorage.getItem('adminTheme') || 'light');

  const snowFlakes = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: `${8 + Math.random() * 9}s`,
      delay: `${Math.random() * 6}s`,
      size: `${2 + Math.random() * 4}px`,
      opacity: 0.25 + Math.random() * 0.45,
    })),
    []
  );

  useEffect(() => {
    localStorage.setItem('adminTheme', adminTheme);
  }, [adminTheme]);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user && !user.isAdmin) { navigate('/'); return; }
    fetchData();
  }, [isAuthenticated, user]);

  const fetchData = async () => {
    setIsLoading(true);
    await Promise.all([fetchStats(), fetchBikes(), fetchOrders(), fetchUsers(), fetchCoupons(), fetchContacts(), fetchNewsletters()]);
    setIsLoading(false);
  };

  const fetchStats = async () => {
    try {
      const data = await adminAPI.getStats();
      setStats(data);
    } catch (err) { console.error(err); }
  };

  const fetchBikes = async () => {
    try {
      const data = await bikesAPI.getAll();
      setBikes(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  const fetchOrders = async () => {
    try {
      const data = await adminAPI.getOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const data = await adminAPI.getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  const fetchCoupons = async () => {
    try {
      const data = await adminAPI.getCoupons();
      setCoupons(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  const fetchContacts = async () => {
    try {
      const data = await adminAPI.getContacts();
      setContacts(Array.isArray(data?.contacts) ? data.contacts : (Array.isArray(data) ? data : []));
    } catch (err) { console.error(err); }
  };

  const fetchNewsletters = async () => {
    try {
      const data = await adminAPI.getNewsletterSubscribers();
      setNewsletters(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  const handleBikeFormChange = (e) => {
    const { name, value } = e.target;
    setBikeForm(prev => ({ ...prev, [name]: value }));
  };

  const handleBikeSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    try {
      const data = { 
        ...bikeForm, 
        price: parseFloat(bikeForm.price), 
        gears: parseInt(bikeForm.gears) || undefined, 
        stockQuantity: parseInt(bikeForm.stockQuantity) || 10 
      };
      if (editingBike) {
        await adminAPI.updateBike(editingBike._id, data);
      } else {
        await adminAPI.addBike(data);
      }
      setBikeForm(emptyBikeForm);
      setEditingBike(null);
      setShowBikeForm(false);
      fetchBikes();
      fetchStats();
    } catch (err) {
      setFormError(err.message || 'Failed to save bike');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditBike = (bike) => {
    setEditingBike(bike);
    setBikeForm({
      name: bike.name || '', brand: bike.brand || '', price: bike.price || '', 
      category: bike.category || 'Sports', description: bike.description || '', 
      image: bike.image || '', engine: bike.engine || '',
      displacement: bike.displacement || '', power: bike.power || '', 
      color: bike.color || '', 
      stockQuantity: bike.stockQuantity || '10',
    });
    setShowBikeForm(true);
  };

  const handleDeleteBike = async (bikeId) => {
    if (!window.confirm('Are you sure you want to delete this bike?')) return;
    try {
      await adminAPI.deleteBike(bikeId);
      fetchBikes();
      fetchStats();
    } catch (err) { alert('Delete failed: ' + err.message); }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await adminAPI.updateOrderStatus(orderId, status);
      fetchOrders();
      fetchStats();
    } catch (err) { alert('Update failed: ' + err.message); }
  };

  const handleToggleAdmin = async (userId, isAdmin) => {
    try {
      await adminAPI.updateUser(userId, { isAdmin: !isAdmin });
      fetchUsers();
    } catch (err) { alert('Update failed: ' + err.message); }
  };

  const isTestRideLead = (contact) =>
    (contact?.subject || '').toLowerCase().startsWith('test ride request');

  const handleScheduleTestRide = async (contactId) => {
    try {
      await adminAPI.updateContact(contactId, {
        status: 'in-progress',
        priority: 'high',
        note: 'Lead scheduled for test ride follow-up.',
      });
      fetchContacts();
    } catch (err) {
      alert('Failed to schedule lead: ' + err.message);
    }
  };

  const exportTestRideLeadsCsv = () => {
    if (testRideContacts.length === 0) {
      alert('No test ride leads to export');
      return;
    }

    const headers = ['Name', 'Email', 'Phone', 'Subject', 'Status', 'Priority', 'Created At'];
    const csvRows = [headers.join(',')];

    testRideContacts.forEach((lead) => {
      const row = [
        lead.name,
        lead.email,
        lead.phone || '',
        lead.subject || '',
        lead.status || '',
        lead.priority || '',
        lead.createdAt ? new Date(lead.createdAt).toISOString() : '',
      ].map((value) => `"${String(value).replace(/"/g, '""')}"`);

      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `test-ride-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated || (user && !user.isAdmin)) return null;

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'reports', label: 'Sales Reports', icon: PieChart },
    { id: 'abandoned', label: 'Abandoned Carts', icon: ShoppingCart },
    { id: 'bikes', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'contacts', label: 'Contacts', icon: MessageSquare },
    { id: 'newsletter', label: 'Newsletter', icon: Mail },
  ];

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      processing: 'bg-blue-100 text-blue-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status?.toLowerCase()] || 'bg-slate-100 text-slate-700';
  };

  const filteredOrders = orderFilter === 'all' 
    ? orders 
    : orders.filter(o => o.status?.toLowerCase() === orderFilter);

  const filteredBikes = bikeSearch 
    ? bikes.filter(b => 
        b.name?.toLowerCase().includes(bikeSearch.toLowerCase()) ||
        b.brand?.toLowerCase().includes(bikeSearch.toLowerCase())
      )
    : bikes;

  const filteredUsers = userSearch
    ? users.filter(u =>
        u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase())
      )
    : users;

  const lowStockBikes = bikes.filter(b => (b.stockQuantity || 0) < 5);

  const testRideContacts = contacts.filter((c) => isTestRideLead(c));

  const generalContacts = contacts.filter((c) =>
    !isTestRideLead(c)
  );

  const filteredContacts =
    contactFilter === 'test-ride'
      ? testRideContacts
      : contactFilter === 'general'
        ? generalContacts
        : contacts;

  const isScheduledLead = (contact) => {
    if (!isTestRideLead(contact)) return false;

    const hasScheduledNote = Array.isArray(contact.notes)
      ? contact.notes.some((note) => (note?.text || '').toLowerCase().includes('scheduled'))
      : false;

    return (
      (contact.status === 'in-progress' && contact.priority === 'high') ||
      hasScheduledNote
    );
  };

  return (
    <div className={`admin-shell min-h-screen flex relative overflow-hidden ${adminTheme === 'dark' ? 'admin-dark' : 'admin-light'}`}>
      {adminTheme === 'dark' && (
        <div className="admin-snow" aria-hidden="true">
          {snowFlakes.map((flake) => (
            <span
              key={flake.id}
              className="admin-snow-flake"
              style={{
                left: flake.left,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity,
              }}
            />
          ))}
        </div>
      )}
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 flex flex-col relative z-20 ${adminTheme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900 border-r border-slate-200'}`}>
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-xl font-bold">Admin Panel</h1>}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-2 rounded-lg ${adminTheme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navigation.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeSection === item.id 
                  ? 'bg-blue-600 text-white' 
                  : adminTheme === 'dark' ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className={`p-4 border-t ${adminTheme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
          {sidebarOpen && (
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${adminTheme === 'dark' ? 'bg-blue-600' : 'bg-blue-100 text-blue-700'}`}>
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-sm">{user?.name}</p>
                <p className={`text-xs ${adminTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Administrator</p>
              </div>
            </div>
          )}
          <button
            onClick={() => { logout(); navigate('/'); }}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              adminTheme === 'dark' ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'
            } ${!sidebarOpen && 'justify-center'}`}
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 overflow-auto relative z-20 ${adminTheme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
        {/* Header */}
        <header className={`shadow-sm px-8 py-4 flex justify-between items-center ${adminTheme === 'dark' ? 'bg-slate-900 border-b border-slate-800' : 'bg-white'}`}>
          <div>
            <h1 className={`text-2xl font-bold capitalize ${adminTheme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>{activeSection}</h1>
            <p className={`text-sm ${adminTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
              {activeSection === 'dashboard' && 'Overview of your business metrics'}
              {activeSection === 'bikes' && 'Manage your product inventory'}
              {activeSection === 'orders' && 'Track and manage customer orders'}
              {activeSection === 'users' && 'View and manage user accounts'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAdminTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${adminTheme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 text-slate-100' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
              title={`Switch to ${adminTheme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {adminTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {adminTheme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button 
              onClick={fetchData}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${adminTheme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 text-slate-100' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </header>

        <div className="p-8">
          {/* Dashboard Section */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-green-500', change: '+12.5%' },
                  { label: 'Total Orders', value: stats?.totalOrders || 0, icon: ShoppingCart, color: 'bg-blue-500', change: '+8.2%' },
                  { label: 'Total Products', value: stats?.totalBikes || 0, icon: Package, color: 'bg-purple-500', change: '+3' },
                  { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'bg-orange-500', change: '+24' },
                ].map(stat => (
                  <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                      <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center`}>
                        <stat.icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-green-500 text-sm font-medium flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        {stat.change}
                      </span>
                    </div>
                    <p className="text-3xl font-bold mt-4">{stat.value}</p>
                    <p className="text-slate-500 text-sm">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Low Stock Alert */}
              {lowStockBikes.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                    <div>
                      <h3 className="font-semibold text-red-700">Low Stock Alert</h3>
                      <p className="text-sm text-red-600">
                        {lowStockBikes.length} product(s) have low stock: {lowStockBikes.map(b => b.name).join(', ')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <div className="bg-white rounded-xl shadow-sm">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold">Recent Orders</h2>
                    <button 
                      onClick={() => setActiveSection('orders')}
                      className="text-blue-600 text-sm hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y">
                    {(stats?.recentOrders || orders.slice(0, 5)).map(order => (
                      <div key={order._id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                        <div>
                          <p className="font-medium">#{order._id?.slice(-8).toUpperCase()}</p>
                          <p className="text-sm text-slate-500">{order.user?.name || 'Customer'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{(order.totalPrice || order.total)?.toLocaleString('en-IN')}</p>
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-white rounded-xl shadow-sm">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold">Top Products</h2>
                    <button 
                      onClick={() => setActiveSection('bikes')}
                      className="text-blue-600 text-sm hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y">
                    {bikes.slice(0, 5).map(bike => (
                      <div key={bike._id} className="p-4 flex items-center gap-4 hover:bg-slate-50">
                        <img 
                          src={bike.image || '/placeholder.jpg'} 
                          alt={bike.name}
                          className="w-12 h-12 object-cover rounded-lg"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                          }}
                        />
                        <div className="flex-1">
                          <p className="font-medium">{bike.name}</p>
                          <p className="text-sm text-slate-500">{bike.brand} • {bike.category}</p>
                        </div>
                        <p className="font-bold">₹{bike.price?.toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Analytics Charts */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Revenue Chart (Last 7 Days) */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                    Revenue (Last 7 Days)
                  </h2>
                  <div className="h-48 flex items-end gap-2">
                    {(stats?.revenueByDay || []).length > 0 ? (
                      stats.revenueByDay.map((day, i) => {
                        const maxRevenue = Math.max(...stats.revenueByDay.map(d => d.revenue || 0));
                        const height = maxRevenue > 0 ? ((day.revenue || 0) / maxRevenue) * 100 : 0;
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-1">
                            <span className="text-xs text-slate-500 font-medium">₹{Math.round(day.revenue || 0)?.toLocaleString('en-IN')}</span>
                            <div 
                              className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all hover:from-blue-600 hover:to-blue-500"
                              style={{ height: `${Math.max(height, 5)}%` }}
                              title={`${day._id}: ₹${Math.round(day.revenue || 0)?.toLocaleString('en-IN')} (${day.orders} orders)`}
                            />
                            <span className="text-xs text-slate-400">{day._id?.slice(-5) || ''}</span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        No data for the last 7 days
                      </div>
                    )}
                  </div>
                </div>

                {/* Orders by Status */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-purple-500" />
                    Orders by Status
                  </h2>
                  <div className="space-y-3">
                    {(stats?.ordersByStatus || []).length > 0 ? (
                      stats.ordersByStatus.map((item, i) => {
                        const total = stats.ordersByStatus.reduce((sum, s) => sum + (s.count || 0), 0);
                        const percent = total > 0 ? ((item.count || 0) / total) * 100 : 0;
                        const colors = {
                          pending: 'bg-yellow-500',
                          confirmed: 'bg-blue-500',
                          processing: 'bg-indigo-500',
                          shipped: 'bg-purple-500',
                          delivered: 'bg-green-500',
                          cancelled: 'bg-red-500',
                        };
                        return (
                          <div key={i}>
                            <div className="flex justify-between mb-1 text-sm">
                              <span className="capitalize font-medium">{item._id || 'Unknown'}</span>
                              <span className="text-slate-500">{item.count} ({percent.toFixed(1)}%)</span>
                            </div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${colors[item._id?.toLowerCase()] || 'bg-slate-400'} rounded-full transition-all`}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="h-32 flex items-center justify-center text-slate-400">
                        No order data available
                      </div>
                    )}
                  </div>
                </div>

                {/* Sales by Category */}
                <div className="bg-white rounded-xl shadow-sm p-6 lg:col-span-2">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Bike className="w-5 h-5 text-green-500" />
                    Sales by Category
                  </h2>
                  {(stats?.salesByCategory || []).length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {stats.salesByCategory.map((cat, i) => {
                        const maxRevenue = Math.max(...stats.salesByCategory.map(c => c.revenue || 0));
                        const percent = maxRevenue > 0 ? ((cat.revenue || 0) / maxRevenue) * 100 : 0;
                        const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-cyan-500'];
                        return (
                          <div key={i} className="bg-slate-50 rounded-xl p-4 text-center">
                            <div className="w-16 h-16 mx-auto mb-2 relative">
                              <svg className="w-full h-full transform -rotate-90">
                                <circle cx="32" cy="32" r="28" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                                <circle 
                                  cx="32" cy="32" r="28" fill="none" 
                                  className={colors[i % colors.length].replace('bg-', 'stroke-')}
                                  strokeWidth="8"
                                  strokeDasharray={`${percent * 1.76} 176`}
                                  strokeLinecap="round"
                                />
                              </svg>
                              <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                                {cat.count}
                              </span>
                            </div>
                            <p className="font-semibold text-sm">{cat._id || 'Other'}</p>
                            <p className="text-green-600 font-bold">${(cat.revenue || 0).toLocaleString()}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="h-32 flex items-center justify-center text-slate-400">
                      No sales data available
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Sales Reports Section */}
          {activeSection === 'reports' && (
            <SalesReports stats={stats} />
          )}

          {/* Abandoned Carts Section */}
          {activeSection === 'abandoned' && (
            <AbandonedCartManager />
          )}

          {/* Products Section */}
          {activeSection === 'bikes' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col md:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={bikeSearch}
                    onChange={(e) => setBikeSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={() => { setEditingBike(null); setBikeForm(emptyBikeForm); setShowBikeForm(true); }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  <Plus className="w-5 h-5" /> Add Product
                </button>
              </div>

              {/* Bike Form Modal */}
              {showBikeForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <h3 className="text-xl font-bold">{editingBike ? 'Edit Product' : 'Add New Product'}</h3>
                      <button onClick={() => setShowBikeForm(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <form onSubmit={handleBikeSubmit} className="p-6 space-y-4">
                      {formError && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                          {formError}
                        </div>
                      )}
                      <div className="grid md:grid-cols-2 gap-4">
                        {[
                          ['name', 'Name', 'text', true],
                          ['brand', 'Brand', 'text', true],
                          ['price', 'Price ($)', 'number', true],
                          ['stockQuantity', 'Stock Qty', 'number', false],
                          ['image', 'Image URL', 'url', false],
                          ['frameSize', 'Frame Size', 'text', false],
                          ['wheelSize', 'Wheel Size', 'text', false],
                          ['gears', 'Gears', 'number', false],
                          ['material', 'Material', 'text', false],
                          ['color', 'Color', 'text', false],
                        ].map(([name, label, type, req]) => (
                          <div key={name}>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
                            <input 
                              type={type} 
                              name={name} 
                              value={bikeForm[name]} 
                              onChange={handleBikeFormChange} 
                              required={req}
                              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                            />
                          </div>
                        ))}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                          <select 
                            name="category" 
                            value={bikeForm.category} 
                            onChange={handleBikeFormChange}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            {['Sports', 'Cruiser', 'Adventure', 'Naked', 'Commuter', 'Touring', 'Scrambler', 'Cafe Racer'].map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea 
                          name="description" 
                          value={bikeForm.description} 
                          onChange={handleBikeFormChange} 
                          rows={3}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                        />
                      </div>
                      <div className="flex gap-3 pt-4">
                        <button 
                          type="submit"
                          disabled={formLoading}
                          className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-400 font-medium"
                        >
                          {formLoading ? 'Saving...' : editingBike ? 'Update Product' : 'Add Product'}
                        </button>
                        <button 
                          type="button"
                          onClick={() => setShowBikeForm(false)}
                          className="px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Products Table */}
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        {['Image', 'Product', 'Category', 'Price', 'Stock', 'Actions'].map(h => (
                          <th key={h} className="text-left px-6 py-4 text-sm font-semibold text-slate-700">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBikes.map(bike => (
                        <tr key={bike._id} className="border-t hover:bg-slate-50">
                          <td className="px-6 py-4">
                            <img 
                              src={bike.image || '/placeholder.jpg'} 
                              alt={bike.name}
                              className="w-14 h-14 object-cover rounded-lg"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                              }}
                            />
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium">{bike.name}</p>
                            <p className="text-sm text-slate-500">{bike.brand}</p>
                          </td>
                          <td className="px-6 py-4">
                            <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full">
                              {bike.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold">₹{bike.price?.toLocaleString('en-IN')}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs ${
                              (bike.stockQuantity || 0) < 5 
                                ? 'bg-red-100 text-red-700' 
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {bike.stockQuantity || 0} in stock
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleEditBike(bike)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteBike(bike._id)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredBikes.length === 0 && (
                  <div className="p-12 text-center">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No products found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Orders Section */}
          {activeSection === 'orders' && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => (
                  <button
                    key={status}
                    onClick={() => setOrderFilter(status)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                      orderFilter === status
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {status}
                    {status !== 'all' && (
                      <span className="ml-2 text-xs opacity-75">
                        ({orders.filter(o => o.status?.toLowerCase() === status).length})
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Orders Table */}
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Actions'].map(h => (
                          <th key={h} className="text-left px-6 py-4 text-sm font-semibold text-slate-700">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map(order => (
                        <tr key={order._id} className="border-t hover:bg-slate-50">
                          <td className="px-6 py-4 font-mono text-sm">
                            #{order._id?.slice(-8).toUpperCase()}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium">{order.user?.name || 'N/A'}</p>
                            <p className="text-sm text-slate-500">{order.user?.email}</p>
                          </td>
                          <td className="px-6 py-4">{order.items?.length || 0} items</td>
                          <td className="px-6 py-4 font-bold">₹{(order.totalPrice || order.total)?.toLocaleString('en-IN')}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs capitalize ${getStatusColor(order.status)}`}>
                              {order.status || 'pending'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={order.status || 'pending'}
                              onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                              className="px-3 py-1 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredOrders.length === 0 && (
                  <div className="p-12 text-center">
                    <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No orders found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Users Section */}
          {activeSection === 'users' && (
            <div className="space-y-6">
              {/* Search */}
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Users Table */}
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        {['User', 'Email', 'Phone', 'Role', 'Joined', 'Actions'].map(h => (
                          <th key={h} className="text-left px-6 py-4 text-sm font-semibold text-slate-700">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u._id} className="border-t hover:bg-slate-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-blue-600 font-semibold">
                                  {u.name?.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <p className="font-medium">{u.name}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600">{u.email}</td>
                          <td className="px-6 py-4 text-slate-600">{u.phone || '-'}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs ${
                              u.isAdmin 
                                ? 'bg-purple-100 text-purple-700' 
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {u.isAdmin ? 'Admin' : 'User'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleToggleAdmin(u._id, u.isAdmin)}
                              className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm transition-colors ${
                                u.isAdmin
                                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                                  : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                              }`}
                            >
                              {u.isAdmin ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                              {u.isAdmin ? 'Remove Admin' : 'Make Admin'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredUsers.length === 0 && (
                  <div className="p-12 text-center">
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No users found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Coupons Section */}
          {activeSection === 'coupons' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold">Coupons</h2>
                <button 
                  onClick={() => {
                    const code = prompt('Enter coupon code:');
                    const discount = prompt('Enter discount percentage (e.g., 10):');
                    if (code && discount) {
                      adminAPI.createCoupon({
                        code: code.toUpperCase(),
                        discountType: 'percentage',
                        discountValue: parseFloat(discount),
                        minPurchase: 0,
                        maxUses: 100,
                        isActive: true,
                        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                      }).then(() => fetchCoupons()).catch(err => alert(err.message));
                    }
                  }}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4" /> Add Coupon
                </button>
              </div>

              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      {['Code', 'Discount', 'Min. Purchase', 'Usage', 'Expires', 'Status', 'Actions'].map(h => (
                        <th key={h} className="text-left px-6 py-4 text-sm font-semibold text-slate-700">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map(coupon => (
                      <tr key={coupon._id} className="border-t hover:bg-slate-50">
                        <td className="px-6 py-4 font-mono font-semibold">{coupon.code}</td>
                        <td className="px-6 py-4">
                          {coupon.discountType === 'percentage' 
                            ? `${coupon.discountValue}%` 
                            : `$${coupon.discountValue}`}
                        </td>
                        <td className="px-6 py-4">${coupon.minPurchase || 0}</td>
                        <td className="px-6 py-4">{coupon.usedCount || 0} / {coupon.maxUses}</td>
                        <td className="px-6 py-4 text-sm">
                          {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : 'Never'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            coupon.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {coupon.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                          <button
                            onClick={() => {
                              adminAPI.updateCoupon(coupon._id, { isActive: !coupon.isActive })
                                .then(() => fetchCoupons())
                                .catch(err => alert(err.message));
                            }}
                            className={`p-2 rounded-lg ${coupon.isActive ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}
                          >
                            {coupon.isActive ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Delete this coupon?')) {
                                adminAPI.deleteCoupon(coupon._id)
                                  .then(() => fetchCoupons())
                                  .catch(err => alert(err.message));
                              }
                            }}
                            className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {coupons.length === 0 && (
                  <div className="p-12 text-center">
                    <Tag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No coupons found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Contacts Section */}
          {activeSection === 'contacts' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <h2 className="text-lg font-bold">Contact Submissions</h2>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setContactFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      contactFilter === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All ({contacts.length})
                  </button>
                  <button
                    onClick={() => setContactFilter('test-ride')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      contactFilter === 'test-ride'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Test Ride Leads ({testRideContacts.length})
                  </button>
                  <button
                    onClick={() => setContactFilter('general')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      contactFilter === 'general'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    General ({generalContacts.length})
                  </button>
                  <button
                    onClick={exportTestRideLeadsCsv}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors bg-emerald-100 text-emerald-700 hover:bg-emerald-200 flex items-center gap-1"
                    title="Export test ride leads as CSV"
                  >
                    <Download className="w-4 h-4" /> Export Test Ride CSV
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      {['Name', 'Email', 'Subject', 'Status', 'Date', 'Actions'].map(h => (
                        <th key={h} className="text-left px-6 py-4 text-sm font-semibold text-slate-700">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map(contact => (
                      <tr key={contact._id} className="border-t hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium">{contact.name}</td>
                        <td className="px-6 py-4 text-slate-600">{contact.email}</td>
                        <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{contact.subject}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-3 py-1 rounded-full text-xs ${
                              contact.status === 'resolved' ? 'bg-green-100 text-green-700' :
                              contact.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                              contact.status === 'closed' ? 'bg-slate-200 text-slate-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {contact.status || 'new'}
                            </span>
                            {isScheduledLead(contact) && (
                              <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-100 text-emerald-700 font-semibold">
                                Scheduled
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                          <button
                            onClick={() => {
                              alert(`Message from ${contact.name}:\n\n${contact.message}`);
                            }}
                            className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {isTestRideLead(contact) && (
                            <button
                              onClick={() => handleScheduleTestRide(contact._id)}
                              className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200"
                              title="Mark as scheduled test ride"
                            >
                              <Calendar className="w-4 h-4" />
                            </button>
                          )}
                          <select
                            value={contact.status || 'new'}
                            onChange={(e) => {
                              adminAPI.updateContact(contact._id, { status: e.target.value })
                                .then(() => fetchContacts())
                                .catch(err => alert(err.message));
                            }}
                            className="text-sm border rounded-lg px-2 py-1"
                          >
                            <option value="new">New</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredContacts.length === 0 && (
                  <div className="p-12 text-center">
                    <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No submissions in this filter</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Newsletter Section */}
          {activeSection === 'newsletter' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold">Newsletter Subscribers</h2>
                <div className="text-sm text-slate-500">
                  Total: <span className="font-bold text-blue-600">{newsletters.length}</span> subscribers
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      {['Email', 'Name', 'Preferences', 'Subscribed', 'Status'].map(h => (
                        <th key={h} className="text-left px-6 py-4 text-sm font-semibold text-slate-700">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {newsletters.map(sub => (
                      <tr key={sub._id} className="border-t hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium">{sub.email}</td>
                        <td className="px-6 py-4 text-slate-600">{sub.name || '-'}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-1 flex-wrap">
                            {sub.preferences?.newArrivals && (
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">New Arrivals</span>
                            )}
                            {sub.preferences?.deals && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">Deals</span>
                            )}
                            {sub.preferences?.news && (
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">News</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            sub.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {sub.isActive ? 'Active' : 'Unsubscribed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {newsletters.length === 0 && (
                  <div className="p-12 text-center">
                    <Mail className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No newsletter subscribers</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
