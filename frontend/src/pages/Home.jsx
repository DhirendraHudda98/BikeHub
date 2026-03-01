import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, ShoppingCart, Users, Star } from 'lucide-react';
import { bikes as bikesAPI } from '../lib/api';
import RecentlyViewedWidget from '../components/RecentlyViewedWidget';
import { NewsletterSection } from '../components/NewsletterModal';

export default function Home() {
  const [featuredBikes, setFeaturedBikes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    bikesAPI.getAll({ limit: 6 })
      .then(data => setFeaturedBikes(Array.isArray(data) ? data.slice(0, 6) : []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
                Welcome to BikeHub
              </h1>
              <p className="text-xl text-slate-200 mb-8">
                Discover the finest selection of premium bikes for every adventure
              </p>
              <Link
                to="/bikes"
                className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
              >
                Explore Bikes
              </Link>
            </div>
            <div className="flex-1 flex justify-center opacity-20">
              <Bike size={280} />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12 dark:text-white">Why Choose BikeHub?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Bike, title: 'Premium Selection', desc: 'Curated collection of top-quality bikes' },
              { icon: ShoppingCart, title: 'Easy Shopping', desc: 'Simple checkout process and secure payment' },
              { icon: Users, title: 'Expert Support', desc: '24/7 customer support and guidance' },
            ].map((feature, idx) => (
              <div key={idx} className="text-center p-6 rounded-lg bg-slate-50 dark:bg-slate-800 hover:shadow-lg dark:hover:shadow-slate-700/50 transition-shadow">
                <feature.icon className="w-12 h-12 mx-auto mb-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-xl font-semibold mb-2 dark:text-white">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Bikes */}
      <section className="py-16 bg-slate-50 dark:bg-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-4xl font-bold dark:text-white">Featured Bikes</h2>
            <Link to="/bikes" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold">
              View All &rarr;
            </Link>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-slate-700 rounded-lg shadow-md overflow-hidden animate-pulse">
                  <div className="w-full h-48 bg-slate-200 dark:bg-slate-600" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-600 rounded w-1/2" />
                    <div className="h-6 bg-slate-200 dark:bg-slate-600 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredBikes.length === 0 ? (
            <p className="text-center text-slate-600 dark:text-slate-400 py-12">No bikes available yet.</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {featuredBikes.map(bike => (
                <Link key={bike._id} to={`/bikes/${bike._id}`}>
                  <div className="bg-white dark:bg-slate-700 rounded-lg shadow-md hover:shadow-xl dark:hover:shadow-slate-600/50 transition-shadow overflow-hidden cursor-pointer h-full">
                    {bike.image ? (
                      <img src={bike.image} alt={bike.name} className="w-full h-48 object-cover" />
                    ) : (
                      <div className="w-full h-48 bg-slate-100 dark:bg-slate-600 flex items-center justify-center">
                        <Bike className="w-16 h-16 text-slate-300 dark:text-slate-500" />
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-semibold text-lg mb-1 dark:text-white">{bike.name}</h3>
                      <p className="text-slate-600 dark:text-slate-400 text-sm mb-3">{bike.brand}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">₹{bike.price?.toLocaleString('en-IN')}</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-sm font-medium dark:text-slate-200">{bike.rating}</span>
                        </div>
                      </div>
                      <button className="mt-3 w-full py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium">
                        View Details
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Viewed */}
      <RecentlyViewedWidget />

      {/* Newsletter Section */}
      <NewsletterSection />

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 dark:bg-blue-700 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold mb-4">Ready to Ride?</h2>
          <p className="text-xl mb-8 text-blue-100">Join thousands of satisfied customers and find your perfect bike today.</p>
          <Link
            to="/signup"
            className="inline-block px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
}
