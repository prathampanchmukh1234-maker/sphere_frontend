import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { Ghost, Search as SearchIcon } from 'lucide-react';
import PostCard from '../components/posts/PostCard';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { apiFetch } from '../lib/api';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { getToken, isSignedIn, isLoaded } = useAuth();

  useEffect(() => {
    if (!query || !isLoaded) return;
    setLoading(true);
    const searchPosts = async () => {
      try {
        const token = isSignedIn ? await getToken() : null;
        const res = await apiFetch(`/api/posts?q=${encodeURIComponent(query)}`, {}, token);
        const data = await res.json();
        if (Array.isArray(data)) {
          setPosts(data);
        }
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    searchPosts();
  }, [query, isLoaded, isSignedIn, getToken]);

  if (!query) return (
    <div className="px-4 py-20 text-center text-[#818384] flex flex-col items-center gap-4">
      <p>Enter a search term in the bar above.</p>
    </div>
  );

  return (
    <div className="flex flex-col gap-3 py-5 sm:py-8 max-w-4xl mx-auto w-full">
      <div className="flex min-w-0 items-start gap-3 mb-5 sm:mb-6">
        <SearchIcon className="text-orange-500" size={24} />
        <h1 className="min-w-0 break-words text-lg sm:text-xl font-bold">Search results for "{query}"</h1>
      </div>

      {loading ? (
        Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)
      ) : posts.length > 0 ? (
        posts.map((p) => <PostCard key={p.id} post={p} />)
      ) : (
        <div className="py-20 text-center flex flex-col items-center gap-4 text-[#818384]">
          <Ghost size={64} className="opacity-20" />
          <p className="break-words px-4">We couldn't find any results for "{query}"</p>
        </div>
      )}
    </div>
  );
}
