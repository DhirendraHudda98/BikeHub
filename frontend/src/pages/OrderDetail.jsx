import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Package, Truck, CheckCircle, Clock, X, MapPin, CreditCard, 
  Printer, ArrowLeft, RefreshCw, AlertCircle, Calendar, Hash
} from 'lucide-react';
import { orders as ordersAPI } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import OrderTracking from '../components/OrderTracking';
import PDFInvoice from '../components/PDFInvoice';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchOrder();
  }, [id, isAuthenticated]);

  const fetchOrder = async () => {
    try {
      const data = await ordersAPI.getById(id);
      setOrder(data);
    } catch (err) {
      setError('Order not found');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReorder = async () => {
    setActionLoading(true);
    try {
      await ordersAPI.reorder(id);
      navigate('/cart');
    } catch (err) {
      setError('Failed to reorder');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setActionLoading(true);
    try {
      await ordersAPI.cancel(id);
      fetchOrder();
    } catch (err) {
      setError(err.message || 'Failed to cancel order');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'shipped':
      case 'out-for-delivery': return <Truck className="w-6 h-6 text-blue-500" />;
      case 'processing':
      case 'confirmed': return <Clock className="w-6 h-6 text-yellow-500" />;
      case 'cancelled':
      case 'returned': return <X className="w-6 h-6 text-red-500" />;
      default: return <Package className="w-6 h-6 text-slate-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-700 border-green-200';
      case 'shipped':
      case 'out-for-delivery': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'processing':
      case 'confirmed': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'cancelled':
      case 'returned': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'out-for-delivery', 'delivered'];
  
  const getCurrentStepIndex = () => {
    if (!order) return 0;
    if (order.status === 'cancelled' || order.status === 'returned') return -1;
    return statusSteps.indexOf(order.status);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          <div className="h-48 bg-slate-200 rounded" />
          <div className="h-32 bg-slate-200 rounded" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-slate-300" />
        <h2 className="text-2xl font-bold mb-2">Order Not Found</h2>
        <Link to="/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
      </div>
    );
  }

  const currentStep = getCurrentStepIndex();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <Printer className="w-5 h-5" />
            Print Invoice
          </button>
          <button
            onClick={handleReorder}
            disabled={actionLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-400"
          >
            <RefreshCw className="w-5 h-5" />
            Reorder
          </button>
        </div>
      </div>

      {/* Order Info Card */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b bg-slate-50 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Order ID</p>
            <p className="font-mono font-bold text-lg">{order._id}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Order Date</p>
            <p className="font-medium">{new Date(order.createdAt).toLocaleDateString('en-US', { 
              year: 'numeric', month: 'long', day: 'numeric' 
            })}</p>
          </div>
          <div className={`px-4 py-2 rounded-full border ${getStatusColor(order.status)}`}>
            <span className="font-semibold capitalize">{order.status?.replace('-', ' ')}</span>
          </div>
        </div>

        {/* Progress Tracker */}
        {currentStep >= 0 && (
          <div className="p-6 border-b">
            <div className="flex justify-between relative">
              {/* Progress Line */}
              <div className="absolute top-5 left-0 right-0 h-1 bg-slate-200">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
                />
              </div>
              
              {statusSteps.map((step, idx) => (
                <div key={step} className="relative flex flex-col items-center z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    idx <= currentStep 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-slate-200 text-slate-400'
                  }`}>
                    {idx < currentStep ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : idx === currentStep ? (
                      <div className="w-3 h-3 bg-white rounded-full" />
                    ) : (
                      <div className="w-3 h-3 bg-slate-400 rounded-full" />
                    )}
                  </div>
                  <p className={`text-xs mt-2 capitalize ${idx <= currentStep ? 'text-blue-600 font-medium' : 'text-slate-400'}`}>
                    {step.replace('-', ' ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline */}
        {order.timeline && order.timeline.length > 0 && (
          <div className="p-6 border-b">
            <h3 className="font-semibold mb-4">Order Timeline</h3>
            <div className="space-y-4">
              {order.timeline.slice().reverse().map((event, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-blue-600' : 'bg-slate-300'}`} />
                    {idx < order.timeline.length - 1 && (
                      <div className="w-0.5 flex-1 bg-slate-200 mt-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="font-medium capitalize">{event.status?.replace('-', ' ')}</p>
                    <p className="text-sm text-slate-600">{event.message}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(event.timestamp).toLocaleString()}
                      {event.location && ` • ${event.location}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tracking Info */}
        {order.trackingNumber && (
          <div className="p-6 border-b bg-blue-50">
            <div className="flex items-center gap-4">
              <Truck className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-slate-600">Tracking Number</p>
                <p className="font-mono font-bold text-lg">{order.trackingNumber}</p>
                {order.carrier && <p className="text-sm text-slate-500">via {order.carrier}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Items */}
        <div className="p-6 border-b">
          <h3 className="font-semibold mb-4">Order Items</h3>
          <div className="space-y-4">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex gap-4">
                <img
                  src={item.image || item.bike?.image || '/placeholder-bike.png'}
                  alt={item.name || item.bike?.name}
                  className="w-20 h-20 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/150x150?text=No+Image';
                  }}
                />
                <div className="flex-1">
                  <Link 
                    to={`/bikes/${item.bike?._id || item.bike}`}
                    className="font-medium hover:text-blue-600"
                  >
                    {item.name || item.bike?.name}
                  </Link>
                  <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold">₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="p-6 bg-slate-50">
          <div className="flex justify-between mb-2">
            <span className="text-slate-600">Subtotal</span>
            <span>₹{(order.totalPrice + (order.discount || 0))?.toLocaleString('en-IN')}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between mb-2 text-green-600">
              <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
              <span>-₹{order.discount?.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between mb-2">
            <span className="text-slate-600">Shipping</span>
            <span className="text-green-600">Free</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total</span>
            <span>₹{order.totalPrice?.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Shipping & Payment Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-slate-400" />
            <h3 className="font-semibold">Shipping Address</h3>
          </div>
          {order.shippingAddress ? (
            <div className="text-slate-600">
              {order.shippingAddress.name && <p className="font-medium text-slate-900">{order.shippingAddress.name}</p>}
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
              <p>{order.shippingAddress.country}</p>
              {order.shippingAddress.phone && <p className="mt-2">Phone: {order.shippingAddress.phone}</p>}
            </div>
          ) : (
            <p className="text-slate-400">No address provided</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-slate-400" />
            <h3 className="font-semibold">Payment Information</h3>
          </div>
          <div className="text-slate-600 space-y-2">
            <p><span className="font-medium">Method:</span> {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card Payment'}</p>
            <p><span className="font-medium">Status:</span> <span className={order.paymentStatus === 'completed' ? 'text-green-600' : 'text-yellow-600'}>
              {order.paymentStatus?.charAt(0).toUpperCase() + order.paymentStatus?.slice(1)}
            </span></p>
            {order.estimatedDelivery && (
              <p className="flex items-center gap-2 mt-4 text-blue-600">
                <Calendar className="w-4 h-4" />
                Est. Delivery: {new Date(order.estimatedDelivery).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Download */}
      <div className="mt-6 bg-white rounded-xl shadow-sm p-6 print:hidden">
        <h3 className="font-semibold mb-4">Download Invoice</h3>
        <PDFInvoice order={order} />
      </div>

      {/* Cancel Button */}
      {['pending', 'confirmed'].includes(order.status) && (
        <div className="mt-6 text-center print:hidden">
          <button
            onClick={handleCancel}
            disabled={actionLoading}
            className="text-red-600 hover:text-red-700 font-medium"
          >
            Cancel Order
          </button>
        </div>
      )}

      {/* Print Styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .max-w-4xl, .max-w-4xl * { visibility: visible; }
          .max-w-4xl { position: absolute; left: 0; top: 0; width: 100%; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
