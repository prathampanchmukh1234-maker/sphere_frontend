import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, Plus, Users } from 'lucide-react';
import { API_BASE } from '../lib/api';

export default function CommunitiesListPage() {
  const [communities, setCommunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/api/communities`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setCommunities(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-5xl mx-auto py-5 sm:py-8 px-0 sm:px-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
        <div className="flex items-center gap-3">
          <LayoutGrid className="text-orange-500" size={24} />
          <h1 className="text-2xl font-bold uppercase tracking-tight">Sectors</h1>
        </div>
        <button 
          onClick={() => navigate('/create-community')}
          className="w-full justify-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-full text-sm transition-all shadow-[0_0_15px_rgba(234,88,12,0.3)] flex items-center gap-2 sm:w-auto"
        >
          <Plus size={18} /> Found Community
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-[#1a1a1b] border border-[#343536] p-6 rounded-md animate-pulse h-40" />
          ))
        ) : (
          communities.map(c => (
            <Link 
              key={c.id} 
              to={`/r/${c.slug}`}
              className="bg-[#1a1a1b] border border-[#343536] p-4 sm:p-6 rounded-md hover:border-orange-600/50 transition-all group"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-orange-600 flex items-center justify-center font-bold text-xl">r/</div>
                <div className="min-w-0">
                   <h3 className="truncate font-bold group-hover:text-orange-500 transition-colors">r/{c.name}</h3>
                   <div className="text-xs text-[#818384] flex items-center gap-1">
                     <Users size={12} /> {c._count?.posts || 0} posts
                   </div>
                </div>
              </div>
              <p className="text-sm text-[#818384] line-clamp-2 leading-relaxed">
                {c.description || 'Accessing discourse packets for this sector...'}
              </p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
