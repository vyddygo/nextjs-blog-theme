import { useState } from 'react';
import { useRouter } from 'next/router';
import SEO from '../components/SEO';

export default function Splash() {
  const [url, setUrl] = useState('');
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url.trim()) {
      localStorage.setItem('brandUrl', url);
      router.push('/character-select');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <SEO title="Welcome - AI Chat Interface" description="Social chat interface powered by xAI Grok" />
      
      <div className="text-center space-y-8 p-8 max-w-2xl">
        <div className="space-y-4">
          <div className="text-8xl mb-8 animate-pulse">💬</div>
          <h1 className="text-6xl font-bold text-white mb-4 tracking-tight">
            AI Character Chat
          </h1>
          <p className="text-xl text-blue-200 mb-8">
            Powered by xAI Grok - Engage with AI characters
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="backdrop-blur-lg bg-white/10 p-8 rounded-2xl border border-white/20 shadow-2xl">
            <label htmlFor="brandUrl" className="block text-lg text-white mb-3 font-medium">
              Enter Brand URL (Optional)
            </label>
            <input
              id="brandUrl"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-brand.com"
              className="w-full px-6 py-4 text-lg rounded-xl bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-4 focus:ring-blue-400/50 focus:border-white/50 transition"
            />
          </div>
          
          <button
            type="submit"
            className="px-12 py-4 text-xl font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-purple-400/50"
          >
            Enter Character Select
          </button>
          
          <button
            type="button"
            onClick={() => router.push('/character-select')}
            className="block w-full px-8 py-3 text-sm text-blue-200 hover:text-white transition underline"
          >
            Skip and continue
          </button>
        </form>

        <div className="text-sm text-blue-300/70 mt-8">
          Experience next-generation AI conversations
        </div>
      </div>
    </div>
  );
}
