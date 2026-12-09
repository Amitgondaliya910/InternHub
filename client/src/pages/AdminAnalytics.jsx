import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList
} from 'recharts';

const COLORS = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#6366f1', '#14b8a6', '#f43f5e'];
const STATUS_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeframe, setTimeframe] = useState('Last 30 Days');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5001/api/admin/analytics?timeframe=${encodeURIComponent(timeframe)}`, {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        setData(res.data.data);
      } else {
        setError('Failed to fetch analytics data.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while loading analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeframe]);

  const exportReport = () => {
    if (!data) return;
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Category,Metric,Value\n";
    csvContent += `KPI,Total Students,${data.kpis.totalStudents}\n`;
    csvContent += `KPI,Total Companies,${data.kpis.totalCompanies}\n`;
    csvContent += `KPI,Total Internships,${data.kpis.totalInternships}\n`;
    csvContent += `KPI,Total Applications,${data.kpis.totalApplications}\n`;
    
    if (data.kpis.growth) {
      csvContent += `KPI Growth,Students,${data.kpis.growth.students}%\n`;
      csvContent += `KPI Growth,Companies,${data.kpis.growth.companies}%\n`;
      csvContent += `KPI Growth,Internships,${data.kpis.growth.internships}%\n`;
      csvContent += `KPI Growth,Applications,${data.kpis.growth.applications}%\n`;
    }

    data.applicationStatus?.forEach(s => csvContent += `Application Status,${s.name},${s.value}\n`);
    data.internshipStatus?.forEach(s => csvContent += `Internship Status,${s.name},${s.value}\n`);
    data.internshipsByCategory?.forEach(c => csvContent += `Internships by Category,${c.name.replace(/,/g, ' ')},${c.value}\n`);
    
    data.topCompanies?.forEach((c) => {
      csvContent += `Top Companies,${c.name.replace(/,/g, ' ')},${c.applications}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `InternHub_Analytics_${timeframe.replace(/ /g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && !data) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center flex-grow-1 h-100" style={{ minHeight: '600px', backgroundColor: '#f8fafc', margin: '-1.5rem', padding: '1.5rem' }}>
        <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <h5 className="text-dark fw-bold">Compiling Analytics</h5>
        <p className="text-secondary">Please wait while we gather platform data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 h-100 text-center py-5" style={{ minHeight: '600px', backgroundColor: '#f8fafc', margin: '-1.5rem', padding: '1.5rem' }}>
        <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center mb-4" style={{ width: '80px', height: '80px' }}>
          <i className="bi bi-exclamation-triangle fs-1"></i>
        </div>
        <h4 className="fw-bold text-dark">Analytics Unavailable</h4>
        <p className="text-secondary mb-4" style={{ maxWidth: '400px' }}>{error}</p>
        <button className="btn btn-primary px-4 py-2 fw-medium shadow-sm rounded-3" onClick={fetchAnalytics}>
          <i className="bi bi-arrow-clockwise me-2"></i> Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="d-flex flex-column h-100 animate-fade-in pb-5" style={{ backgroundColor: '#f8fafc', margin: '-1.5rem', padding: '1.5rem' }}>
      
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 mt-4">
        <div>
          <h3 className="fw-bold mb-0 text-dark" style={{ letterSpacing: '-0.5px' }}>Platform Analytics</h3>
          <p className="text-secondary mt-1 mb-0" style={{ fontSize: '0.9rem' }}>Comprehensive overview of platform performance and activity.</p>
        </div>
        <div className="d-flex gap-3 align-items-center">
          <div className="position-relative">
            <i className="bi bi-calendar3 position-absolute text-secondary" style={{ left: '12px', top: '50%', transform: 'translateY(-50%)' }}></i>
            <select 
              className="form-select bg-white text-dark shadow-sm border-light rounded-3 cursor-pointer fw-medium transition-all"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              style={{ width: '190px', paddingLeft: '38px', fontSize: '0.9rem', height: '42px' }}
            >
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Last 3 Months">Last 3 Months</option>
              <option value="Last 6 Months">Last 6 Months</option>
            </select>
          </div>
          <button 
            className="btn btn-primary d-flex align-items-center justify-content-center gap-2 px-4 fw-semibold shadow-sm rounded-3 border-0 transition-all hover-lift"
            onClick={exportReport}
            style={{ backgroundColor: '#2563eb', height: '42px', fontSize: '0.9rem', letterSpacing: '0.3px' }}
          >
            <i className="bi bi-download" style={{ fontSize: '1.05rem', marginTop: '-2px' }}></i>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-4 mb-4">
        {[
          { title: 'Total Students', value: data.kpis.totalStudents, growth: data.kpis.growth?.students || 0, icon: 'bi-people', color: '#2563eb', bg: '#eff6ff' },
          { title: 'Total Companies', value: data.kpis.totalCompanies, growth: data.kpis.growth?.companies || 0, icon: 'bi-building', color: '#10b981', bg: '#ecfdf5' },
          { title: 'Total Internships', value: data.kpis.totalInternships, growth: data.kpis.growth?.internships || 0, icon: 'bi-briefcase', color: '#8b5cf6', bg: '#f5f3ff' },
          { title: 'Total Applications', value: data.kpis.totalApplications, growth: data.kpis.growth?.applications || 0, icon: 'bi-file-earmark-text', color: '#f59e0b', bg: '#fffbeb' },
        ].map((stat, idx) => {
          const isPositive = stat.growth > 0;
          const isNegative = stat.growth < 0;
          const badgeClass = isPositive ? 'bg-success-subtle text-success' : isNegative ? 'bg-danger-subtle text-danger' : 'bg-secondary-subtle text-secondary';
          const iconClass = isPositive ? 'bi-arrow-up-right' : isNegative ? 'bi-arrow-down-right' : 'bi-arrow-right';
          const badgeText = isPositive ? `+${stat.growth}%` : `${stat.growth}%`;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={idx}>
              <div className="bg-white p-4 rounded-4 shadow-sm border h-100 d-flex flex-column justify-content-center transition-all hover-lift" style={{ borderColor: '#e2e8f0' }}>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="rounded-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', backgroundColor: stat.bg, color: stat.color }}>
                    <i className={`bi ${stat.icon} fs-4`}></i>
                  </div>
                  <p className="text-secondary mb-0 fw-medium" style={{ fontSize: '0.95rem' }}>{stat.title}</p>
                </div>
                <div className="d-flex align-items-end justify-content-between mt-2">
                  <h2 className="fw-bolder mb-0 text-dark ms-1" style={{ letterSpacing: '-0.5px' }}>{stat.value.toLocaleString()}</h2>
                  <div className="d-flex align-items-center gap-2">
                    <div className={`badge ${badgeClass} rounded-pill px-2 py-1 d-flex align-items-center gap-1`} style={{ fontSize: '0.75rem', fontWeight: '600' }}>
                      <i className={`bi ${iconClass}`}></i> 
                      <span>{badgeText}</span>
                    </div>
                    <span className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: '500' }}>
                      {timeframe === 'Last 7 Days' ? 'vs prev 7 days' : timeframe === 'Last 30 Days' ? 'vs prev 30 days' : timeframe === 'Last 3 Months' ? 'vs prev 3 months' : 'vs prev 6 months'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Platform Growth & Application Status */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-8">
          <div className="bg-white p-4 rounded-4 shadow-sm border h-100" style={{ borderColor: '#e2e8f0' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold text-dark mb-0" style={{ fontSize: '0.95rem' }}>Platform Growth (Registrations)</h6>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex align-items-center gap-2">
                  <span className="rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: '#10b981' }}></span>
                  <span className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>Companies</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: '#2563eb' }}></span>
                  <span className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>Students</span>
                </div>
              </div>
            </div>
            <div style={{ height: '260px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.platformGrowth} margin={{ top: 10, right: 20, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(val) => { const d = new Date(val); return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}` }} dy={10} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip labelFormatter={(val) => { const d = new Date(val); return d.toLocaleDateString('default', { month: 'long', day: 'numeric', year: 'numeric' }); }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} cursor={{ fill: '#f8fafc' }} />
                  <Line type="monotone" dataKey="students" name="Students" stroke="#2563eb" strokeWidth={4} dot={data.platformGrowth?.length > 15 ? false : { r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }} />
                  <Line type="monotone" dataKey="companies" name="Companies" stroke="#10b981" strokeWidth={2} dot={data.platformGrowth?.length > 15 ? false : { r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="bg-white p-4 rounded-4 shadow-sm border h-100 d-flex flex-column" style={{ borderColor: '#e2e8f0' }}>
            <h6 className="fw-bold text-dark mb-2" style={{ fontSize: '0.95rem' }}>Application Status</h6>
            <div className="d-flex flex-column justify-content-center flex-grow-1" style={{ minHeight: '260px' }}>
              <div className="position-relative" style={{ height: '200px', width: '100%' }}>
                {(() => {
                  const pieData = data.applicationStatus.filter(s => s.name !== 'Joining Details Shared' && s.name !== 'Interview');
                  const totalApps = pieData.reduce((sum, item) => sum + item.value, 0);
                  
                  return (
                    <>
                      <div className="position-absolute top-50 start-50 translate-middle text-center" style={{ pointerEvents: 'none', marginTop: '-2px' }}>
                        <div className="fw-bolder text-dark" style={{ fontSize: '1.6rem', lineHeight: '1' }}>{totalApps}</div>
                        <div className="text-secondary fw-medium mt-1" style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Applications</div>
                      </div>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={3}
                            dataKey="value"
                            stroke="none"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const payloadData = payload[0].payload;
                                const percentage = totalApps > 0 ? ((payloadData.value / totalApps) * 100).toFixed(1) : 0;
                                return (
                                  <div className="bg-white p-3 rounded-3 shadow-lg border" style={{ borderColor: '#e2e8f0', minWidth: '150px' }}>
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                      <span className="rounded-circle" style={{ width: '8px', height: '8px', backgroundColor: payload[0].payload.fill }}></span>
                                      <span className="fw-bold text-dark">{payloadData.name}</span>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center mt-1">
                                      <span className="text-secondary fw-bold" style={{ fontSize: '1rem' }}>{payloadData.value}</span>
                                      <span className="badge bg-light text-dark border">{percentage}%</span>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }} 
                            cursor={{ fill: 'transparent' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </>
                  );
                })()}
              </div>
              <div className="d-grid mt-4 px-2" style={{ gridTemplateColumns: 'repeat(2, 1fr)', rowGap: '14px', columnGap: '12px' }}>
                {data.applicationStatus.filter(s => s.name !== 'Joining Details Shared' && s.name !== 'Interview').map((entry, index) => (
                  <div key={`legend-${index}`} className="d-flex align-items-center justify-content-between pe-2">
                    <div className="d-flex align-items-center gap-2 overflow-hidden">
                      <span className="rounded-circle flex-shrink-0" style={{ width: '10px', height: '10px', backgroundColor: COLORS[index % COLORS.length] }}></span>
                      <span className="text-secondary fw-medium text-truncate" style={{ fontSize: '0.8rem' }} title={entry.name}>
                        {entry.name}
                      </span>
                    </div>
                    <span className="text-dark fw-bold ms-2" style={{ fontSize: '0.85rem' }}>{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Applications Over Time & Internship Status */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-8">
          <div className="bg-white p-4 rounded-4 shadow-sm border h-100 d-flex flex-column" style={{ borderColor: '#e2e8f0' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold text-dark mb-0" style={{ fontSize: '0.95rem' }}>Applications Over Time</h6>
              <div className="d-flex align-items-center gap-2">
                <span className="rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: '#3b82f6' }}></span>
                <span className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>Applications</span>
              </div>
            </div>
            <div className="flex-grow-1" style={{ minHeight: '280px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.applicationsOverTime} margin={{ top: 10, right: 20, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(val) => { const d = new Date(val); return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}` }} dy={10} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip labelFormatter={(val) => { const d = new Date(val); return d.toLocaleDateString('default', { month: 'long', day: 'numeric', year: 'numeric' }); }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                  <Area type="monotone" dataKey="applications" name="Applications" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorBlue)" dot={data.applicationsOverTime?.length > 15 ? false : { r: 4, strokeWidth: 2, fill: '#fff', stroke: '#3b82f6' }} activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="bg-white p-4 rounded-4 shadow-sm border h-100 d-flex flex-column" style={{ borderColor: '#e2e8f0' }}>
            <h6 className="fw-bold text-dark mb-4" style={{ fontSize: '0.95rem' }}>Internship Status</h6>
            <div className="d-flex flex-column gap-3 flex-grow-1 justify-content-center mt-2">
              {data.internshipStatus.map((status, index) => {
                const total = data.kpis.totalInternships || 1;
                const percentage = ((status.value / total) * 100).toFixed(1);
                const color = STATUS_COLORS[index % STATUS_COLORS.length] || '#94a3b8';
                
                return (
                  <div key={index} className="d-flex align-items-center p-3 rounded-3 transition-all hover-lift" style={{ backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                    <div className="rounded-3 d-flex align-items-center justify-content-center me-3 flex-shrink-0" style={{ width: '42px', height: '42px', backgroundColor: `${color}15`, color: color }}>
                      <i className="bi bi-briefcase-fill" style={{ fontSize: '1.2rem' }}></i>
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-dark fw-bold" style={{ fontSize: '0.9rem', letterSpacing: '0.2px' }}>{status.name}</span>
                        <span className="text-dark fw-bolder" style={{ fontSize: '1rem' }}>{status.value}</span>
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <div className="progress flex-grow-1 rounded-pill" style={{ height: '6px', backgroundColor: '#e2e8f0' }}>
                          <div className="progress-bar rounded-pill" role="progressbar" style={{ width: `${percentage}%`, backgroundColor: color }}></div>
                        </div>
                        <span className="text-secondary fw-bold" style={{ fontSize: '0.75rem', width: '38px', textAlign: 'right' }}>{percentage}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {data.internshipStatus.length === 0 && (
                <div className="text-center text-muted small py-3">No data available</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Top 5 Companies & Internships by Category */}
      <div className="row g-4 mb-4">
        
        {/* Top 5 Companies */}
        <div className="col-12 col-lg-6">
          <div className="bg-white p-4 rounded-4 shadow-sm border h-100" style={{ borderColor: '#e2e8f0' }}>
            <h6 className="fw-bold text-dark mb-4" style={{ fontSize: '0.95rem' }}>Top 5 Companies by Applications</h6>
            <div className="table-responsive">
              <table className="table table-borderless align-middle mb-0 mt-3">
                <thead>
                  <tr>
                    <th className="text-secondary fw-medium pb-3" style={{ fontSize: '0.8rem', width: '40px' }}>#</th>
                    <th className="text-secondary fw-medium pb-3" style={{ fontSize: '0.8rem' }}>Company</th>
                    <th className="text-secondary fw-medium text-end pb-3" style={{ fontSize: '0.8rem' }}>Applications</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topCompanies.map((company, index) => (
                    <tr key={index} style={{ borderBottom: index < data.topCompanies.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                      <td className="text-secondary small py-3">{index + 1}</td>
                      <td className="py-3">
                        <div className="d-flex align-items-center gap-3">
                          <div className="bg-light rounded text-center d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                            <i className="bi bi-building text-secondary" style={{ fontSize: '0.9rem' }}></i>
                          </div>
                          <span className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>{company.name}</span>
                        </div>
                      </td>
                      <td className="text-end fw-bold text-primary py-3" style={{ fontSize: '0.9rem' }}>{company.applications}</td>
                    </tr>
                  ))}
                  {data.topCompanies.length === 0 && (
                    <tr><td colSpan="3" className="text-center text-muted small py-4">No data available</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Internships by Category */}
        <div className="col-12 col-lg-6">
          <div className="bg-white p-4 rounded-4 shadow-sm border h-100 d-flex flex-column" style={{ borderColor: '#e2e8f0' }}>
            <h6 className="fw-bold text-dark mb-4" style={{ fontSize: '0.95rem' }}>Internships by Category</h6>
            <div className="flex-grow-1" style={{ minHeight: '320px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.internshipsByCategory} layout="vertical" margin={{ top: 10, right: 30, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide={true} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} width={160} tickFormatter={(val) => val.length > 22 ? val.substring(0, 22) + '...' : val} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="value" name="Internships" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24}>
                    {data.internshipsByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    <LabelList dataKey="value" position="right" fill="#64748b" fontSize={11} fontWeight={600} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminAnalytics;
