import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Clock, CheckCircle2, Truck, Bike } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orders as ordersAPI } from '../lib/api';

function StatusIcon({ status }) {
  switch (status) {
    case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
    case 'confirmed': return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
    case 'shipped': return <Truck className="w-5 h-5 text-purple-500" />;
    case 'delivered': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    case 'cancelled': return <Package className="w-5 h-5 text-red-500" />;
    default: return null;
  }
}

export default function Orders() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [userOrders, setUserOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    ordersAPI.getAll()
      .then(data => setUserOrders(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8">My Orders</h1>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg p-6 shadow-md animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/4 mb-4" />
              <div className="h-3 bg-slate-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : userOrders.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center shadow-md">
          <Package className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h2 className="text-2xl font-semibold mb-2">No orders yet</h2>
          <p className="text-slate-600 mb-6">Start shopping to place your first order!</p>
          <Link to="/bikes" className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {userOrders.map(order => (
            <div key={order._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 pb-4 border-b">
                <div>
                  <p className="text-sm text-slate-500">Order ID</p>
                  <p className="font-mono font-semibold">{order._id}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Date</p>
                  <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total</p>
                  <p className="font-semibold text-blue-600 text-lg">₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon status={order.status} />
                  <span className="font-semibold capitalize">{order.status}</span>
                </div>
              </div>

              <h3 className="font-semibold mb-3">Items</h3>
              <div className="space-y-2 mb-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <Bike className="w-4 h-4 text-slate-400" />
                      {item.name || item.bike?.name || 'Bike'} &times; {item.quantity}
                    </span>
                    <span className="font-medium">₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              {order.shippingAddress && (
                <div className="mt-4 pt-4 border-t text-sm text-slate-600">
                  <p className="font-medium text-slate-700 mb-1">Shipping Address</p>
                  <p>{order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                </div>
              )}

              {order.trackingNumber && (
                <div className="mt-3 text-sm">
                  <p className="text-slate-500">Tracking</p>
                  <p className="font-mono font-semibold">{order.trackingNumber}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
