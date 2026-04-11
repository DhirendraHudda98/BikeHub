import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bike, Trash2, Star } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8">My Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center shadow-md">
          <Heart className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h2 className="text-2xl font-semibold mb-2">Your wishlist is empty</h2>
          <p className="text-slate-600 mb-6">Save bikes you love for later!</p>
          <Link to="/bikes" className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
            Explore Bikes
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {wishlist.map(bike => (
            <div key={bike._id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {bike.image ? (
                <img 
                  src={bike.image} 
                  alt={bike.name} 
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div className={`w-full h-48 bg-slate-100 flex items-center justify-center ${bike.image ? 'hidden' : ''}`}>
                <Bike className="w-12 h-12 text-slate-300" />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-1">{bike.name}</h3>
                <p className="text-slate-500 text-sm mb-2">{bike.brand}</p>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-bold text-blue-600">₹{bike.price?.toLocaleString('en-IN')}</span>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm">{bike.rating}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/bikes/${bike._id}`} className="flex-1 py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 font-medium">
                    View Details
                  </Link>
                  <button
                    onClick={() => removeFromWishlist(bike._id)}
                    className="p-2 text-red-500 border border-red-300 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
