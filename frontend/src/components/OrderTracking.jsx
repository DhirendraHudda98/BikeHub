import React from 'react';
import { Package, Truck, CheckCircle, Clock, MapPin, Calendar } from 'lucide-react';

const statusSteps = [
  { key: 'pending', label: 'Order Placed', icon: Clock },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const statusColors = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  shipped: 'bg-purple-500',
  delivered: 'bg-green-500',
  cancelled: 'bg-red-500',
};

export default function OrderTracking({ order }) {
  if (!order) return null;

  const currentStepIndex = statusSteps.findIndex(s => s.key === order.status);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold mb-6 dark:text-white">Order Tracking</h3>
      
      {/* Order Info */}
      <div className="grid md:grid-cols-2 gap-4 mb-8 text-sm">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          <Package className="w-4 h-4" />
          <span>Order ID: <span className="font-mono font-bold dark:text-white">{order._id?.slice(-8).toUpperCase()}</span></span>
        </div>
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          <Calendar className="w-4 h-4" />
          <span>Ordered: <span className="font-medium dark:text-white">{new Date(order.createdAt).toLocaleDateString()}</span></span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative mb-8">
        <div className="absolute top-5 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-700 rounded" />
        <div 
          className={`absolute top-5 left-0 h-1 ${statusColors[order.status]} rounded transition-all`}
          style={{ width: `${Math.max((currentStepIndex / (statusSteps.length - 1)) * 100, 0)}%` }}
        />
        <div className="relative flex justify-between">
          {statusSteps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            
            return (
              <div key={step.key} className="flex flex-col items-center">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all
                  ${isCompleted 
                    ? `${statusColors[order.status]} text-white` 
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500'
                  }
                  ${isCurrent ? 'ring-4 ring-opacity-30 ring-blue-500' : ''}
                `}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`mt-2 text-xs font-medium text-center ${
                  isCompleted ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                }`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      {order.timeline && order.timeline.length > 0 && (
        <div className="border-t dark:border-slate-700 pt-6">
          <h4 className="font-semibold mb-4 dark:text-white">Tracking History</h4>
          <div className="space-y-4">
            {order.timeline.map((event, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${index === 0 ? statusColors[order.status] : 'bg-slate-300 dark:bg-slate-600'}`} />
                  {index < order.timeline.length - 1 && (
                    <div className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-700" />
                  )}
                </div>
                <div className="pb-4">
                  <p className="font-medium dark:text-white">{event.status}</p>
                  {event.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400">{event.description}</p>
                  )}
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    {new Date(event.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shipping Address */}
      {order.shippingAddress && (
        <div className="border-t dark:border-slate-700 pt-6 mt-6">
          <h4 className="font-semibold mb-3 dark:text-white flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Shipping Address
          </h4>
          <div className="text-sm text-slate-600 dark:text-slate-400">
            <p className="font-medium dark:text-white">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.address}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
            <p>{order.shippingAddress.country}</p>
          </div>
        </div>
      )}

      {/* Estimated Delivery */}
      {order.estimatedDelivery && order.status !== 'delivered' && order.status !== 'cancelled' && (
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
          <p className="text-sm text-blue-600 dark:text-blue-400">
            <Calendar className="w-4 h-4 inline mr-2" />
            Estimated Delivery: <span className="font-bold">{new Date(order.estimatedDelivery).toLocaleDateString()}</span>
          </p>
        </div>
      )}
    </div>
  );
}

// Compact Order Status Badge
export function OrderStatusBadge({ status }) {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[status] || colors.pending}`}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}

// Mini Tracking Widget
export function MiniOrderTracker({ status }) {
  const currentIndex = statusSteps.findIndex(s => s.key === status);
  const progress = Math.max((currentIndex / (statusSteps.length - 1)) * 100, 0);

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div 
          className={`h-full ${statusColors[status]} transition-all`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-xs font-medium dark:text-white capitalize">{status}</span>
    </div>
  );
}
