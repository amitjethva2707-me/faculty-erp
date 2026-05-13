"use client";

import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface DataPoint {
  label: string;
  percentage: number;
  present: number;
  total: number;
}

interface ClassItem {
  _id: string;
  className: string;
  subject: string;
  semester: number;
}

export default function AttendanceAnalyticsChart() {
  const [data, setData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  
  const [view, setView] = useState<'trend' | 'class-comparison' | 'subject-comparison'>('trend');
  const [timeRange, setTimeRange] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [classId, setClassId] = useState<string>('all');

  useEffect(() => {
    // Fetch classes for dropdown
    fetch('/api/classes?limit=100')
      .then(r => r.json())
      .then(res => {
        const items = res?.data?.classes || res?.classes || res?.data || [];
        if (Array.isArray(items)) {
           setClasses(items);
        } else if (items.data && Array.isArray(items.data)) {
           setClasses(items.data);
        }
      })
      .catch(err => console.error("Error fetching classes:", err));
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams({
      view,
      timeRange,
      ...(classId !== 'all' ? { classId } : {})
    });

    fetch(`/api/analytics/attendance?${query.toString()}`)
      .then(r => r.json())
      .then(res => {
        setData(res.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching attendance analytics:", err);
        setLoading(false);
      });
  }, [view, timeRange, classId]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const { percentage, present, total } = payload[0].payload;
      return (
        <div style={{ background: 'var(--surface)', padding: '12px', border: '1px solid var(--outline-variant)', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: 'var(--on-surface)' }}>{label}</p>
          <p style={{ margin: '0 0 4px 0', color: 'var(--primary)' }}>Attendance: <strong>{percentage}%</strong></p>
          <p style={{ margin: '0', color: 'var(--on-surface-variant)', fontSize: '12px' }}>Present: {present} / {total}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="text-headline-sm">Attendance Analytics</h2>
          <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 2 }}>Interactive visualization of attendance data</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <select 
            className="input" 
            style={{ padding: '6px 12px', fontSize: '13px', width: 'auto' }}
            value={view} 
            onChange={e => setView(e.target.value as any)}
          >
            <option value="trend">Trend Over Time</option>
            <option value="class-comparison">Class Comparison</option>
            <option value="subject-comparison">Subject Comparison</option>
          </select>

          {view === 'trend' && (
            <select 
              className="input" 
              style={{ padding: '6px 12px', fontSize: '13px', width: 'auto' }}
              value={timeRange} 
              onChange={e => setTimeRange(e.target.value as any)}
            >
              <option value="daily">Daily (Last 30 days)</option>
              <option value="weekly">Weekly (Last 12 weeks)</option>
              <option value="monthly">Monthly (Last 6 months)</option>
            </select>
          )}

          {(view === 'trend' || view === 'subject-comparison') && (
            <select 
              className="input" 
              style={{ padding: '6px 12px', fontSize: '13px', width: 'auto', maxWidth: '200px' }}
              value={classId} 
              onChange={e => setClassId(e.target.value)}
            >
              <option value="all">All Classes</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{c.className} - {c.subject} (Sem {c.semester})</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--surface-container-highest)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : data.length === 0 ? (
        <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--on-surface-variant)' }}>
          No data available for the selected filters
        </div>
      ) : (
        <div style={{ height: 300, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            {view === 'trend' ? (
              <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--outline-variant)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--on-surface-variant)" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="var(--on-surface-variant)" fontSize={12} tickLine={false} axisLine={false} dx={-10} domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
                <Line 
                  type="monotone" 
                  name="Attendance %"
                  dataKey="percentage" 
                  stroke="var(--primary)" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: 'var(--primary)', strokeWidth: 2, stroke: 'var(--surface)' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            ) : (
              <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--outline-variant)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--on-surface-variant)" fontSize={12} tickLine={false} axisLine={false} dy={10} 
                  tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val} 
                />
                <YAxis stroke="var(--on-surface-variant)" fontSize={12} tickLine={false} axisLine={false} dx={-10} domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
                <Bar 
                  name="Attendance %"
                  dataKey="percentage" 
                  fill="var(--primary)" 
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
