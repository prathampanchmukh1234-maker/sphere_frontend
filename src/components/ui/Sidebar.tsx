import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, TrendingUp, LayoutGrid, Info } from 'lucide-react';
import { API_BASE } from '../../lib/api';

export default function Sidebar() {
  const [communities, setCommunities] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API_BASE}/api/communities`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setCommunities(data);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <aside className="hidden md:flex flex-col w-64 fixed left-0 top-14 bottom-0 border-r border-[#343536] p-4 gap-6 bg-[#0f0f10] overflow-y-auto">
      <div>
        <div className="text-[10px] font-bold text-[#818384] tracking-widest mb-2 uppercase">Feeds</div>
        <div className="flex flex-col gap-1">
          <Link to="/" className="flex items-center gap-3 p-2 hover:bg-[#272729] rounded transition-colors text-sm font-medium">
            <Home size={20} className="text-orange-500" /> Home
          </Link>
          <div className="flex items-center gap-3 p-2 hover:bg-[#272729] rounded transition-colors text-sm font-medium cursor-pointer">
            <TrendingUp size={20} className="text-orange-500" /> Popular
          </div>
          <div className="flex items-center gap-3 p-2 hover:bg-[#272729] rounded transition-colors text-sm font-medium cursor-pointer">
            <LayoutGrid size={20} className="text-orange-500" /> All
          </div>
        </div>
      </div>

      <div>
        <div className="text-[10px] font-bold text-[#818384] tracking-widest mb-2 uppercase">Communities</div>
        <div className="flex flex-col gap-1">
          {communities.map(c => (
            <Link key={c.id} to={`/r/${c.slug}`} className="flex items-center gap-3 p-2 hover:bg-[#272729] rounded transition-colors text-sm">
              <div className="w-5 h-5 rounded-full bg-orange-600" />
              <span className="truncate">r/{c.name}</span>
            </Link>
          ))}
          <Link to="/communities" className="text-xs text-orange-600 font-bold p-2 hover:underline">View All</Link>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-[#343536] text-[10px] text-[#818384] leading-relaxed">
        <div className="flex items-center gap-2 mb-2">
          <Info size={12} /> Sphere v1.0.4
        </div>
        © 2024 Planetary Discourse Collective. Built for the high-end digital explorer.
      </div>
    </aside>
  );
}
