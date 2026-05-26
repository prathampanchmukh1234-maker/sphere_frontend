import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Ghost, MessageSquare, ArrowBigUp, ArrowBigDown, Loader2, Reply, X } from 'lucide-react';
import PostCard from '../components/posts/PostCard';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { formatRelativeTime } from '../lib/utils';
import { apiFetch, API_BASE, readApiError } from '../lib/api';

export default function PostDetailPage() {
  const { id } = useParams();
  const { user, isLoaded: userLoaded } = useUser();
  const { getToken, isSignedIn, isLoaded: authLoaded } = useAuth();
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [commentVotes, setCommentVotes] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!authLoaded) return;
    setLoading(true);
    const fetchPost = async () => {
      try {
        const token = isSignedIn ? await getToken() : null;
        const [postRes, commentsRes] = await Promise.all([
          apiFetch(`/api/posts/${id}`, {}, token),
          fetch(`${API_BASE}/api/posts/${id}/comments`)
        ]);
        const postData = await postRes.json();
        const commentsData = await commentsRes.json();
        setPost(postData);
        setComments(commentsData);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, authLoaded, isSignedIn, getToken]);

  const submitComment = async (content: string, parentId?: string) => {
    if (!content.trim() || !user) return false;

    try {
      const token = await getToken();
      const res = await apiFetch(`/api/posts/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content, parentId })
      }, token);
      if (res.ok) {
        const newComment = res.status !== 204 ? await res.json() : {};
        setComments((current) => [...current, { ...newComment, voteCount: newComment.voteCount || 0 }]);
        return true;
      } else {
        alert(await readApiError(res, 'Comment failed.'));
      }
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Backend is not reachable. Start the backend and try again.');
    }

    return false;
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const saved = await submitComment(commentText);
    if (saved) setCommentText('');
    setSubmitting(false);
  };

  const handleReply = async (commentId: string) => {
    setSubmittingReply(true);
    const saved = await submitComment(replyText, commentId);
    if (saved) {
      setReplyText('');
      setReplyingTo(null);
    }
    setSubmittingReply(false);
  };

  const handleCommentVote = async (commentId: string, val: number) => {
    const token = await getToken();
    if (!token) {
      alert('Sign in to vote on comments.');
      return;
    }

    const previousVote = commentVotes[commentId] || 0;
    const newVote = previousVote === val ? 0 : val;
    const type = val === 1 ? 'UP' : 'DOWN';

    setCommentVotes((current) => ({ ...current, [commentId]: newVote }));
    setComments((current) => current.map((comment) => (
      comment.id === commentId
        ? { ...comment, voteCount: (comment.voteCount || 0) - previousVote + newVote }
        : comment
    )));

    try {
      const res = await apiFetch(`/api/comments/${commentId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      }, token);

      if (!res.ok) throw new Error(await readApiError(res, 'Vote failed.'));
      const data = await res.json();
      setComments((current) => current.map((comment) => (
        comment.id === commentId ? { ...comment, voteCount: data.voteCount } : comment
      )));
    } catch (err) {
      setCommentVotes((current) => ({ ...current, [commentId]: previousVote }));
      setComments((current) => current.map((comment) => (
        comment.id === commentId
          ? { ...comment, voteCount: (comment.voteCount || 0) - newVote + previousVote }
          : comment
      )));
      alert(err instanceof Error ? err.message : 'Comment vote failed.');
    }
  };

  const commentsByParent = comments.reduce<Record<string, any[]>>((groups, comment) => {
    const parentKey = comment.parentId || 'root';
    groups[parentKey] = [...(groups[parentKey] || []), comment];
    return groups;
  }, {});

  const renderComment = (com: any, depth = 0): React.ReactNode => {
    const userVote = commentVotes[com.id] || 0;
    const replies = commentsByParent[com.id] || [];
    const fallbackAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${com.author.username}`;

    return (
      <div key={com.id} className="flex min-w-0 gap-2">
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-orange-600 shrink-0 border border-[#343536] overflow-hidden">
            <img
              src={com.author.avatarUrl || fallbackAvatar}
              alt="Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(event) => {
                if (event.currentTarget.src !== fallbackAvatar) event.currentTarget.src = fallbackAvatar;
              }}
            />
          </div>
          {replies.length > 0 && <div className="mt-2 w-px flex-1 bg-[#343536]" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-1">
            <Link to={`/profile/${com.author.username}`} className="min-w-0 max-w-full truncate font-bold text-[#d7dadc] hover:underline">u/{com.author.username}</Link>
            <span className="text-[#818384] tracking-tighter">• {formatRelativeTime(com.createdAt)}</span>
          </div>
          <p className="break-words text-sm text-[#d7dadc] mb-2 leading-relaxed whitespace-pre-wrap">{com.content}</p>
          <div className="flex items-center gap-3 text-[#818384] text-xs font-bold">
            <button
              onClick={() => handleCommentVote(com.id, 1)}
              className={`flex items-center gap-1 rounded px-1.5 py-1 transition-colors hover:bg-[#272729] hover:text-orange-500 ${userVote === 1 ? 'text-orange-500' : ''}`}
              title="Upvote comment"
            >
              <ArrowBigUp size={17} fill={userVote === 1 ? 'currentColor' : 'none'} />
            </button>
            <span className={userVote === 1 ? 'text-orange-500' : userVote === -1 ? 'text-blue-500' : 'text-[#d7dadc]'}>
              {com.voteCount || 0}
            </span>
            <button
              onClick={() => handleCommentVote(com.id, -1)}
              className={`flex items-center gap-1 rounded px-1.5 py-1 transition-colors hover:bg-[#272729] hover:text-blue-500 ${userVote === -1 ? 'text-blue-500' : ''}`}
              title="Downvote comment"
            >
              <ArrowBigDown size={17} fill={userVote === -1 ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={() => setReplyingTo(replyingTo === com.id ? null : com.id)}
              className="flex items-center gap-1 rounded px-1.5 py-1 transition-colors hover:bg-[#272729] hover:text-[#d7dadc]"
            >
              <Reply size={15} />
              Reply
            </button>
          </div>

          {replyingTo === com.id && (
            <div className="mt-3 rounded-md border border-[#343536] bg-[#0f0f10] p-3">
              <div className="mb-2 flex items-center justify-between text-xs text-[#818384]">
                <span>Replying to u/{com.author.username}</span>
                <button onClick={() => setReplyingTo(null)} className="rounded p-1 hover:bg-[#272729] hover:text-[#d7dadc]" title="Cancel reply">
                  <X size={14} />
                </button>
              </div>
              <textarea
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
                placeholder="Write a reply..."
                className="w-full bg-[#1a1a1b] border border-[#343536] rounded-md p-3 text-sm focus:outline-none focus:border-orange-600 min-h-[90px] transition-colors"
              />
              <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="rounded-full border border-[#343536] px-4 py-1.5 text-xs font-bold text-[#d7dadc] hover:bg-[#272729]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submittingReply || !replyText.trim()}
                  onClick={() => handleReply(com.id)}
                  className="flex items-center gap-2 rounded-full bg-orange-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  {submittingReply && <Loader2 className="animate-spin" size={14} />}
                  Reply
                </button>
              </div>
            </div>
          )}

          {replies.length > 0 && (
            <div className={`mt-5 flex flex-col gap-5 ${depth < 4 ? 'pl-1' : ''}`}>
              {replies.map((reply) => renderComment(reply, depth + 1))}
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) return <div className="max-w-4xl mx-auto py-4"><SkeletonCard /></div>;
  if (!post) return <div className="px-4 py-20 text-center text-[#818384]">Protocol failure: Post not found in sector {id}.</div>;

  return (
    <div className="py-3 sm:py-4 max-w-4xl mx-auto w-full">
      <PostCard post={post} />
      
      <div className="mt-4 bg-[#1a1a1b] border border-[#343536] rounded p-3 sm:p-4 shadow-sm">
        {!userLoaded ? (
          <div className="h-32 bg-[#272729] rounded animate-pulse" />
        ) : user ? (
          <form onSubmit={handleComment}>
            <textarea 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="What are your thoughts?"
              className="w-full bg-[#0f0f10] border border-[#343536] rounded-md p-3 text-sm focus:outline-none focus:border-orange-600 min-h-[120px] transition-colors"
            />
            <div className="flex justify-end mt-2">
              <button 
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="w-full justify-center bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-full text-sm transition-all shadow-[0_0_15px_rgba(234,88,12,0.2)] flex items-center gap-2 sm:w-auto sm:py-1.5"
              >
                {submitting && <Loader2 className="animate-spin" size={16} />}
                Comment
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 text-center border border-dashed border-[#343536] rounded">
            <p className="text-sm text-[#818384]">You must be authenticated to join the commentary stream.</p>
          </div>
        )}

        <div className="mt-8 border-t border-[#343536] pt-6 flex flex-col gap-6">
          {comments.length > 0 ? (
            (commentsByParent.root || []).map((com) => renderComment(com))
          ) : (
            <div className="py-10 text-center text-[#818384] flex flex-col items-center gap-2">
              <MessageSquare size={32} className="opacity-20" />
              <p className="text-xs">No comments yet. Initiate the stream.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
