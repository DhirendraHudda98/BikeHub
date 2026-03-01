import React from 'react';
import { Link } from 'react-router-dom';
import { Bike, Users, Award, Shield } from 'lucide-react';

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-700 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">About BikeHub</h1>
          <p className="text-xl text-slate-200">
            Your premier destination for quality bikes since 2020
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-6 text-center">Our Mission</h2>
          <p className="text-slate-600 text-lg leading-relaxed text-center">
            At BikeHub, we believe motorcycling is more than just a hobby &mdash; it&apos;s a way of life.
            Our mission is to connect riders with the perfect motorcycle for their adventure, whether it&apos;s
            commuting through the city or exploring highways.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-12 text-center">Why BikeHub?</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: Bike, title: 'Premium Selection', desc: 'Curated collection of top-quality motorcycles from the world\'s best brands.' },
              { icon: Users, title: 'Expert Team', desc: 'Our team of motorcycle enthusiasts is here to help you find the perfect ride.' },
              { icon: Award, title: 'Quality Assured', desc: 'Every motorcycle goes through rigorous quality checks before reaching you.' },
              { icon: Shield, title: '2-Year Warranty', desc: 'All motorcycles come with a comprehensive 2-year warranty for peace of mind.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-6 bg-white rounded-lg shadow-sm">
                <Icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                <h3 className="text-xl font-semibold mb-2">{title}</h3>
                <p className="text-slate-600 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {[{ num: '10,000+', label: 'Happy Customers' }, { num: '500+', label: 'Bikes Available' }, { num: '50+', label: 'Brands' }].map(({ num, label }) => (
              <div key={label}>
                <p className="text-5xl font-bold mb-2">{num}</p>
                <p className="text-blue-100 text-lg">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Find Your Bike?</h2>
        <p className="text-slate-600 mb-8">Browse our collection and find the perfect ride for you.</p>
        <Link to="/bikes" className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
          Shop Now
        </Link>
      </section>
    </div>
  );
}
