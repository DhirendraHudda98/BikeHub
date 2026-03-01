import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Mail, Clock, DollarSign, AlertCircle, 
  Send, Eye, CheckCircle, XCircle, RefreshCw, TrendingUp,
  Package, User, Calendar
} from 'lucide-react';
import { features } from '../lib/api';

export default function AbandonedCartManager() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState({});
  const [selectedCart, setSelectedCart] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const data = await features.getAbandonedCartStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch abandoned cart stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendRecoveryEmail = async (cartId, emailType) => {
    setSendingEmail(prev => ({ ...prev, [cartId]: emailType }));
    try {
      // In a real implementation, this would call an API to send email
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulated delay
      alert(`Recovery email (${emailType}) would be sent to the customer. In production, integrate with email service like SendGrid/Mailgun.`);
      fetchStats();
    } catch (err) {
      alert('Failed to send email: ' + err.message);
    } finally {
      setSendingEmail(prev => ({ ...prev, [cartId]: null }));
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      abandoned: 'bg-red-100 text-red-700',
      email_sent: 'bg-yellow-100 text-yellow-700',
      recovered: 'bg-green-100 text-green-700',
      expired: 'bg-slate-100 text-slate-700',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.abandoned}`}>
        {status?.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hrs ago`;
    return `${diffDays} days ago`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const totalAbandoned = stats?.total?.[0]?.count || 0;
  const byStatus = stats?.byStatus || [];
  const recentAbandoned = stats?.recentAbandoned || [];
  
  const abandonedCount = byStatus.find(s => s._id === 'abandoned')?.count || 0;
  const recoveredCount = byStatus.find(s => s._id === 'recovered')?.count || 0;
  const emailSentCount = byStatus.find(s => s._id === 'email_sent')?.count || 0;
  
  const abandonedValue = byStatus.find(s => s._id === 'abandoned')?.totalValue || 0;
  const recoveryRate = totalAbandoned > 0 ? ((recoveredCount / totalAbandoned) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-orange-600" />
            Abandoned Cart Recovery
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Track and recover abandoned shopping carts
          </p>
        </div>
        <button
          onClick={fetchStats}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <p className="text-3xl font-bold dark:text-white">{abandonedCount}</p>
          <p className="text-slate-500 text-sm">Abandoned Carts</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
              <Mail className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <p className="text-3xl font-bold dark:text-white">{emailSentCount}</p>
          <p className="text-slate-500 text-sm">Emails Sent</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-3xl font-bold dark:text-white">{recoveryRate}%</p>
          <p className="text-slate-500 text-sm">Recovery Rate</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-bold dark:text-white">₹{abandonedValue.toLocaleString('en-IN')}</p>
          <p className="text-slate-500 text-sm">Potential Recovery</p>
        </div>
      </div>

      {/* Email Templates Info */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-6 text-white">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Mail className="w-5 h-5" />
          Automated Recovery Email Sequence
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4" />
              <span className="font-medium">Email 1 - Reminder</span>
            </div>
            <p className="text-sm text-white/80">Sent 1 hour after abandonment</p>
            <p className="text-xs text-white/60 mt-1">"Did you forget something?"</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4" />
              <span className="font-medium">Email 2 - Follow-up</span>
            </div>
            <p className="text-sm text-white/80">Sent 24 hours after abandonment</p>
            <p className="text-xs text-white/60 mt-1">"Your cart is waiting"</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4" />
              <span className="font-medium">Email 3 - Discount</span>
            </div>
            <p className="text-sm text-white/80">Sent 72 hours with 10% off</p>
            <p className="text-xs text-white/60 mt-1">"Complete your purchase & save!"</p>
          </div>
        </div>
      </div>

      {/* Recent Abandoned Carts */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700">
          <h3 className="font-semibold dark:text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-slate-400" />
            Recent Abandoned Carts
          </h3>
        </div>
        
        {recentAbandoned.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {recentAbandoned.map((cart, idx) => (
              <div key={cart._id || idx} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="font-medium dark:text-white">{cart.email}</p>
                      <div className="flex items-center gap-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <Package className="w-3 h-3" />
                          {cart.items?.length || 0} items
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          ₹{(cart.cartTotal || 0).toLocaleString('en-IN')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTimeAgo(cart.abandonedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {getStatusBadge('abandoned')}
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedCart(selectedCart?._id === cart._id ? null : cart)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => handleSendRecoveryEmail(cart._id, 'reminder_1')}
                        disabled={sendingEmail[cart._id]}
                        className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors disabled:opacity-50"
                        title="Send Recovery Email"
                      >
                        {sendingEmail[cart._id] ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Expanded Details */}
                {selectedCart?._id === cart._id && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Cart Items:</h4>
                    <div className="space-y-2">
                      {cart.items?.map((item, itemIdx) => (
                        <div key={itemIdx} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-700/50 p-2 rounded-lg">
                          {item.image && (
                            <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded" />
                          )}
                          <div className="flex-1">
                            <p className="text-sm font-medium dark:text-white">{item.name || 'Product'}</p>
                            <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-medium dark:text-white">
                            ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                          </p>
                        </div>
                      ))}
                    </div>
                    
                    {/* Email Actions */}
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => handleSendRecoveryEmail(cart._id, 'reminder_1')}
                        disabled={sendingEmail[cart._id]}
                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Mail className="w-4 h-4" />
                        Send Reminder
                      </button>
                      <button
                        onClick={() => handleSendRecoveryEmail(cart._id, 'discount_offer')}
                        disabled={sendingEmail[cart._id]}
                        className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        <TrendingUp className="w-4 h-4" />
                        Send with Discount
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p>No abandoned carts found</p>
            <p className="text-sm mt-1">Great news! All customers are completing their purchases.</p>
          </div>
        )}
      </div>

      {/* Integration Note */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <h4 className="font-medium text-blue-700 dark:text-blue-400 mb-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Email Service Integration Required
        </h4>
        <p className="text-sm text-blue-600 dark:text-blue-300">
          To enable automated abandoned cart emails, integrate with an email service provider like:
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800/50 text-blue-700 dark:text-blue-300 rounded text-xs">SendGrid</span>
          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800/50 text-blue-700 dark:text-blue-300 rounded text-xs">Mailgun</span>
          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800/50 text-blue-700 dark:text-blue-300 rounded text-xs">AWS SES</span>
          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800/50 text-blue-700 dark:text-blue-300 rounded text-xs">Resend</span>
        </div>
      </div>
    </div>
  );
}
