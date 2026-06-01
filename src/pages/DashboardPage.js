import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { chatAPI, knowledgeAPI, pdfAPI } from '../services/api';

function StatCard({ label, value, icon, color, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`card p-6 cursor-pointer hover:border-${color}-500/40 transition-all duration-200 group`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm">{label}</p>
          <p className={`text-3xl font-bold text-white mt-1`}>{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-${color}-500/15 border border-${color}-500/30 flex items-center justify-center`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ knowledge: 0, pdfs: 0, chats: 0 });
  const [ollamaStatus, setOllamaStatus] = useState(null);
  const [recentChats, setRecentChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [knowledgeRes, pdfsRes, healthRes, chatsRes] = await Promise.allSettled([
          knowledgeAPI.getAll(),
          pdfAPI.getAll(),
          chatAPI.healthCheck(),
          chatAPI.getAllHistory(0, 5),
        ]);

        setStats({
          knowledge: knowledgeRes.status === 'fulfilled' ? knowledgeRes.value.data.length : 0,
          pdfs: pdfsRes.status === 'fulfilled' ? pdfsRes.value.data.length : 0,
          chats: chatsRes.status === 'fulfilled' ? chatsRes.value.data.length : 0,
        });

        if (healthRes.status === 'fulfilled') setOllamaStatus(healthRes.value.data);
        if (chatsRes.status === 'fulfilled') setRecentChats(chatsRes.value.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="h-full overflow-y-auto p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's what's happening in your knowledge base.</p>
      </div>

      {/* Ollama Status Banner */}
      {ollamaStatus && (
        <div className={`flex items-center gap-3 mb-8 p-4 rounded-2xl border ${
          ollamaStatus.status === 'UP'
            ? 'bg-green-500/8 border-green-500/25'
            : 'bg-yellow-500/8 border-yellow-500/25'
        }`}>
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
            ollamaStatus.status === 'UP' ? 'bg-green-400' : 'bg-yellow-400'
          } animate-pulse`} />
          <div>
            <p className={`text-sm font-medium ${ollamaStatus.status === 'UP' ? 'text-green-400' : 'text-yellow-400'}`}>
              {ollamaStatus.status === 'UP' ? 'AI Engine Online' : 'AI Engine Offline'}
            </p>
            <p className="text-gray-500 text-xs mt-0.5">
              {ollamaStatus.status === 'UP'
                ? `Model: ${ollamaStatus.model} — Ready to answer questions`
                : 'Run "ollama serve" to start the AI engine'}
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Knowledge Chunks"
          value={loading ? '—' : stats.knowledge}
          color="accent"
          onClick={() => navigate('/knowledge')}
          icon={
            <svg className="w-5 h-5 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253" />
            </svg>
          }
        />
        <StatCard
          label="PDF Documents"
          value={loading ? '—' : stats.pdfs}
          color="blue"
          onClick={() => navigate('/pdf')}
          icon={
            <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
        <StatCard
          label="Chat Messages"
          value={loading ? '—' : stats.chats}
          color="purple"
          onClick={() => navigate('/chat')}
          icon={
            <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          }
        />
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button onClick={() => navigate('/chat')}
            className="card p-4 hover:border-accent-500/40 transition-all flex items-center gap-4 text-left group">
            <div className="w-10 h-10 rounded-xl bg-accent-600/20 flex items-center justify-center text-accent-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-medium">Ask a Question</p>
              <p className="text-gray-500 text-sm">Chat with your knowledge base</p>
            </div>
          </button>
          <button onClick={() => navigate('/pdf')}
            className="card p-4 hover:border-blue-500/40 transition-all flex items-center gap-4 text-left group">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="text-white font-medium">Upload PDF</p>
              <p className="text-gray-500 text-sm">Extract & chat with documents</p>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Chats */}
      {recentChats.length > 0 && (
        <div>
          <h2 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Recent Conversations</h2>
          <div className="space-y-2">
            {recentChats.map(chat => (
              <div key={chat.id} className="card p-4 hover:border-dark-500 transition-all">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-accent-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-gray-200 text-sm truncate">{chat.question}</p>
                    {chat.answer && (
                      <p className="text-gray-500 text-xs mt-0.5 truncate">{chat.answer?.substring(0, 80)}...</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
