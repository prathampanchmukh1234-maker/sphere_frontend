import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, ChevronDown, Zap, Home } from 'lucide-react';
import { useUser, UserButton, SignInButton, SignedIn, SignedOut } from '@clerk/clerk-react';
import { cn } from '../../lib/utils';

export default function Navbar() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Debounce search could be added here if needed, but Enter is standard for Reddit
  
  return (
    <nav className="fixed top-0 left-0 right-0 min-h-14 bg-[#1a1a1b] border-b border-[#343536] z-50 px-3 sm:px-4 md:px-6">
      <div className="flex h-14 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3 md:gap-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center font-bold text-white text-xl">S</div>
          <span className="hidden md:block font-bold text-lg tracking-tight">Sphere</span>
        </Link>
        <div className="hidden lg:flex items-center gap-2 bg-[#272729] rounded-full px-3 py-1.5 border border-[#343536] text-sm text-[#d7dadc] ml-4 cursor-pointer hover:border-[#818384] transition-colors">
          <Home size={18} className="text-orange-600" />
          <span className="font-medium">Home</span>
          <ChevronDown size={16} className="ml-1 opacity-50" />
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4 relative hidden sm:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#818384]" size={18} />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Sphere" 
          className="w-full bg-[#272729] border border-[#343536] hover:bg-[#1a1a1b] hover:border-orange-600/50 rounded-full py-1.5 pl-10 pr-4 focus:outline-none focus:border-orange-600 transition-all text-sm"
        />
      </form>

      <div className="flex shrink-0 items-center gap-2 md:gap-4">
        <SignedIn>
          <button 
            title="Notifications (coming soon)"
            className="p-2 hover:bg-[#272729] rounded-full text-[#d7dadc] transition-colors opacity-50 cursor-not-allowed"
          >
            <Zap size={20} className="text-orange-500" />
          </button>
          <button 
            onClick={() => navigate('/communities')}
            title="Create a post"
            className="hidden md:block p-2 hover:bg-[#272729] rounded-full text-[#d7dadc] transition-colors"
          >
            <Plus size={20} />
          </button>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
        <SignedOut>
          <SignInButton mode="modal">
            <button className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-1.5 px-4 sm:px-6 rounded-full text-sm transition-all shadow-[0_0_15px_rgba(234,88,12,0.3)]">
              Log In
            </button>
          </SignInButton>
        </SignedOut>
      </div>
      </div>

      <form onSubmit={handleSearch} className="relative block pb-3 sm:hidden">
        <Search className="absolute left-3 top-1/2 -translate-y-[calc(50%+6px)] text-[#818384]" size={18} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Sphere"
          className="w-full bg-[#272729] border border-[#343536] rounded-full py-2 pl-10 pr-4 focus:outline-none focus:border-orange-600 transition-all text-sm"
        />
      </form>
    </nav>
  );
}
