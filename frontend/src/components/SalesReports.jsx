import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package,
  Calendar, ArrowUpRight, ArrowDownRight, BarChart3, PieChart, Activity
} from 'lucide-react';

// Simple Bar Chart Component
function BarChart({ data, height = 200, title }) {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-blue-600" />
        {title}
      </h3>
      <div className="flex items-end gap-2" style={{ height: `${height}px` }}>
        {data.map((item, idx) => (
          <div key={idx} className="flex-1 flex flex-col items-center">
            <div 
              className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md transition-all duration-500 hover:from-blue-700 hover:to-blue-500"
              style={{ 
                height: `${(item.value / maxValue) * 100}%`,
                minHeight: item.value > 0 ? '20px' : '0'
              }}
              title={`${item.label}: ₹${item.value.toLocaleString('en-IN')}`}
            />
            <span className="text-xs text-slate-500 mt-2 truncate w-full text-center">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Simple Line Chart Component
function LineChart({ data, height = 200, title, color = 'blue' }) {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;
  
  const points = data.map((d, idx) => {
    const x = (idx / (data.length - 1)) * 100;
    const y = 100 - ((d.value - minValue) / range) * 80;
    return `${x},${y}`;
  }).join(' ');

  const colors = {
    blue: { line: '#3b82f6', fill: '#dbeafe' },
    green: { line: '#22c55e', fill: '#dcfce7' },
    purple: { line: '#8b5cf6', fill: '#ede9fe' },
    orange: { line: '#f97316', fill: '#ffedd5' },
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5" style={{ color: colors[color].line }} />
        {title}
      </h3>
      <div style={{ height: `${height}px` }} className="relative">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          {/* Grid lines */}
          <line x1="0" y1="25" x2="100" y2="25" stroke="#e2e8f0" strokeWidth="0.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#e2e8f0" strokeWidth="0.5" />
          <line x1="0" y1="75" x2="100" y2="75" stroke="#e2e8f0" strokeWidth="0.5" />
          
          {/* Area fill */}
          <polygon
            points={`0,100 ${points} 100,100`}
            fill={colors[color].fill}
            opacity="0.3"
          />
          
          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke={colors[color].line}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Data points */}
          {data.map((d, idx) => {
            const x = (idx / (data.length - 1)) * 100;
            const y = 100 - ((d.value - minValue) / range) * 80;
            return (
              <circle
                key={idx}
                cx={x}
                cy={y}
                r="2"
                fill={colors[color].line}
              />
            );
          })}
        </svg>
        
        {/* X-axis labels */}
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          {data.map((d, idx) => (
            <span key={idx}>{d.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Donut/Pie Chart Component
function DonutChart({ data, title, size = 180 }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let cumulativePercent = 0;
  
  const colors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
  
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
        <PieChart className="w-5 h-5 text-purple-600" />
        {title}
      </h3>
      <div className="flex items-center gap-6">
        <div className="relative" style={{ width: size, height: size }}>
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            {data.map((item, idx) => {
              const percent = (item.value / total) * 100;
              const startPercent = cumulativePercent;
              cumulativePercent += percent;
              
              const dashArray = `${percent} ${100 - percent}`;
              const dashOffset = 100 - startPercent;
              
              return (
                <circle
                  key={idx}
                  cx="18"
                  cy="18"
                  r="15.9155"
                  fill="none"
                  stroke={colors[idx % colors.length]}
                  strokeWidth="3"
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold dark:text-white">{total}</span>
            <span className="text-xs text-slate-500">Total</span>
          </div>
        </div>
        
        {/* Legend */}
        <div className="flex-1 space-y-2">
          {data.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors[idx % colors.length] }}
                />
                <span className="text-sm text-slate-600 dark:text-slate-300 capitalize">
                  {item.label}
                </span>
              </div>
              <span className="text-sm font-medium dark:text-white">
                {item.value} ({((item.value / total) * 100).toFixed(1)}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Stat Card with Trend
function StatCard({ title, value, change, changeType, icon: Icon, color = 'blue' }) {
  const isPositive = changeType === 'positive';
  
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };
  
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`${colorClasses[color]} w-12 h-12 rounded-xl flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change && (
          <span className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {change}
          </span>
        )}
      </div>
      <p className="text-3xl font-bold dark:text-white">{value}</p>
      <p className="text-slate-500 text-sm mt-1">{title}</p>
    </div>
  );
}

export default function SalesReports({ stats }) {
  const [timeRange, setTimeRange] = useState('week');
  
  // Format revenue data for charts
  const revenueData = stats?.revenueByDay?.map(d => ({
    label: new Date(d._id).toLocaleDateString('en-IN', { weekday: 'short' }),
    value: d.revenue || 0,
  })) || [];
  
  const ordersData = stats?.revenueByDay?.map(d => ({
    label: new Date(d._id).toLocaleDateString('en-IN', { weekday: 'short' }),
    value: d.orders || 0,
  })) || [];
  
  const ordersByStatus = stats?.ordersByStatus?.map(s => ({
    label: s._id || 'unknown',
    value: s.count,
  })) || [];
  
  const salesByCategory = stats?.salesByCategory?.map(s => ({
    label: s._id || 'Other',
    value: s.revenue || 0,
    count: s.count || 0,
  })) || [];

  // Calculate totals and comparisons
  const totalRevenue = stats?.totalRevenue || 0;
  const totalOrders = stats?.totalOrders || 0;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  
  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold dark:text-white">Sales Analytics</h2>
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
          {['week', 'month', 'year'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                timeRange === range 
                  ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-400 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString('en-IN')}`}
          change="+12.5%"
          changeType="positive"
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Total Orders"
          value={totalOrders}
          change="+8.2%"
          changeType="positive"
          icon={ShoppingCart}
          color="blue"
        />
        <StatCard
          title="Avg Order Value"
          value={`₹${avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          change="+3.1%"
          changeType="positive"
          icon={TrendingUp}
          color="purple"
        />
        <StatCard
          title="Total Customers"
          value={stats?.totalUsers || 0}
          change="+24"
          changeType="positive"
          icon={Users}
          color="orange"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        {revenueData.length > 0 ? (
          <BarChart 
            data={revenueData} 
            title="Daily Revenue (Last 7 Days)" 
            height={200}
          />
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm flex items-center justify-center h-[280px]">
            <p className="text-slate-500">No revenue data available</p>
          </div>
        )}
        
        {/* Orders Chart */}
        {ordersData.length > 0 ? (
          <LineChart 
            data={ordersData} 
            title="Daily Orders" 
            height={200}
            color="green"
          />
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm flex items-center justify-center h-[280px]">
            <p className="text-slate-500">No order data available</p>
          </div>
        )}
      </div>

      {/* Second Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Orders by Status */}
        {ordersByStatus.length > 0 ? (
          <DonutChart 
            data={ordersByStatus} 
            title="Orders by Status"
          />
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm flex items-center justify-center h-[280px]">
            <p className="text-slate-500">No status data available</p>
          </div>
        )}
        
        {/* Top Categories by Revenue */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-orange-600" />
            Top Categories by Revenue
          </h3>
          {salesByCategory.length > 0 ? (
            <div className="space-y-4">
              {salesByCategory.slice(0, 5).map((cat, idx) => {
                const maxRevenue = salesByCategory[0]?.value || 1;
                const percent = (cat.value / maxRevenue) * 100;
                
                return (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200 capitalize">
                        {cat.label}
                      </span>
                      <span className="text-sm text-slate-500">
                        ₹{cat.value.toLocaleString('en-IN')} ({cat.count} items)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-[180px] flex items-center justify-center">
              <p className="text-slate-500">No category data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Quick Summary
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-blue-100 text-sm">Total Products</p>
            <p className="text-2xl font-bold">{stats?.totalBikes || 0}</p>
          </div>
          <div>
            <p className="text-blue-100 text-sm">Active Users</p>
            <p className="text-2xl font-bold">{stats?.totalUsers || 0}</p>
          </div>
          <div>
            <p className="text-blue-100 text-sm">Pending Orders</p>
            <p className="text-2xl font-bold">
              {ordersByStatus.find(s => s.label === 'pending')?.value || 0}
            </p>
          </div>
          <div>
            <p className="text-blue-100 text-sm">Delivered Orders</p>
            <p className="text-2xl font-bold">
              {ordersByStatus.find(s => s.label === 'delivered')?.value || 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
