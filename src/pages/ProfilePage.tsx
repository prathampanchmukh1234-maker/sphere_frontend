import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { Ghost, MessageSquare } from 'lucide-react';
import PostCard from '../components/posts/PostCard';
import { SkeletonProfile } from '../components/ui/SkeletonCard';
import { cn, formatRelativeTime } from '../lib/utils';
import { apiFetch } from '../lib/api';

export default function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments'>('posts');
  const { getToken, isSignedIn, isLoaded } = useAuth();
  const fallbackAvatar = profile?.username
    ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.username}`
    : '';

  useEffect(() => {
    if (!isLoaded) return;
    setLoading(true);
    const loadProfile = async () => {
      try {
        const token = isSignedIn ? await getToken() : null;
        const res = await apiFetch(`/api/profile/${username}`, {}, token);
        const data = await res.json();
        if (data && !data.error) {
          setProfile(data);
        } else {
          setProfile(null);
        }
        setLoading(false);
      } catch (err) {
        console.error(err);
        setProfile(null);
        setLoading(false);
      }
    };

    loadProfile();
  }, [username, isLoaded, isSignedIn, getToken]);

  if (loading) return <SkeletonProfile />;
  if (!profile) return <div className="px-4 py-20 text-center text-[#818384]">Protocol Failure: Identity data unretrievable.</div>;

  return (
    <div className="max-w-4xl mx-auto py-5 sm:py-8 px-0 sm:px-4">
      <div className="bg-[#1a1a1b] border border-[#343536] rounded-md p-4 sm:p-6 mb-6 sm:mb-8 shadow-xl">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:gap-6 sm:text-left">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-orange-600 border-4 border-[#0f0f10] overflow-hidden shrink-0">
            <img
              src={profile.avatarUrl || fallbackAvatar}
              alt="Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(event) => {
                if (event.currentTarget.src !== fallbackAvatar) {
                  event.currentTarget.src = fallbackAvatar;
                }
              }}
            />
          </div>
          <div className="min-w-0 space-y-1">
            <h1 className="break-words text-2xl font-bold">u/{profile.username}</h1>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#818384] font-medium uppercase tracking-widest sm:justify-start">
              <span>Sector Alpha</span>
              <span>•</span>
              <span>Joined {formatRelativeTime(profile.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex border-b border-[#343536] mb-6 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('posts')}
          className={cn(
            "px-6 py-3 text-sm font-bold border-b-2 transition-colors",
            activeTab === 'posts' ? "border-orange-600 text-[#d7dadc]" : "border-transparent text-[#818384] hover:text-[#d7dadc]"
          )}
        >
          POSTS
        </button>
        <button 
          onClick={() => setActiveTab('comments')}
          className={cn(
            "px-6 py-3 text-sm font-bold border-b-2 transition-colors",
            activeTab === 'comments' ? "border-orange-600 text-[#d7dadc]" : "border-transparent text-[#818384] hover:text-[#d7dadc]"
          )}
        >
          COMMENTS
        </button>
      </div>

      <div className="space-y-4">
        {activeTab === 'posts' ? (
          profile.posts.length > 0 ? (
            profile.posts.map((p: any) => <PostCard key={p.id} post={p} />)
          ) : (
            <EmptyState message="No planetary transmissions found from this entity." />
          )
        ) : (
          profile.comments?.length > 0 ? (
            profile.comments.map((c: any) => (
              <div key={c.id} className="bg-[#1a1a1b] border border-[#343536] rounded-md p-4 hover:border-[#818384] transition-colors">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-[#818384] font-bold mb-2 uppercase tracking-tight">
                  <MessageSquare size={12} className="text-orange-500" />
                  <span>Commented on </span>
                  <Link to={`/post/${c.post.id}`} className="min-w-0 max-w-full truncate text-[#d7dadc] hover:underline sm:max-w-xs">{c.post.title}</Link>
                  <span>•</span>
                  <span>{formatRelativeTime(c.createdAt)}</span>
                </div>
                <p className="break-words text-sm text-[#d7dadc] leading-relaxed">{c.content}</p>
              </div>
            ))
          ) : (
            <EmptyState message="No digital signals found in the comment stream." />
          )
        )}
      </div>
    </div>
  );
}

const EmptyState = ({ message }: { message: string }) => (
  <div className="py-20 text-center flex flex-col items-center gap-4 text-[#818384]">
    <Ghost size={64} className="opacity-20" />
    <p>{message}</p>
  </div>
);
