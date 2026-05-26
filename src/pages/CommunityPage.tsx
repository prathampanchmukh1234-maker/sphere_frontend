import { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { Ghost, Flame, Clock, Plus, Settings } from 'lucide-react';
import PostCard from '../components/posts/PostCard';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { cn } from '../lib/utils';
import { apiFetch } from '../lib/api';

export default function CommunityPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [community, setCommunity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const { getToken, isSignedIn, isLoaded } = useAuth();

  useEffect(() => {
    if (!isLoaded) return;
    setLoading(true);
    const loadCommunity = async () => {
      try {
        const token = isSignedIn ? await getToken() : null;
        const res = await apiFetch(`/api/communities/${slug}`, {}, token);
        const data = await res.json();
        if (data && !data.error) {
          setCommunity(data);
        } else {
          setCommunity(null);
        }
        setLoading(false);
      } catch (err) {
        console.error(err);
        setCommunity(null);
        setLoading(false);
      }
    };

    loadCommunity();
  }, [slug, isLoaded, isSignedIn, getToken]);

  const sortedPosts = useMemo(() => {
    if (!community?.posts) return [];
    return [...community.posts].sort((a, b) => {
      if (sort === 'popular') return (b.voteCount || 0) - (a.voteCount || 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [community, sort]);

  if (loading) return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-4">
      <div className="h-40 bg-[#1a1a1b] rounded-md animate-pulse" />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );

  if (!community) return <div className="p-20 text-center text-[#818384]">Sector data lost: Community unknown.</div>;

  return (
    <div className="flex flex-col gap-4">
      <div className="h-56 sm:h-48 -mx-3 sm:-mx-4 -mt-3 sm:-mt-4 bg-[#272729] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute bottom-16 left-0 right-0 flex items-end gap-3 px-4 sm:bottom-4 sm:left-4 sm:right-auto sm:gap-4 lg:px-8">
           <div className="w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full border-4 border-[#0f0f10] shadow-2xl shrink-0 bg-orange-600 flex items-center justify-center font-bold text-2xl sm:text-3xl">r/</div>
           <div className="mb-1 sm:mb-2 min-w-0">
             <h1 className="truncate text-2xl lg:text-3xl font-bold text-white">r/{community.name}</h1>
             <p className="text-xs text-[#818384] font-medium tracking-wide uppercase">Sphere Sector {community.id.slice(0, 8)}</p>
           </div>
        </div>
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-end gap-2 sm:left-auto lg:px-8">
           <button 
             onClick={() => navigate(`/r/${slug}/submit`)}
             className="bg-white text-black font-bold py-1.5 px-5 sm:px-6 rounded-full text-sm hover:bg-[#d7dadc] transition-all flex items-center gap-2"
           >
             <Plus size={16} /> Post
           </button>
           <button className="p-2 bg-black/50 rounded-full border border-white/20 hover:bg-black transition-colors">
             <Settings size={18} />
           </button>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto w-full py-3 sm:py-4 px-0 lg:px-0 flex flex-col gap-4">
        <div className="bg-[#1a1a1b] border border-[#343536] rounded p-4 text-sm">
          <p className="text-[#d7dadc]">{community.description || 'Welcome to the planetary discourse hub of this sector.'}</p>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 py-1 mb-2 overflow-x-auto no-scrollbar border-b border-[#343536] pb-2">
          <span className="text-[10px] font-bold text-[#818384] uppercase tracking-tighter whitespace-nowrap">SECTOR FILTER:</span>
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

        {sortedPosts.length > 0 ? (
          sortedPosts.map((p: any) => <PostCard key={p.id} post={p} />)
        ) : (
          <div className="py-20 text-center flex flex-col items-center gap-4 text-[#818384]">
            <Ghost size={64} className="opacity-20" />
            <p>No transmissions in this sector. Be the first to broadcast.</p>
            <Link to={`/r/${slug}/submit`} className="text-orange-600 hover:underline font-bold text-sm">Initiate Broadcast</Link>
          </div>
        )}
      </div>
    </div>
  );
}
