import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, ShoppingCart, Users, Star, Percent, Calendar, Clock3, MapPin, X, Zap, Shield, Headphones } from 'lucide-react';
import { motion } from 'framer-motion';
import { bikes as bikesAPI, features, contact } from '../lib/api';
import RecentlyViewedWidget from '../components/RecentlyViewedWidget';
import { NewsletterSection } from '../components/NewsletterModal';
import PremiumHero from '../components/PremiumHero';
import './Home.css';

// Helper function to format sale end time
const formatSaleEndsIn = (endDate) => {
  if (!endDate) return 'Sale ongoing';
  const now = new Date();
  const end = new Date(endDate);
  const diffMs = end - now;
  
  if (diffMs < 0) return 'Sale ended';
  
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays > 0) return `${diffDays}d left`;
  if (diffHours > 0) return `${diffHours}h left`;
  return 'Ending soon';
};

export default function Home() {
  const [featuredBikes, setFeaturedBikes] = useState([]);
  const [priceDropBikes, setPriceDropBikes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingTestRide, setIsSubmittingTestRide] = useState(false);
  const [isTestRideOpen, setIsTestRideOpen] = useState(false);
  const [testRideStatus, setTestRideStatus] = useState({ type: '', message: '' });
  const [testRideForm, setTestRideForm] = useState({
    name: '',
    email: '',
    phone: '',
    bikeName: '',
    city: '',
    preferredDate: '',
    preferredTime: 'Morning',
  });
  const [scrollY, setScrollY] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [visibleSections, setVisibleSections] = useState({
    hero: true,
    features: false,
    featured: false,
    drops: false,
    cta: false,
  });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const sectionRefs = useRef({});

  const heroOffset = useMemo(() => {
    if (prefersReducedMotion) return { title: 0, copy: 0, icon: 0 };
    return {
      title: Math.min(scrollY * 0.18, 30),
      copy: Math.min(scrollY * 0.12, 20),
      icon: Math.min(scrollY * 0.24, 45),
    };
  }, [scrollY, prefersReducedMotion]);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [bikesData, salesData] = await Promise.all([
          bikesAPI.getAll({ limit: 12 }),
          features.getFlashSales().catch(() => []),
        ]);

        const bikesList = Array.isArray(bikesData) ? bikesData : [];
        const featured = bikesList.slice(0, 6);
        setFeaturedBikes(featured);

        // Get price drops from bikes that have originalPrice
        const priceDrops = bikesList
          .filter((bike) => bike.originalPrice && bike.originalPrice > bike.price)
          .map((bike) => ({
            ...bike,
            salePrice: bike.price,
            originalPrice: bike.originalPrice,
            discountPercent: Math.round(((bike.originalPrice - bike.price) / bike.originalPrice) * 100),
            saleName: 'Flash Sale',
          }))
          .sort((a, b) => b.discountPercent - a.discountPercent)
          .slice(0, 6);

        setPriceDropBikes(priceDrops.length > 0 ? priceDrops : []);

        setTestRideForm((prev) => ({
          ...prev,
          bikeName: prev.bikeName || featured[0]?.name || '',
        }));
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    loadHomeData();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    applyMotionPreference();

    const onScroll = () => {
      const nextScrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollY(nextScrollY);
      setScrollProgress(maxScroll > 0 ? (nextScrollY / maxScroll) * 100 : 0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const key = entry.target.getAttribute('data-section-key');
            if (key) {
              setVisibleSections((prev) => ({ ...prev, [key]: true }));
            }
          }
        });
      },
      { threshold: 0.2 }
    );

    Object.values(sectionRefs.current).forEach((element) => {
      if (element) observer.observe(element);
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    mediaQuery.addEventListener('change', applyMotionPreference);
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      mediaQuery.removeEventListener('change', applyMotionPreference);
      observer.disconnect();
    };
  }, []);

  const handleMagneticMove = (event) => {
    if (prefersReducedMotion) return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const offsetX = ((x / rect.width) - 0.5) * 8;
    const offsetY = ((y / rect.height) - 0.5) * 8;
    target.style.setProperty('--mx', `${offsetX}px`);
    target.style.setProperty('--my', `${offsetY}px`);
  };

  const resetMagneticMove = (event) => {
    const target = event.currentTarget;
    target.style.setProperty('--mx', '0px');
    target.style.setProperty('--my', '0px');
  };

  const handleCardTilt = (event) => {
    if (prefersReducedMotion) return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 7;
    const rotateX = ((y / rect.height) - 0.5) * -7;
    target.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
  };

  const resetCardTilt = (event) => {
    event.currentTarget.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  const formatSaleEndsIn = (dateString) => {
    if (!dateString) return 'Limited offer';
    const diffMs = new Date(dateString).getTime() - Date.now();
    if (diffMs <= 0) return 'Ending soon';

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ${hours % 24}h left`;
    return `${hours}h left`;
  };

  const openTestRideModal = (bikeName = '') => {
    setTestRideStatus({ type: '', message: '' });
    setTestRideForm((prev) => ({
      ...prev,
      bikeName: bikeName || prev.bikeName || featuredBikes[0]?.name || '',
    }));
    setIsTestRideOpen(true);
  };

  const closeTestRideModal = () => {
    setIsTestRideOpen(false);
    setTestRideStatus({ type: '', message: '' });
  };

  const handleTestRideSubmit = async (event) => {
    event.preventDefault();
    setIsSubmittingTestRide(true);
    setTestRideStatus({ type: '', message: '' });

    try {
      const { name, email, phone, bikeName, city, preferredDate, preferredTime } = testRideForm;
      const message = [
        `Test ride request details:`,
        `Bike: ${bikeName}`,
        `City: ${city}`,
        `Preferred date: ${preferredDate}`,
        `Preferred time: ${preferredTime}`,
        `Phone: ${phone}`,
      ].join('\n');

      await contact.submit({
        name,
        email,
        phone,
        subject: `Test Ride Request - ${bikeName}`,
        message,
      });

      setTestRideStatus({ type: 'success', message: 'Test ride request sent. Our team will contact you shortly.' });
      setTimeout(() => {
        closeTestRideModal();
      }, 1200);
    } catch (error) {
      setTestRideStatus({ type: 'error', message: error.message || 'Failed to send test ride request' });
    } finally {
      setIsSubmittingTestRide(false);
    }
  };

  return (
    <div className="home-experience">
      <div className="home-scroll-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />
      
      {/* Premium Hero Section */}
      <PremiumHero onTestRide={() => openTestRideModal()} />

      {/* Recently Price Dropped */}
      <section
        className="py-20 bg-white dark:bg-slate-900 transition-colors"
        ref={(el) => { sectionRefs.current.drops = el; }}
        data-section-key="drops"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="flex items-center justify-between mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold dark:text-white">Recently Price Dropped</h2>
            <motion.span 
              className="text-sm text-amber-700 dark:text-amber-300 px-4 py-2 bg-amber-100 dark:bg-amber-900/30 rounded-full font-semibold border border-amber-300 dark:border-amber-700"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ✨ Limited-time savings
            </motion.span>
          </motion.div>

          {priceDropBikes.length === 0 ? (
            <motion.div 
              className="bg-gray-50 dark:bg-slate-800 rounded-xl p-8 text-center border border-gray-200 dark:border-slate-700"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p className="text-slate-600 dark:text-slate-300">No active price drops right now. Check back soon for fresh deals.</p>
            </motion.div>
          ) : (
            <motion.div 
              className="grid md:grid-cols-3 gap-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.1,
                  },
                },
              }}
            >
              {priceDropBikes.map((bike) => (
                <motion.div
                  key={bike._id || bike.name}
                  className="home-drop-card rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow"
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                  }}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="relative overflow-hidden">
                    {bike.image ? (
                      <motion.img 
                        src={bike.image} 
                        alt={bike.name} 
                        className="w-full h-44 object-cover"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                      />
                    ) : (
                      <div className="w-full h-44 bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                        <Bike className="w-14 h-14 text-slate-400" />
                      </div>
                    )}
                    <motion.div 
                      className="home-drop-badge"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Percent className="w-3 h-3" /> {bike.discountPercent}% OFF
                    </motion.div>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{bike.saleName || 'Price drop'}</p>
                    <h3 className="font-semibold text-lg mb-2 dark:text-white">{bike.name}</h3>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-2xl font-bold text-red-600">₹{bike.salePrice?.toLocaleString('en-IN')}</span>
                      <span className="text-slate-400 line-through">₹{bike.originalPrice?.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <motion.div
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <Clock3 className="w-3 h-3" />
                        </motion.div>
                        {formatSaleEndsIn(bike.saleEndsAt)}
                      </span>
                      <motion.button
                        type="button"
                        className="px-3 py-1.5 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                        onClick={() => openTestRideModal(bike.name)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Test Ride
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section
        className="py-20 bg-gray-50 dark:bg-slate-800 transition-colors"
        ref={(el) => { sectionRefs.current.features = el; }}
        data-section-key="features"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2 
            className="text-4xl font-bold text-center mb-16 dark:text-white"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Why Choose BikeHub?
          </motion.h2>
          
          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.15,
                },
              },
            }}
          >
            {[
              { icon: Bike, title: 'Premium Selection', desc: 'Curated collection of top-quality bikes from world-leading brands' },
              { icon: Shield, title: 'Secure Shopping', desc: 'Protected transactions and guaranteed authenticity' },
              { icon: Headphones, title: 'Expert Support', desc: '24/7 customer support and personalized guidance' },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                className="text-center p-8 rounded-xl bg-white dark:bg-slate-700 hover:shadow-xl dark:hover:shadow-black/40 transition-all border border-gray-200 dark:border-slate-600"
                variants={{
                  hidden: { opacity: 0, y: 30 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                }}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center shadow-lg"
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </motion.div>
                <h3 className="text-xl font-semibold mb-2 dark:text-white">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Bikes */}
      <section
        className="py-20 bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 dark:bg-gradient-to-br dark:from-slate-900 dark:via-emerald-900/20 dark:to-teal-900/20 transition-colors relative"
        ref={(el) => { sectionRefs.current.featured = el; }}
        data-section-key="featured"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="flex items-center justify-between mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold dark:text-white">Featured Bikes</h2>
            <Link to="/bikes" className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-semibold flex items-center gap-2 group">
              View All 
              <motion.span
                className="inline-block"
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                &rarr;
              </motion.span>
            </Link>
          </motion.div>

          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <motion.div 
                  key={i} 
                  className="bg-white dark:bg-slate-700 rounded-lg shadow-md overflow-hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="w-full h-48 bg-slate-200 dark:bg-slate-600 animate-pulse" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-600 rounded w-1/2 animate-pulse" />
                    <div className="h-6 bg-slate-200 dark:bg-slate-600 rounded w-1/3 animate-pulse" />
                  </div>
                </motion.div>
              ))}
            </div>
          ) : featuredBikes.length === 0 ? (
            <motion.p 
              className="text-center text-slate-600 dark:text-slate-400 py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              No bikes available yet.
            </motion.p>
          ) : (
            <motion.div 
              className="grid md:grid-cols-3 gap-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.1,
                  },
                },
              }}
            >
              {featuredBikes.map((bike) => (
                <motion.div
                  key={bike._id}
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                  }}
                >
                  <Link to={`/bikes/${bike._id}`}>
                    <motion.div
                      className="bg-white dark:bg-slate-700 rounded-lg shadow-md hover:shadow-xl dark:hover:shadow-slate-600/50 transition-shadow overflow-hidden cursor-pointer h-full home-bike-card"
                      onMouseMove={handleCardTilt}
                      onMouseLeave={resetCardTilt}
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.3 }}
                    >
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
                      <div className={`w-full h-48 bg-slate-100 dark:bg-slate-600 flex items-center justify-center ${bike.image ? 'hidden' : ''}`}>
                        <Bike className="w-16 h-16 text-slate-300 dark:text-slate-500" />
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-lg mb-1 dark:text-white">{bike.name}</h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm mb-3">{bike.brand}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">₹{bike.price?.toLocaleString('en-IN')}</span>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="text-sm font-medium dark:text-slate-200">{bike.rating}</span>
                          </div>
                        </div>
                        <motion.button
                          className="mt-3 w-full py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium home-magnetic"
                          onMouseMove={handleMagneticMove}
                          onMouseLeave={resetMagneticMove}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          View Details
                        </motion.button>
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Recently Viewed */}
      <RecentlyViewedWidget />

      {/* Newsletter Section */}
      <NewsletterSection />

      {/* CTA Section */}
      <section
        className="py-24 bg-gradient-to-r from-gray-50 to-yellow-50 dark:from-slate-800 dark:to-slate-700 text-slate-900 dark:text-white relative overflow-hidden"
        ref={(el) => { sectionRefs.current.cta = el; }}
        data-section-key="cta"
      >
        <motion.div 
          className="absolute inset-0 opacity-10"
          animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
          transition={{ duration: 20, repeat: Infinity }}
          style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }}
        />
        
        <div className="max-w-4xl mx-auto text-center px-4 relative z-10">
          <motion.h2 
            className="text-5xl md:text-6xl font-bold mb-6"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            Ready to Ride?
          </motion.h2>
          
          <motion.p 
            className="text-xl md:text-2xl mb-10 text-slate-700 dark:text-slate-300"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            viewport={{ once: true }}
          >
            Join thousands of satisfied customers and find your perfect bike today.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Link
              to="/signup"
              className="inline-flex items-center px-10 py-4 bg-amber-500 text-white rounded-lg font-bold hover:bg-amber-600 transition-colors shadow-xl transform hover:scale-105"
              onMouseMove={handleMagneticMove}
              onMouseLeave={resetMagneticMove}
            >
              <Zap className="w-5 h-5 mr-2" />
              Get Started Now
            </Link>
          </motion.div>
        </div>
      </section>

      {isTestRideOpen && (
        <div className="home-modal-backdrop" role="dialog" aria-modal="true" aria-label="Book Test Ride">
          <div className="home-modal-card">
            <button type="button" className="home-modal-close" onClick={closeTestRideModal}>
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-2xl font-bold mb-2">Book Test Ride</h3>
            <p className="text-slate-600 mb-5">Share your preferred slot and we will confirm quickly.</p>

            {testRideStatus.message && (
              <div className={`home-modal-alert ${testRideStatus.type === 'success' ? 'success' : 'error'}`}>
                {testRideStatus.message}
              </div>
            )}

            <form onSubmit={handleTestRideSubmit} className="home-test-ride-form">
              <input
                type="text"
                placeholder="Full Name"
                value={testRideForm.name}
                onChange={(e) => setTestRideForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={testRideForm.email}
                onChange={(e) => setTestRideForm((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
              <input
                type="tel"
                placeholder="Phone"
                value={testRideForm.phone}
                onChange={(e) => setTestRideForm((prev) => ({ ...prev, phone: e.target.value }))}
                required
              />
              <select
                value={testRideForm.bikeName}
                onChange={(e) => setTestRideForm((prev) => ({ ...prev, bikeName: e.target.value }))}
                required
              >
                <option value="" disabled>Select Bike</option>
                {[...featuredBikes, ...priceDropBikes]
                  .filter((bike, index, self) => bike?.name && self.findIndex((b) => b.name === bike.name) === index)
                  .map((bike) => (
                    <option key={bike._id || bike.name} value={bike.name}>{bike.name}</option>
                  ))}
              </select>
              <div className="home-form-row">
                <label>
                  <MapPin className="w-4 h-4" />
                  <input
                    type="text"
                    placeholder="City"
                    value={testRideForm.city}
                    onChange={(e) => setTestRideForm((prev) => ({ ...prev, city: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  <Calendar className="w-4 h-4" />
                  <input
                    type="date"
                    value={testRideForm.preferredDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setTestRideForm((prev) => ({ ...prev, preferredDate: e.target.value }))}
                    required
                  />
                </label>
              </div>
              <select
                value={testRideForm.preferredTime}
                onChange={(e) => setTestRideForm((prev) => ({ ...prev, preferredTime: e.target.value }))}
                required
              >
                <option value="Morning">Morning (9 AM - 12 PM)</option>
                <option value="Afternoon">Afternoon (12 PM - 4 PM)</option>
                <option value="Evening">Evening (4 PM - 7 PM)</option>
              </select>

              <button type="submit" disabled={isSubmittingTestRide} className="home-submit-test-ride">
                {isSubmittingTestRide ? 'Sending Request...' : 'Confirm Test Ride'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
