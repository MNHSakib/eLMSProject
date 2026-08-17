import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Reports = () => {
  const [reportType, setReportType] = useState('user'); // 'user', 'course', 'enrollment'
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/reports?type=${reportType}`);
      setData(res.data.data || []);
    } catch (err) {
      console.error('Error fetching report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [reportType]);

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">System Reports</h1>
          <p className="text-sm text-surface-200/50">Generate system audit reports and analytics summaries</p>
        </div>
        
        <div>
          <label className="form-label text-xs">Report Type</label>
          <select
            className="form-select text-sm w-48"
            value={reportType}
            onChange={e => setReportType(e.target.value)}
          >
            <option value="user">User Registrations</option>
            <option value="course">Course Structure Metrics</option>
            <option value="enrollment">Enrollment & Progress</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          
          {/* User Registration Report */}
          {reportType === 'user' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/5 text-[11px] font-bold text-surface-200/50 uppercase">
                  <th className="p-4">User Role</th>
                  <th className="p-4">Total Accounts</th>
                  <th className="p-4">Active Accounts</th>
                  <th className="p-4">Inactive Accounts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition">
                    <td className="p-4 font-bold text-white capitalize">{item.role}</td>
                    <td className="p-4 font-mono font-semibold">{item.count}</td>
                    <td className="p-4 text-success-400 font-mono font-semibold">{item.active_count}</td>
                    <td className="p-4 text-danger-400 font-mono font-semibold">{item.inactive_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Course Structure Metric Report */}
          {reportType === 'course' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/5 text-[11px] font-bold text-surface-200/50 uppercase">
                  <th className="p-4">Course</th>
                  <th className="p-4">Instructor</th>
                  <th className="p-4">Lessons</th>
                  <th className="p-4">Assignments</th>
                  <th className="p-4">Quizzes</th>
                  <th className="p-4">Enrollments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-white/2 transition">
                    <td className="p-4 font-semibold text-white">{item.title}</td>
                    <td className="p-4 text-surface-200/70">{item.teacher_name}</td>
                    <td className="p-4 font-mono">{item.lessons}</td>
                    <td className="p-4 font-mono">{item.assignments}</td>
                    <td className="p-4 font-mono">{item.quizzes}</td>
                    <td className="p-4 font-mono text-primary-400 font-bold">{item.enrollments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Enrollment and Progress Report */}
          {reportType === 'enrollment' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/5 text-[11px] font-bold text-surface-200/50 uppercase">
                  <th className="p-4">Course</th>
                  <th className="p-4">Instructor</th>
                  <th className="p-4">Total Enrollments</th>
                  <th className="p-4">Average Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition">
                    <td className="p-4 font-semibold text-white">{item.course_title}</td>
                    <td className="p-4 text-surface-200/70">{item.teacher_name}</td>
                    <td className="p-4 font-mono font-bold text-primary-400">{item.total_enrollments}</td>
                    <td className="p-4 font-mono">
                      <span className="badge badge-success">
                        {Number(item.avg_progress || 0).toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>
      )}
    </div>
  );
};

export default Reports;
