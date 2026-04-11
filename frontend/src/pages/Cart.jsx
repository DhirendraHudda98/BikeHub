import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, Bike } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const navigate = useNavigate();
  const { items, total, itemCount, fetchCart, updateCartItem, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    fetchCart();
  }, [isAuthenticated]);

  if (!isAuthenticated) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          {itemCount === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center shadow-md">
              <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
              <p className="text-slate-600 mb-6">Add some bikes to get started!</p>
              <Link to="/bikes" className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-lg overflow-hidden shadow-md">
              {items.map(item => (
                <div key={item._id} className="p-6 border-b last:border-b-0 flex flex-col sm:flex-row gap-4">
                  {item.bikeId?.image ? (
                    <img 
                      src={item.bikeId.image} 
                      alt={item.bikeId.name} 
                      className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0 ${item.bikeId?.image ? 'hidden' : ''}`}>
                    <Bike className="w-8 h-8 text-slate-300" />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{item.bikeId?.name || 'Unknown Bike'}</h3>
                    <p className="text-slate-600 text-sm">{item.bikeId?.brand}</p>
                    <p className="text-2xl font-bold text-blue-600 mt-2">₹{item.bikeId?.price?.toLocaleString('en-IN')}</p>
                  </div>

                  <div className="flex flex-col items-end justify-between">
                    <button onClick={() => removeFromCart(item._id)} className="text-red-500 hover:text-red-600 transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-2 border border-slate-300 rounded-lg">
                      <button
                        onClick={() => updateCartItem(item._id, Math.max(1, item.quantity - 1))}
                        className="p-2 hover:bg-slate-100"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-3 font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartItem(item._id, item.quantity + 1)}
                        className="p-2 hover:bg-slate-100"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-right mt-2">
                      <p className="text-sm text-slate-500">Subtotal</p>
                      <p className="font-semibold">₹{(item.bikeId?.price * item.quantity)?.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>
              ))}

              <div className="p-4 bg-slate-50 flex justify-end">
                <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 font-medium">
                  Clear Cart
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        {itemCount > 0 && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-slate-600">Items ({itemCount})</span>
                  <span>₹{total?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Shipping</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tax (10%)</span>
                  <span>₹{Math.round(total * 0.1)?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex justify-between mb-6 text-lg font-bold">
                <span>Total</span>
                <span className="text-blue-600">₹{Math.round(total * 1.1)?.toLocaleString('en-IN')}</span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors mb-3"
              >
                Proceed to Checkout
              </button>

              <Link
                to="/bikes"
                className="block w-full py-2 text-center border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
