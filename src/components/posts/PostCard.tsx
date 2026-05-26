import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare, Share2, MoreHorizontal, ArrowBigUp, ArrowBigDown, ExternalLink, Pencil, Trash2, Loader2, AlertTriangle, X, Link2, Check, Flag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn, formatRelativeTime } from '../../lib/utils';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useVoteStore } from '../../store/useVoteStore';
import { apiFetch, readApiError } from '../../lib/api';

const normalizeExternalUrl = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export default function PostCard({ post }: { post: any }) {
  const { getToken } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [voteCount, setVoteCount] = useState(post.voteCount || 0);
  const [showLoginHint, setShowLoginHint] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showReportConfirm, setShowReportConfirm] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const isAuthor = !!user?.id && post.author?.clerkId === user.id;
  const outboundLink = post.linkUrl ? normalizeExternalUrl(post.linkUrl) : '';
  const postUrl = `${window.location.origin}/post/${post.id}`;

  const storeVote = useVoteStore((s) => s.votes[post.id]);
  const setStoreVote = useVoteStore((s) => s.setVote);
  const serverVote = post.currentUserVote === 'UP' ? 1 : post.currentUserVote === 'DOWN' ? -1 : 0;
  const [userVote, setUserVoteLocal] = useState<number>(
    serverVote || (storeVote === 'UP' ? 1 : storeVote === 'DOWN' ? -1 : 0)
  );

  const setUserVote = (val: number) => {
    setUserVoteLocal(val);
    setStoreVote(post.id, val === 1 ? 'UP' : val === -1 ? 'DOWN' : null);
  };

  useEffect(() => {
    if (showLoginHint) {
      const timer = setTimeout(() => setShowLoginHint(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showLoginHint]);

  useEffect(() => {
    const nextVote = serverVote || (storeVote === 'UP' ? 1 : storeVote === 'DOWN' ? -1 : 0);
    setUserVoteLocal(nextVote);
  }, [serverVote, storeVote, post.id]);

  const handleVote = async (val: number) => {
    const token = await getToken();
    if (!token) {
      setShowLoginHint(true);
      return;
    }

    const type = val === 1 ? 'UP' : 'DOWN';
    const prevVote = userVote;
    const prevCount = voteCount;
    const newVote = userVote === val ? 0 : val;

    // Optimistic update
    setUserVote(newVote);
    setVoteCount(prevCount - prevVote + newVote);

    try {
      const res = await apiFetch(`/api/posts/${post.id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      }, token);
      if (!res.ok) throw new Error('Vote failed');
      const data = await res.json();
      setVoteCount(data.voteCount); // sync to server truth
      setUserVote(data.currentUserVote === 'UP' ? 1 : data.currentUserVote === 'DOWN' ? -1 : 0);
    } catch {
      // Revert to confirmed previous state
      setUserVote(prevVote);
      setVoteCount(prevCount);
    }
  };

  const handleDelete = async () => {
    if (!isAuthor || deleting) return;

    setDeleting(true);
    try {
      const token = await getToken();
      const res = await apiFetch(`/api/posts/${post.id}`, { method: 'DELETE' }, token);
      if (!res.ok) {
        alert(await readApiError(res, 'Failed to delete post.'));
        return;
      }

      setDeleted(true);
      setShowDeleteConfirm(false);
      if (location.pathname === `/post/${post.id}`) navigate('/');
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Backend is not reachable. Start the backend and try again.');
    } finally {
      setDeleting(false);
    }
  };

  const copyPostLink = async () => {
    await navigator.clipboard.writeText(postUrl);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.content || post.title,
          url: postUrl,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    await copyPostLink();
  };

  if (deleted) return null;

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#1a1a1b] border border-[#343536] hover:border-[#818384] rounded-md flex overflow-hidden transition-colors max-w-full"
      >
      <div className="w-9 sm:w-10 shrink-0 bg-[#0f0f10]/10 flex flex-col items-center py-2 gap-1 border-r border-[#343536] relative">
        <button 
          onClick={() => handleVote(1)}
          className={cn("p-1 hover:bg-[#272729] rounded transition-colors", userVote === 1 ? "text-orange-500" : "text-[#818384]")}
        >
          <ArrowBigUp size={24} fill={userVote === 1 ? "currentColor" : "none"} />
        </button>
        <span className={cn("text-xs font-bold tabular-nums", userVote === 1 ? "text-orange-500" : userVote === -1 ? "text-blue-500" : "text-[#d7dadc]")}>
          {voteCount}
        </span>
        <button 
          onClick={() => handleVote(-1)}
          className={cn("p-1 hover:bg-[#272729] rounded transition-colors", userVote === -1 ? "text-blue-500" : "text-[#818384]")}
        >
          <ArrowBigDown size={24} fill={userVote === -1 ? "currentColor" : "none"} />
        </button>

        <AnimatePresence>
          {showLoginHint && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute left-full ml-2 z-10 whitespace-nowrap bg-orange-600 text-white text-[10px] px-2 py-1 rounded shadow-lg pointer-events-none after:content-[''] after:absolute after:right-full after:top-1/2 after:-translate-y-1/2 after:border-4 after:border-transparent after:border-r-orange-600"
            >
              Sign in to vote
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="min-w-0 flex-1 p-2 md:p-3 overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#818384] mb-2">
          {post.community && (
            <Link to={`/r/${post.community.slug}`} className="font-bold text-[#d7dadc] hover:underline flex min-w-0 max-w-full items-center gap-1">
              <div className="w-4 h-4 shrink-0 rounded-full bg-orange-600" />
              <span className="truncate">r/{post.community.name}</span>
            </Link>
          )}
          <span>•</span>
          <span className="truncate">Posted by <Link to={`/profile/${post.author.username}`} className="hover:underline">u/{post.author.username}</Link></span>
          <span>•</span>
          <span className="whitespace-nowrap">{formatRelativeTime(post.createdAt)}</span>
        </div>
        
        <Link to={`/post/${post.id}`}>
          <h2 className="break-words text-base md:text-lg font-medium mb-3 text-[#d7dadc] leading-tight">{post.title}</h2>
        </Link>

        {post.type === 'link' && outboundLink && (
          <a
            href={outboundLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-3 flex items-center gap-2 p-3 bg-[#0f0f10] border border-[#343536] rounded hover:border-orange-600/50 transition-colors"
          >
            <ExternalLink size={16} className="text-orange-500 shrink-0" />
            <span className="text-xs text-blue-400 truncate">{post.linkUrl}</span>
          </a>
        )}

        <Link to={`/post/${post.id}`}>
          {post.type === 'image' && post.imageUrl && (
            <div className="mb-3 mx-auto flex w-fit max-w-full items-center justify-center overflow-hidden rounded border border-[#343536] bg-[#0f0f10]">
              <img src={post.imageUrl} alt="Post" className="h-auto max-h-[70vh] max-w-full object-contain" referrerPolicy="no-referrer" />
            </div>
          )}

          {post.content && (
            <p className="break-words text-sm text-[#818384] line-clamp-3 mb-3 leading-relaxed">
              {post.content}
            </p>
          )}
        </Link>

        <div className="flex flex-wrap items-center gap-1 sm:gap-2 md:gap-4 text-[#818384] text-xs font-bold">
          <Link to={`/post/${post.id}`} className="flex items-center gap-1.5 p-2 hover:bg-[#272729] rounded transition-colors">
            <MessageSquare size={18} />
            <span className="whitespace-nowrap">{post.commentCount || 0} Comments</span>
          </Link>
          <button 
            onClick={handleShare}
            title="Copy link to post"
            className="hidden sm:flex items-center gap-1.5 p-2 hover:bg-[#272729] rounded transition-colors"
          >
            {shareCopied ? <Check size={18} className="text-green-400" /> : <Share2 size={18} />}
            <span>{shareCopied ? 'Copied' : 'Share'}</span>
          </button>
          <div className="relative">
            <button
              onClick={() => setShowMoreMenu((open) => !open)}
              title="More options"
              className="flex items-center gap-1.5 p-2 hover:bg-[#272729] rounded transition-colors"
            >
              <MoreHorizontal size={18} />
            </button>
            <AnimatePresence>
              {showMoreMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  className="absolute bottom-full right-0 z-20 mb-2 w-48 overflow-hidden rounded-md border border-[#343536] bg-[#1a1a1b] shadow-xl"
                >
                  <button
                    onClick={async () => {
                      await copyPostLink();
                      setShowMoreMenu(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[#d7dadc] hover:bg-[#272729]"
                  >
                    <Link2 size={15} className="text-orange-500" />
                    Copy post link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      navigate(`/post/${post.id}`);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#d7dadc] hover:bg-[#272729]"
                  >
                    <MessageSquare size={15} className="text-orange-500" />
                    Open discussion
                  </button>
                  {post.community && (
                    <Link
                      to={`/r/${post.community.slug}`}
                      onClick={() => setShowMoreMenu(false)}
                      className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#d7dadc] hover:bg-[#272729]"
                    >
                      <ExternalLink size={15} className="text-orange-500" />
                      Open community
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setShowMoreMenu(false);
                      setShowReportConfirm(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[#d7dadc] hover:bg-[#272729]"
                  >
                    <Flag size={15} className="text-orange-500" />
                    Report post
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {isAuthor && (
            <>
              <Link
                to={`/post/${post.id}/edit`}
                className="flex items-center gap-1.5 p-2 hover:bg-[#272729] rounded transition-colors"
              >
                <Pencil size={16} />
                <span className="hidden sm:inline">Edit</span>
              </Link>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleting}
                className="flex items-center gap-1.5 p-2 hover:bg-red-950/40 hover:text-red-300 rounded transition-colors disabled:opacity-50"
              >
                {deleting ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                <span className="hidden sm:inline">Delete</span>
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>

      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`delete-post-title-${post.id}`}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !deleting) {
                setShowDeleteConfirm(false);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-md rounded-md border border-[#343536] bg-[#1a1a1b] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#343536] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-500/40 bg-red-950/40 text-red-300">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <h2 id={`delete-post-title-${post.id}`} className="text-base font-bold text-[#d7dadc]">
                      Delete this post?
                    </h2>
                    <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[#818384]">
                      Permanent action
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  title="Close"
                  className="rounded-full p-1.5 text-[#818384] transition-colors hover:bg-[#272729] hover:text-[#d7dadc] disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 p-5">
                <p className="text-sm leading-6 text-[#d7dadc]">
                  This will permanently remove the post, its comments, and all votes from Sphere.
                </p>
                <div className="rounded-md border border-[#343536] bg-[#0f0f10] p-3">
                  <p className="line-clamp-2 text-sm font-medium text-[#d7dadc]">{post.title}</p>
                  <p className="mt-1 text-xs text-[#818384]">
                    Posted in {post.community ? `r/${post.community.name}` : 'this feed'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-[#343536] p-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="rounded-full border border-[#343536] px-5 py-2 text-sm font-bold text-[#d7dadc] transition-colors hover:bg-[#272729] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white shadow-[0_0_18px_rgba(220,38,38,0.24)] transition-colors hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                  Delete post
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReportConfirm && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`report-post-title-${post.id}`}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowReportConfirm(false);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-md rounded-md border border-[#343536] bg-[#1a1a1b] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#343536] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-orange-500/40 bg-orange-950/30 text-orange-300">
                    <Flag size={20} />
                  </div>
                  <div>
                    <h2 id={`report-post-title-${post.id}`} className="text-base font-bold text-[#d7dadc]">
                      Report received
                    </h2>
                    <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[#818384]">
                      Moderation queue
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReportConfirm(false)}
                  title="Close"
                  className="rounded-full p-1.5 text-[#818384] transition-colors hover:bg-[#272729] hover:text-[#d7dadc]"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 p-5">
                <p className="text-sm leading-6 text-[#d7dadc]">
                  Thanks for the report. This post has been noted for review, and moderation tooling can be connected here next.
                </p>
                <div className="rounded-md border border-[#343536] bg-[#0f0f10] p-3">
                  <p className="line-clamp-2 text-sm font-medium text-[#d7dadc]">{post.title}</p>
                  <p className="mt-1 text-xs text-[#818384]">
                    {post.community ? `r/${post.community.name}` : 'Sphere post'} • u/{post.author.username}
                  </p>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#343536] p-5">
                <button
                  type="button"
                  onClick={() => setShowReportConfirm(false)}
                  className="rounded-full bg-orange-600 px-5 py-2 text-sm font-bold text-white shadow-[0_0_18px_rgba(234,88,12,0.24)] transition-colors hover:bg-orange-700"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
