import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts';

const COLORS = ['#D4AF37', '#40C4FF', '#FFAB00', '#4CAF50']; // Gold, Blue, Orange, Green

export default function AnalyticsCharts({ activities = [] }) {
  const chartData = useMemo(() => {
    // 1. Process Daily Trends (last 30 days)
    const dailyMap = {};
    const now = new Date();
    
    // Initialize last 30 days with zeros
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyMap[dateStr] = { name: dateStr, revenue: 0, bookings: 0, orders: 0 };
    }

    // Fill with real data
    activities.forEach(a => {
      const date = new Date(a.date || a.createdAt);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      if (dailyMap[dateStr]) {
        const amount = Number(a.amount || a.totalPrice || a.totalAmount || 0);
        dailyMap[dateStr].revenue += amount;
        if (a.type === 'BOOKING') dailyMap[dateStr].bookings += 1;
        if (a.type === 'ORDER') dailyMap[dateStr].orders += 1;
      }
    });

    const dailyData = Object.values(dailyMap);

    // 2. Process Category Mix
    const mixMap = {
      'Hotel Bookings': 0,
      'Restaurant Orders': 0
    };

    activities.forEach(a => {
      const amount = Number(a.amount || a.totalPrice || a.totalAmount || 0);
      if (a.type === 'BOOKING') mixMap['Hotel Bookings'] += amount;
      if (a.type === 'ORDER') mixMap['Restaurant Orders'] += amount;
    });

    const mixData = Object.entries(mixMap).map(([name, value]) => ({ name, value }));

    return { dailyData, mixData };
  }, [activities]);

  const formatCurrency = (value) => `${(value / 1000).toFixed(0)}k`;

  return (
    <div className="analytics-section">
      <div className="analytics-grid">
        {/* Revenue Trend Area Chart */}
        <div className="card chart-card revenue-trend">
          <div className="chart-header">
            <h4>Revenue Trends (30 Days)</h4>
            <p className="muted">Daily income growth across all services</p>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={chartData.dailyData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="var(--color-text-muted)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  minTickGap={30}
                />
                <YAxis 
                  stroke="var(--color-text-muted)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={formatCurrency}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-gold)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--color-gold)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#D4AF37" 
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Volume Mix Bar Chart */}
        <div className="card chart-card volume-mix">
            <div className="chart-header">
                <h4>Activity Volume</h4>
                <p className="muted">Total bookings vs. orders processed</p>
            </div>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <BarChart data={chartData.dailyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={10} tickLine={false} axisLine={false} minTickGap={30} />
                        <YAxis stroke="var(--color-text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        />
                        <Legend iconType="circle" />
                        <Bar dataKey="bookings" name="Bookings" fill="#40C4FF" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="orders" name="Orders" fill="#FFAB00" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Revenue Breakdown Pie Chart */}
        <div className="card chart-card revenue-pie">
          <div className="chart-header">
            <h4>Revenue Mix</h4>
            <p className="muted">Income distribution by service type</p>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={chartData.mixData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.mixData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                   formatter={(value) => `${value.toLocaleString()} RWF`}
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <style>{`
        .analytics-section { margin-bottom: 3rem; }
        .analytics-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; }
        .chart-card { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
        .chart-header h4 { margin: 0; color: var(--color-gold); font-family: var(--font-display); font-size: 1.25rem; }
        .chart-header p { margin: 0.25rem 0 0; font-size: 0.85rem; }
        
        .revenue-pie { grid-column: 2; grid-row: 1 / span 2; }
        .revenue-trend { grid-column: 1; }
        .volume-mix { grid-column: 1; }

        @media (max-width: 1024px) {
            .analytics-grid { grid-template-columns: 1fr; }
            .revenue-pie, .revenue-trend, .volume-mix { grid-column: 1; grid-row: auto; }
        }
      `}</style>
    </div>
  );
}
