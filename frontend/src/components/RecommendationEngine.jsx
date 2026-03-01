import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, Star, Bike, ChevronRight } from 'lucide-react';
import { features } from '../lib/api';

export default function RecommendationEngine({ currentBikeId, category }) {
  const [similarBikes, setSimilarBikes] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (currentBikeId) {
          const similar = await features.getSimilarBikes(currentBikeId);
          setSimilarBikes(similar);
        }
        const recs = await features.getRecommendations();
        setRecommendations(recs);
      } catch (err) {
        console.error('Failed to fetch recommendations:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [currentBikeId]);

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-48 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-48 bg-slate-200 dark:bg-slate-700 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Similar Bikes */}
      {similarBikes.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-4 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" /> Similar Bikes You Might Like
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {similarBikes.map((bike) => (
              <BikeCard key={bike._id} bike={bike} />
            ))}
          </div>
        </div>
      )}

      {/* Category Recommendations */}
      {recommendations.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" /> Popular by Category
          </h3>
          <div className="space-y-8">
            {recommendations.map((cat) => (
              <div key={cat.category}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold dark:text-white">{cat.category} Bikes</h4>
                  <Link 
                    to={`/bikes?category=${cat.category}`}
                    className="text-blue-600 dark:text-blue-400 text-sm hover:underline flex items-center gap-1"
                  >
                    View All <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {cat.bikes.map((bike) => (
                    <BikeCard key={bike._id} bike={bike} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BikeCard({ bike }) {
  return (
    <Link
      to={`/bikes/${bike._id}`}
      className="bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:shadow-lg transition-all overflow-hidden group"
    >
      {bike.image ? (
        <img 
          src={bike.image} 
          alt={bike.name}
          className="w-full h-32 object-cover group-hover:scale-105 transition-transform"
        />
      ) : (
        <div className="w-full h-32 bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
          <Bike className="w-10 h-10 text-slate-300 dark:text-slate-500" />
        </div>
      )}
      <div className="p-3">
        <h4 className="font-medium text-sm truncate dark:text-white">{bike.name}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{bike.brand}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-blue-600 dark:text-blue-400 font-bold">₹{bike.price?.toLocaleString('en-IN')}</span>
          <div className="flex items-center gap-1 text-xs">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="dark:text-slate-300">{bike.rating}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// "Customers Also Bought" Component
export function CustomersAlsoBought({ bikeId }) {
  const [bikes, setBikes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (bikeId) {
      features.getSimilarBikes(bikeId)
        .then(data => setBikes(data.slice(0, 4)))
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [bikeId]);

  if (isLoading || bikes.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold mb-4 dark:text-white">
        Customers Also Bought
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {bikes.map((bike) => (
          <BikeCard key={bike._id} bike={bike} />
        ))}
      </div>
    </div>
  );
}
