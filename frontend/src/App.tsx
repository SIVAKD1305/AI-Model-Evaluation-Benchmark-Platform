import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { Activity, Database, Cpu, LayoutDashboard, Settings } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api';

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [activeTab, setActiveTab] = useState('leaderboard');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/evaluations/jobs`);
      setJobs(res.data);
    } catch (err) {
      console.error("Error fetching jobs", err);
    }
  };

  // Process data for charts
  const radarData = jobs.filter(j => j.status === 'completed').map(job => ({
    name: job.model_name,
    Accuracy: (job.metrics?.exact_match || 0) * 100,
    F1: (job.metrics?.f1 || 0) * 100,
    ROUGE: (job.metrics?.rougeL || 0) * 100,
  }));

  const barData = jobs.filter(j => j.status === 'completed').map(job => ({
    name: job.model_name,
    Latency: job.metrics?.avg_latency || 0,
  }));

  return (
    <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-800 bg-gray-900 flex flex-col p-4">
        <div className="flex items-center space-x-3 mb-10 mt-2 px-2">
          <Activity className="text-emerald-400 w-8 h-8" />
          <h1 className="text-xl font-bold tracking-wider">AIBench</h1>
        </div>
        
        <nav className="flex-1 space-y-2">
          <button onClick={() => setActiveTab('leaderboard')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'leaderboard' ? 'bg-emerald-500 bg-opacity-20 text-emerald-400' : 'text-gray-400 hover:bg-gray-800'}`}>
            <LayoutDashboard size={20} />
            <span>Leaderboard</span>
          </button>
          <button onClick={() => setActiveTab('models')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'models' ? 'bg-emerald-500 bg-opacity-20 text-emerald-400' : 'text-gray-400 hover:bg-gray-800'}`}>
            <Cpu size={20} />
            <span>Models</span>
          </button>
          <button onClick={() => setActiveTab('datasets')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'datasets' ? 'bg-emerald-500 bg-opacity-20 text-emerald-400' : 'text-gray-400 hover:bg-gray-800'}`}>
            <Database size={20} />
            <span>Datasets</span>
          </button>
        </nav>
        
        <button className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-800 mt-auto">
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8 relative">
        {/* Background blobs for premium feel */}
        <div className="absolute top-[-100px] right-[-100px] w-96 h-96 bg-emerald-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 pointer-events-none"></div>
        <div className="absolute bottom-[-100px] left-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 pointer-events-none"></div>

        <header className="mb-10">
          <h2 className="text-3xl font-light tracking-tight text-white mb-2">Model Leaderboard</h2>
          <p className="text-gray-400 text-sm">Compare and evaluate leading AI models across standard benchmarks.</p>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* Radar Chart Panel */}
          <div className="glass-panel p-6 h-96">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Performance Overview</h3>
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="name" tick={{ fill: '#9CA3AF' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#4B5563' }} />
                  {radarData.map((d, i) => (
                    <Radar key={i} name={d.name} dataKey="Accuracy" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
                  ))}
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">No data available</div>
            )}
          </div>

          {/* Bar Chart Panel */}
          <div className="glass-panel p-6 h-96">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Avg Latency (Seconds)</h3>
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip cursor={{ fill: '#374151' }} contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }} />
                  <Bar dataKey="Latency" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">No data available</div>
            )}
          </div>

        </div>

        {/* Detailed Leaderboard Table */}
        <div className="glass-panel overflow-hidden">
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-gray-200">Evaluation Runs</h3>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-800 bg-opacity-50 text-gray-400 text-sm">
                <th className="p-4 font-medium">Model</th>
                <th className="p-4 font-medium">Dataset</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Accuracy</th>
                <th className="p-4 font-medium">F1 Score</th>
                <th className="p-4 font-medium">ROUGE-L</th>
                <th className="p-4 font-medium">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {jobs.map((job: any) => (
                <tr key={job.id} className="hover:bg-gray-800 transition-colors">
                  <td className="p-4 font-medium">{job.model_name}</td>
                  <td className="p-4 text-gray-300">{job.dataset_name}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      job.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                      job.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="p-4 text-gray-300">
                    {job.metrics?.exact_match ? `${(job.metrics.exact_match * 100).toFixed(1)}%` : '-'}
                  </td>
                  <td className="p-4 text-gray-300">
                    {job.metrics?.f1 ? `${(job.metrics.f1 * 100).toFixed(1)}%` : '-'}
                  </td>
                  <td className="p-4 text-gray-300">
                    {job.metrics?.rougeL ? `${(job.metrics.rougeL * 100).toFixed(1)}%` : '-'}
                  </td>
                  <td className="p-4 text-gray-300">
                    {job.metrics?.avg_latency ? `${job.metrics.avg_latency.toFixed(2)}s` : '-'}
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">No evaluations found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
