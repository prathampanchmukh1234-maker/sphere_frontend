import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { AlertTriangle, Flame, Clock, Ghost } from 'lucide-react';
import PostCard from '../components/posts/PostCard';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { apiFetch } from '../lib/api';

export default function HomePage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const navigate = useNavigate();
  const { getToken, isSignedIn, isLoaded } = useAuth();

  useEffect(() => {
    if (!isLoaded) return;
    setLoading(true);
    setError('');
    const loadPosts = async () => {
      try {
        const token = isSignedIn ? await getToken() : null;
        const res = await apiFetch(`/api/posts${sort === 'popular' ? '?sort=popular' : ''}`, {}, token);
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error || `Backend returned ${res.status}.`);
          setPosts([]);
          return;
        }

        if (Array.isArray(data)) {
          setPosts(data);
        } else {
          setError('Backend returned an unexpected posts response.');
          setPosts([]);
        }
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'Backend is not reachable.');
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, [sort, isLoaded, isSignedIn, getToken]);

  return (
    <div className="flex flex-col gap-3 py-3 sm:py-4 max-w-4xl mx-auto w-full">
      <div className="bg-[#1a1a1b] border border-[#343536] rounded p-2 flex gap-2 items-center mb-2 shadow-sm">
        <div className="w-8 h-8 rounded-full bg-[#272729] shrink-0 border border-[#343536]" />
        <input 
          onFocus={() => navigate('/communities')}
          placeholder="Create Post" 
          className="flex-1 bg-[#272729] border border-[#343536] rounded px-4 py-1.5 text-sm focus:outline-none hover:border-orange-600 transition-colors"
        />
      </div>

      <div className="flex items-center gap-3 sm:gap-4 py-1 mb-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-bold text-[#818384] uppercase tracking-tighter whitespace-nowrap">SORT BY:</span>
        <div className="flex gap-2">
          <button 
            onClick={() => setSort('popular')}
            className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-bold transition-colors whitespace-nowrap ${sort === 'popular' ? 'bg-[#272729] border-orange-600 text-[#d7dadc]' : 'bg-[#1a1a1b] border-[#343536] text-[#818384] hover:bg-[#272729]'}`}
          >
            <Flame size={14} className={sort === 'popular' ? 'text-orange-500' : ''} /> Popular
          </button>
          <button 
            onClick={() => setSort('latest')}
            className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-bold transition-colors whitespace-nowrap ${sort === 'latest' ? 'bg-[#272729] border-orange-600 text-[#d7dadc]' : 'bg-[#1a1a1b] border-[#343536] text-[#818384] hover:bg-[#272729]'}`}
          >
            <Clock size={14} className={sort === 'latest' ? 'text-orange-500' : ''} /> New
          </button>
        </div>
      </div>

      {loading ? (
        Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
      ) : error ? (
        <div className="py-20 text-center flex flex-col items-center gap-4 text-[#818384]">
          <AlertTriangle size={64} className="text-orange-500 opacity-70" />
          <p className="max-w-xl text-[#d7dadc]">{error}</p>
          <p className="max-w-xl text-sm">Check the deployed backend URL, CORS frontend origin, and database health.</p>
        </div>
      ) : posts.length > 0 ? (
        posts.map((p) => <PostCard key={p.id} post={p} />)
      ) : (
        <div className="py-20 text-center flex flex-col items-center gap-4 text-[#818384]">
          <Ghost size={64} className="opacity-20" />
          <p>No transmissions found in this sector.</p>
        </div>
      )}
    </div>
  );
}
