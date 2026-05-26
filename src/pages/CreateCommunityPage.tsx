import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Globe, Loader2 } from 'lucide-react';
import { NotSignedInPage } from '../components/ui/NotSignedInPage';
import { apiFetch, readApiError } from '../lib/api';

export default function CreateCommunityPage() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const buildSlug = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);

  if (!isLoaded) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return <NotSignedInPage message="Identity verification required to establish a new planetary sector." />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedDescription = description.trim();
    const slug = buildSlug(cleanedName);

    if (!cleanedName || !slug) {
      alert('Use at least one letter or number in the sector name.');
      return;
    }

    setLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        alert('Your session is still warming up. Please try again in a moment.');
        return;
      }

      const res = await apiFetch('/api/communities', {
        method: 'POST',
        body: JSON.stringify({
          name: cleanedName,
          slug,
          description: cleanedDescription,
        })
      }, token);

      if (res.ok) {
        const community = await res.json();
        navigate(`/r/${community.slug || slug}`);
      } else {
        alert(await readApiError(res, 'Failed to establish community.'));
      }
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Backend is not reachable. Start the backend and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-12 px-0 sm:px-4 text-center">
       <div className="w-16 h-16 sm:w-20 sm:h-20 bg-orange-600/10 rounded-full flex items-center justify-center mx-auto mb-5 sm:mb-6">
         <Globe className="text-orange-600" size={36} />
       </div>
       <h1 className="text-2xl sm:text-3xl font-bold mb-2">Establish a Sector</h1>
       <p className="text-[#818384] mb-8">Define the rules of engagement and invite planetary explorers.</p>

       <form onSubmit={handleSubmit} className="bg-[#1a1a1b] border border-[#343536] p-4 sm:p-8 rounded-lg text-left space-y-6 shadow-2xl">
         <div className="space-y-2">
           <label className="text-xs font-bold text-[#818384] uppercase tracking-widest">Community Name</label>
           <div className="relative">
             <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#818384] font-bold">r/</span>
             <input 
               type="text" 
               required
               value={name}
               onChange={(e) => setName(e.target.value)}
               placeholder="neon-underground"
               className="w-full bg-[#0f0f10] border border-[#343536] rounded p-3 pl-8 text-sm focus:outline-none focus:border-orange-600 transition-colors"
             />
           </div>
           <p className="text-[10px] text-[#818384]">Community names including capitalization cannot be changed later.</p>
         </div>

         <div className="space-y-2">
           <label className="text-xs font-bold text-[#818384] uppercase tracking-widest">Description</label>
           <textarea 
             value={description}
             onChange={(e) => setDescription(e.target.value)}
             placeholder="What happens in this sector?"
             className="w-full bg-[#0f0f10] border border-[#343536] rounded p-3 text-sm focus:outline-none focus:border-orange-600 min-h-[100px] transition-colors"
           />
         </div>

         <div className="flex flex-col-reverse justify-end pt-4 gap-2 sm:flex-row">
            <button 
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 rounded-full border border-[#343536] text-sm font-bold hover:bg-[#272729]"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={loading || !name.trim()}
              className="justify-center px-8 py-2 rounded-full bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(234,88,12,0.3)] flex items-center gap-2"
            >
              {loading && <Loader2 className="animate-spin" size={16} />}
              Establish Sector
            </button>
          </div>
       </form>
    </div>
  );
}
