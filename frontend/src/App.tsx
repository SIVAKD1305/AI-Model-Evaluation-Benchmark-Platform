import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { Activity, Database, Cpu, LayoutDashboard, Settings, Plus, Play } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api';

// --- Leaderboard View ---
function LeaderboardView() {
  const [jobs, setJobs] = useState([]);
  
  useEffect(() => {
    fetchJobs();
    // Poll every 5 seconds to keep dashboard fresh
    const interval = setInterval(fetchJobs, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/evaluations/jobs`);
      setJobs(res.data);
    } catch (err) {
      console.error("Error fetching jobs", err);
    }
  };

  const radarData = jobs.filter((j: any) => j.status === 'completed').map((job: any) => ({
    name: job.model_name,
    Accuracy: (job.metrics?.exact_match || 0) * 100,
    F1: (job.metrics?.f1 || 0) * 100,
    ROUGE: (job.metrics?.rougeL || 0) * 100,
  }));

  const barData = jobs.filter((j: any) => j.status === 'completed').map((job: any) => ({
    name: job.model_name,
    Latency: job.metrics?.avg_latency || 0,
  }));

  return (
    <>
      <header className="mb-10">
        <h2 className="text-3xl font-light tracking-tight text-white mb-2">Model Leaderboard</h2>
        <p className="text-gray-400 text-sm">Compare and evaluate leading AI models across standard benchmarks.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="glass-panel p-6 h-96">
          <h3 className="text-lg font-semibold text-gray-200 mb-4">Performance Overview</h3>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#9CA3AF' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#4B5563' }} />
                {radarData.map((d: any, i: number) => (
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
                <td className="p-4 text-gray-300">{job.metrics?.exact_match ? `${(job.metrics.exact_match * 100).toFixed(1)}%` : '-'}</td>
                <td className="p-4 text-gray-300">{job.metrics?.f1 ? `${(job.metrics.f1 * 100).toFixed(1)}%` : '-'}</td>
                <td className="p-4 text-gray-300">{job.metrics?.rougeL ? `${(job.metrics.rougeL * 100).toFixed(1)}%` : '-'}</td>
                <td className="p-4 text-gray-300">{job.metrics?.avg_latency ? `${job.metrics.avg_latency.toFixed(2)}s` : '-'}</td>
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
    </>
  );
}

// --- Models View ---
function ModelsView({ onEvalStarted }: { onEvalStarted: () => void }) {
  const [models, setModels] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', provider: 'openai', api_key_env_var: '', description: '' });

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const res = await axios.get(`${API_BASE}/models/list`);
      setModels(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/models/`, formData);
      setShowForm(false);
      setFormData({ name: '', provider: 'openai', api_key_env_var: '', description: '' });
      fetchModels();
    } catch (err) {
      console.error("Error creating model", err);
    }
  };

  const runEvaluation = async (model: any) => {
    try {
      await axios.post(`${API_BASE}/evaluations/run`, {
        model_name: model.name,
        provider: model.provider,
        api_key_env_var: model.api_key_env_var,
        dataset_name: "Test QA",
        task_type: "question-answering",
        samples: [{
          "context": "The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris, France.",
          "question": "Where is the Eiffel Tower located?",
          "answer": "Paris, France"
        }]
      });
      alert(`Started evaluation for ${model.name}! Switch to the Leaderboard tab to view progress.`);
      onEvalStarted();
    } catch(err) {
      alert("Error starting evaluation: " + err);
    }
  };

  return (
    <>
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-light tracking-tight text-white mb-2">Models</h2>
          <p className="text-gray-400 text-sm">Manage and register AI models for evaluation.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg transition-colors cursor-pointer">
          <Plus size={18} />
          <span>Add Model</span>
        </button>
      </header>

      {showForm && (
        <div className="glass-panel p-6 mb-8 border border-emerald-500/30">
          <h3 className="text-lg font-semibold text-gray-200 mb-4">Register New Model</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Model Name (e.g. gpt-4)</label>
              <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Provider</label>
              <select value={formData.provider} onChange={e => setFormData({...formData, provider: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white">
                <option value="openai">OpenAI</option>
                <option value="gemini">Gemini</option>
                <option value="groq">Groq</option>
                <option value="huggingface">Hugging Face</option>
                <option value="anthropic">Anthropic</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">API Key OR Environment Variable</label>
              <input required value={formData.api_key_env_var} onChange={e => setFormData({...formData, api_key_env_var: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" placeholder="e.g. hf_... or HUGGINGFACE_API_KEY" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description (Optional)</label>
              <input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
            </div>
            <div className="md:col-span-2 flex justify-end space-x-3 mt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded text-gray-400 hover:bg-gray-800 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer">Save Model</button>
            </div>
          </form>
        </div>
      )}

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-800 bg-opacity-50 text-gray-400 text-sm">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Provider</th>
              <th className="p-4 font-medium">API Key Env Var</th>
              <th className="p-4 font-medium">Description</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {models.map((model: any) => (
              <tr key={model.id} className="hover:bg-gray-800 transition-colors">
                <td className="p-4 font-medium">{model.name}</td>
                <td className="p-4 text-gray-300 capitalize">{model.provider}</td>
                <td className="p-4 text-gray-400 text-sm"><code>{model.api_key_env_var}</code></td>
                <td className="p-4 text-gray-300">{model.description || '-'}</td>
                <td className="p-4 text-right">
                  <button onClick={() => runEvaluation(model)} className="inline-flex items-center space-x-1 text-sm bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded transition-colors cursor-pointer">
                    <Play size={14} />
                    <span>Run Eval</span>
                  </button>
                </td>
              </tr>
            ))}
            {models.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">No models registered yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

// --- Datasets View ---
function DatasetsView() {
  const [datasets, setDatasets] = useState([]);

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await axios.get(`${API_BASE}/models/datasets`);
      setDatasets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <header className="mb-10">
        <h2 className="text-3xl font-light tracking-tight text-white mb-2">Datasets</h2>
        <p className="text-gray-400 text-sm">Available benchmark datasets for evaluation.</p>
      </header>
      
      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-800 bg-opacity-50 text-gray-400 text-sm">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Task Type</th>
              <th className="p-4 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {datasets.map((ds: any) => (
              <tr key={ds.id} className="hover:bg-gray-800 transition-colors">
                <td className="p-4 font-medium">{ds.name}</td>
                <td className="p-4 text-gray-300 capitalize">{ds.task_type.replace('-', ' ')}</td>
                <td className="p-4 text-gray-300">{ds.description || '-'}</td>
              </tr>
            ))}
            {datasets.length === 0 && (
              <tr>
                <td colSpan={3} className="p-8 text-center text-gray-500">No datasets available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

// --- Main App ---
export default function App() {
  const [activeTab, setActiveTab] = useState('leaderboard');

  return (
    <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-800 bg-gray-900 flex flex-col p-4">
        <div className="flex items-center space-x-3 mb-10 mt-2 px-2">
          <Activity className="text-emerald-400 w-8 h-8" />
          <h1 className="text-xl font-bold tracking-wider">AIBench</h1>
        </div>
        
        <nav className="flex-1 space-y-2">
          <button onClick={() => setActiveTab('leaderboard')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${activeTab === 'leaderboard' ? 'bg-emerald-500 bg-opacity-20 text-emerald-400' : 'text-gray-400 hover:bg-gray-800'}`}>
            <LayoutDashboard size={20} />
            <span>Leaderboard</span>
          </button>
          <button onClick={() => setActiveTab('models')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${activeTab === 'models' ? 'bg-emerald-500 bg-opacity-20 text-emerald-400' : 'text-gray-400 hover:bg-gray-800'}`}>
            <Cpu size={20} />
            <span>Models</span>
          </button>
          <button onClick={() => setActiveTab('datasets')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${activeTab === 'datasets' ? 'bg-emerald-500 bg-opacity-20 text-emerald-400' : 'text-gray-400 hover:bg-gray-800'}`}>
            <Database size={20} />
            <span>Datasets</span>
          </button>
        </nav>
        
        <button className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-800 mt-auto cursor-pointer">
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8 relative">
        <div className="absolute top-[-100px] right-[-100px] w-96 h-96 bg-emerald-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 pointer-events-none"></div>
        <div className="absolute bottom-[-100px] left-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 pointer-events-none"></div>

        {activeTab === 'leaderboard' && <LeaderboardView />}
        {activeTab === 'models' && <ModelsView onEvalStarted={() => setActiveTab('leaderboard')} />}
        {activeTab === 'datasets' && <DatasetsView />}
      </div>
    </div>
  );
}
