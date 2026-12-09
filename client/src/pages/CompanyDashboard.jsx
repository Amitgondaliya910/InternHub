import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Footer from '../components/Footer';

const CompanyDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState({ name: "Company", logo: null, completionPercentage: 0 });
  const [statsData, setStatsData] = useState({
    activeInternships: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    totalApplicants: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    profileViews: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    hiredCandidates: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' }
  });
  const [performanceData, setPerformanceData] = useState([]);
  const [activeInternships, setActiveInternships] = useState([]);
  const [recentApplicants, setRecentApplicants] = useState([]);
  const [chartDays, setChartDays] = useState(7);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`http://localhost:5001/api/company/dashboard?days=${chartDays}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        
        if (data.success) {
          setCompany(data.data.company);
          setStatsData(data.data.stats);
          
          const formattedPerformanceData = data.data.performanceData.map(item => ({
            ...item,
            applicants: item.applicants || 0,
            views: item.views || 0
          }));
          setPerformanceData(formattedPerformanceData);
          
          setActiveInternships(data.data.activeInternships);
          setRecentApplicants(data.data.recentApplicants);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [chartDays]);

  const handleExportApplicants = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/company/export-applicants`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to export");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'applicants-report.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export error:", error);
      alert("Failed to export applicants report.");
    }
  };

  const rawStats = statsData || {
    activeInternships: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    totalApplicants: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    profileViews: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    hiredCandidates: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' }
  };

  const stats = [
    { id: 1, title: "Active Internships", value: rawStats.activeInternships.count, icon: "bi-briefcase", colorClass: "icon-blue", trend: `${rawStats.activeInternships.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.activeInternships.trend}`, trendText: rawStats.activeInternships.trendText, trendColor: rawStats.activeInternships.trendDirection === 'up' ? "text-success" : "text-danger" },
    { id: 2, title: "Total Applicants", value: rawStats.totalApplicants.count, icon: "bi-people", colorClass: "icon-purple", trend: `${rawStats.totalApplicants.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.totalApplicants.trend}`, trendText: rawStats.totalApplicants.trendText, trendColor: rawStats.totalApplicants.trendDirection === 'up' ? "text-success" : "text-danger" },
    { id: 3, title: "Profile Views", value: rawStats.profileViews.count, icon: "bi-eye", colorClass: "icon-yellow", trend: `${rawStats.profileViews.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.profileViews.trend}`, trendText: rawStats.profileViews.trendText, trendColor: rawStats.profileViews.trendDirection === 'up' ? "text-success" : "text-danger" },
    { id: 4, title: "Hired Candidates", value: rawStats.hiredCandidates.count, icon: "bi-check-circle", colorClass: "icon-green", trend: `${rawStats.hiredCandidates.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.hiredCandidates.trend}`, trendText: rawStats.hiredCandidates.trendText, trendColor: rawStats.hiredCandidates.trendDirection === 'up' ? "text-success" : "text-danger" }
  ];

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="company-dashboard-container pb-5">
        <div className="container pt-4">
          <div className="page-header d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-4 mb-4">
            <div>
              <h1 className="page-title fw-bold text-dark company-page-title" style={{ fontSize: '2.6rem' }}>Welcome back, {company.name}</h1>
              <p className="page-subtitle text-muted mb-0" style={{ fontSize: '1.05rem' }}>Here's an overview of your hiring pipeline and internship stats.</p>
            </div>
            <div className="header-actions d-flex gap-5 mt-3 mt-lg-0">
              <Link to="/company/post-internship" className="btn btn-saas-primary rounded-pill d-flex align-items-center gap-2 px-4 " style={{ padding: '10px 24px', fontSize: '1rem' }}>
                <i className="bi bi-plus-lg fs-5"></i> Post New Internship
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="row g-4 mb-4">
            {stats.map(stat => (
              <div key={stat.id} className="col-12 col-sm-6 col-xl-3">
                <div className="saas-card stat-widget h-100 p-3 d-flex flex-column justify-content-center">
                  <div className="d-flex align-items-center gap-3">
                    <div className={`stat-icon ${stat.colorClass}`}>
                      <i className={`bi ${stat.icon}`}></i>
                    </div>
                    <div className="d-flex flex-column">
                      <div className="d-flex align-items-center gap-2">
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label mb-0">{stat.title}</div>
                      </div>
                      <div className="company-trend-text">
                        <span className={`fw-bold ${stat.trendColor} me-1`}>{stat.trend}</span>
                        <span className="text-muted">{stat.trendText}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4">
            {/* Main Content (Left Column) */}
            <div className="col-lg-8 d-flex flex-column gap-4">

              {/* Performance Chart */}
              <div className="saas-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="saas-card-title mb-0">Hiring Performance</h4>
                  <div className="d-flex flex-wrap align-items-center gap-3">
                    <div className="d-flex gap-3 align-items-center text-muted fw-medium" style={{ fontSize: '13px' }}>
                      <div className="d-flex align-items-center gap-2">
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb' }}></span>
                        Applicants
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></span>
                        Profile Views
                      </div>
                    </div>
                    <select 
                      className="form-select form-select-sm shadow-none cursor-pointer" 
                      style={{ width: '145px' }}
                      value={chartDays}
                      onChange={(e) => setChartDays(Number(e.target.value))}
                    >
                      <option value="7">Last 7 days</option>
                      <option value="30">Last 30 days</option>
                      <option value="90">Last 3 Months</option>
                    </select>
                  </div>
                </div>
                <div className="company-chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={16}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} minTickGap={20} />
                      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                        itemStyle={{ fontWeight: 600 }}
                        labelStyle={{ color: '#6b7280', fontSize: '0.85rem' }}
                        cursor={{ fill: '#f3f4f6' }}
                      />
                      <Bar dataKey="applicants" name="Applicants" fill="#2563eb" radius={[4, 4, 0, 0]} minPointSize={2} />
                      <Bar dataKey="views" name="Profile Views" fill="#10b981" radius={[4, 4, 0, 0]} minPointSize={2} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Active Internships List */}
              <div className="saas-card">
                <div className="saas-card-header d-flex justify-content-between align-items-center">
                  <h4 className="saas-card-title mb-0">Active Internships</h4>
                  <Link to="/company/my-internships" className="btn btn-sm btn-outline-primary rounded-pill d-flex align-items-center gap-1 transition-all" style={{ fontSize: '0.75rem', fontWeight: '600' }}>View All Internships <i className="bi bi-chevron-right"></i></Link>
                </div>
                <div className="list-group list-group-flush rounded-bottom">
                  {activeInternships.length === 0 ? (
                    <div className="text-center p-5 text-muted bg-white hover-bg-light transition-all rounded-bottom">
                      <div className="mb-3">
                        <i className="bi bi-folder2-open" style={{ fontSize: '3rem', color: '#cbd5e1' }}></i>
                      </div>
                      <h6 className="fw-bold mb-1" style={{ color: '#64748b' }}>No active internships</h6>
                      <p className="mb-0" style={{ fontSize: '0.9rem' }}>Post your first internship to start receiving applicants.</p>
                    </div>
                  ) : activeInternships.map(job => (
                    <div key={job.id} className="list-group-item list-group-item-action p-4 border-bottom transition-all bg-white hover-bg-light">
                      <div className="d-flex justify-content-between align-items-center flex-column flex-lg-row gap-3">
                        <div className="flex-grow-1">
                          <h6 className="fw-bold mb-1" style={{ color: '#0f172a', fontSize: '1.1rem' }}>{job.role}</h6>
                          <div className="text-muted mb-1 text-capitalize" style={{ fontSize: '0.9rem' }}>
                            {job.type} &bull; {job.stipend}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.9rem' }}>
                            Posted {String(new Date(job.posted).getDate()).padStart(2, '0')}/{String(new Date(job.posted).getMonth() + 1).padStart(2, '0')}/{new Date(job.posted).getFullYear()}
                          </div>
                        </div>
                        
                        <div className="d-flex align-items-center gap-3 gap-lg-4 flex-wrap flex-lg-nowrap justify-content-start justify-content-lg-end flex-lg-shrink-0">
                          <div className="d-flex align-items-center gap-1 text-muted" style={{ fontSize: '0.95rem' }}>
                            <i className="bi bi-eye fs-5"></i>
                            <span className="fw-bold text-dark ms-1">{job.views}</span> Views
                          </div>
                          
                          <div className="d-flex align-items-center gap-1 text-muted" style={{ fontSize: '0.95rem' }}>
                            <i className="bi bi-people text-primary fs-5"></i>
                            <span className="fw-bold text-primary ms-1">{job.applicants}</span> Applicants
                          </div>
                          
                          <div className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-medium d-flex align-items-center gap-2 border border-success border-opacity-10">
                            <span className="bg-success rounded-circle" style={{ width: '6px', height: '6px' }}></span>
                            Active
                          </div>
                          
                          <Link to={`/company/applicants/${job.id}`} className="btn btn-outline-primary rounded-pill px-4 py-2 fw-medium d-flex align-items-center gap-1 transition-all text-nowrap flex-shrink-0 ms-lg-2" style={{ fontSize: '0.9rem', borderColor: '#a5b4fc' }}>
                            View Applicants <i className="bi bi-chevron-right" style={{ fontSize: '0.8rem' }}></i>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Sidebar (Right Column) */}
            <div className="col-lg-4 d-flex flex-column gap-4">

              {/* Profile Completion Widget */}
              <div className="saas-card border border-primary border-opacity-25 bg-primary bg-opacity-10 shadow-none">
                <div className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center company-avatar-lg">
                      <i className="bi bi-building fs-4"></i>
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">{company.name} Profile</h6>
                      <span className="text-muted" style={{ fontSize: '0.85rem' }}>{company.completionPercentage}% Completed</span>
                    </div>
                  </div>
                  <div className="progress mt-3 mb-4" style={{ height: '8px', borderRadius: '10px', backgroundColor: '#e2e8f0' }}>
                    <div className="progress-bar bg-primary" role="progressbar" style={{ width: `${company.completionPercentage}%`, borderRadius: '10px' }} aria-valuenow={company.completionPercentage} aria-valuemin="0" aria-valuemax="100"></div>
                  </div>
                  <p className="text-dark mb-4 company-profile-text">
                    {company.completionPercentage === 100 
                      ? "Your company profile is fully completed! Keep it up to date to attract top-tier students." 
                      : "Add your company website and social links to attract 2x more top-tier students."}
                  </p>
                  <Link to="/company/profile" className="btn btn-saas-primary w-100 rounded-pill fw-medium company-btn-text text-decoration-none text-center d-inline-block">
                    {company.completionPercentage === 100 ? "Update Profile" : "Complete Profile"}
                  </Link>
                </div>
              </div>

              {/* Recent Applicants */}
              <div className="saas-card">
                <div className="saas-card-header d-flex justify-content-between align-items-center">
                  <h4 className="saas-card-title mb-0">Recent Applicants</h4>
                  <Link to="/company/applicants" className="text-primary text-decoration-none fw-semibold d-flex align-items-center gap-1 hover-text-dark transition-all" style={{ fontSize: '0.85rem' }}>View all <i className="bi bi-arrow-right"></i></Link>
                </div>
                <div className="list-group list-group-flush rounded-bottom">
                  {recentApplicants.length === 0 ? (
                    <div className="text-center p-5 text-muted bg-white hover-bg-light transition-all rounded-bottom border-bottom">
                      <div className="mb-3">
                        <i className="bi bi-people" style={{ fontSize: '2.5rem', color: '#cbd5e1' }}></i>
                      </div>
                      <h6 className="fw-bold mb-1" style={{ color: '#64748b' }}>No recent applicants</h6>
                      <p className="mb-0" style={{ fontSize: '0.9rem' }}>When students apply, they will appear here.</p>
                    </div>
                  ) : recentApplicants.map(applicant => (
                    <div key={applicant.id} className="list-group-item list-group-item-action d-flex align-items-center justify-content-between p-3 border-bottom transition-all cursor-pointer">
                      <div className="d-flex align-items-center gap-3 overflow-hidden">
                        <div className={`rounded-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold ${applicant.colorClass} company-avatar-md`} style={applicant.profilePhoto ? { padding: 0, overflow: 'hidden', border: '1px solid #e2e8f0' } : {}}>
                          {applicant.profilePhoto ? (
                            <img src={applicant.profilePhoto} alt={applicant.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            applicant.initials
                          )}
                        </div>
                        <div>
                          <h6 className="mb-0 fw-bold text-dark">{applicant.name}</h6>
                          <div className="text-muted text-truncate" style={{ fontSize: '0.8rem', maxWidth: '180px' }}>{applicant.role} &bull; {applicant.university}</div>
                        </div>
                      </div>
                      <div className="d-flex flex-column align-items-end justify-content-between h-100">
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {String(new Date(applicant.appliedOn).getDate()).padStart(2, '0')}/{String(new Date(applicant.appliedOn).getMonth() + 1).padStart(2, '0')}/{new Date(applicant.appliedOn).getFullYear()}
                        </span>
                        <Link to={`/company/student-profile/${applicant.userId}`} state={{ backText: 'Back to Dashboard' }} className="btn btn-sm rounded-pill px-3 py-1 fw-semibold bg-primary bg-opacity-10 text-primary border-0 hover-bg-primary-solid transition-all" style={{ fontSize: '0.75rem' }}>View Profile</Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="saas-card">
                <div className="saas-card-header">
                  <h4 className="saas-card-title">Quick Actions</h4>
                </div>
                <div className="list-group list-group-flush rounded-bottom p-2">
                  <Link to="/company/applicants" className="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3 border-0 rounded-3 mb-1 hover-bg-light text-decoration-none" aria-label="Search Students">
                    <div className="activity-marker flex-shrink-0 bg-purple bg-opacity-10" style={{ color: '#6f42c1' }}>
                      <i className="bi bi-search"></i>
                    </div>
                    <div className="text-start text-dark">
                      <h6 className="text-h6 mb-0" style={{ fontSize: '0.875rem' }}>Search Candidates</h6>
                      <p className="text-sm-muted mt-1 mb-0" style={{ fontSize: '0.75rem' }}>Browse student profiles</p>
                    </div>
                  </Link>
                  <button onClick={handleExportApplicants} className="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3 border-0 rounded-3 mb-1 hover-bg-light" aria-label="Download Applicant Report">
                    <div className="activity-marker flex-shrink-0 bg-success bg-opacity-10 text-success">
                      <i className="bi bi-file-earmark-spreadsheet"></i>
                    </div>
                    <div className="text-start">
                      <h6 className="text-h6 mb-0" style={{ fontSize: '0.875rem' }}>Applicant Report</h6>
                      <p className="text-sm-muted mt-1 mb-0" style={{ fontSize: '0.75rem' }}>Download CSV of all applicants</p>
                    </div>
                  </button>
                  <Link to="/company/contact" className="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3 border-0 rounded-3 hover-bg-light text-decoration-none" aria-label="Help & Support">
                    <div className="activity-marker flex-shrink-0 bg-info bg-opacity-10 text-info">
                      <i className="bi bi-headset"></i>
                    </div>
                    <div className="text-start text-dark">
                      <h6 className="text-h6 mb-0" style={{ fontSize: '0.875rem' }}>Help & Support</h6>
                      <p className="text-sm-muted mt-1 mb-0" style={{ fontSize: '0.75rem' }}>Get assistance from InternHub</p>
                    </div>
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>  
      <style dangerouslySetInnerHTML={{__html: `
        .hover-bg-primary-solid:hover {
          background-color: #0d6efd !important;
          color: white !important;
        }
      `}} />
      <Footer />
    </>
  );
};

export default CompanyDashboard;
