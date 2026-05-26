import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Layout, Image as ImageIcon, Link as LinkIcon, FileText, X, Upload, Loader2 } from 'lucide-react';
import { uploadPostImage } from '../lib/supabase';
import { cn } from '../lib/utils';
import { NotSignedInPage } from '../components/ui/NotSignedInPage';
import { API_BASE, apiFetch, readApiError } from '../lib/api';

const normalizeExternalUrl = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export default function SubmitPostPage() {
  const { slug, id: postId } = useParams();
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const isEditMode = !!postId;

  const [type, setType] = useState<'text' | 'image' | 'link'>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [community, setCommunity] = useState<any>(undefined);
  const [communityLoading, setCommunityLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCommunityLoading(true);

    if (isEditMode) {
      fetch(`${API_BASE}/api/posts/${postId}`)
        .then(res => {
          if (!res.ok) throw new Error('Post not found');
          return res.json();
        })
        .then(data => {
          if (data?.error) throw new Error(data.error);
          setTitle(data.title || '');
          setContent(data.content || '');
          setType(data.type || 'text');
          setLinkUrl(data.linkUrl || '');
          setExistingImageUrl(data.imageUrl || '');
          setImagePreview(data.imageUrl || null);
          setCommunity(data.community);
          setCommunityLoading(false);
        })
        .catch(err => {
          console.error(err);
          setCommunity(null);
          setCommunityLoading(false);
        });
      return;
    }

    fetch(`${API_BASE}/api/communities/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error('Community not found');
        return res.json();
      })
      .then(data => {
        if (data?.error) throw new Error(data.error);
        setCommunity(data);
        setCommunityLoading(false);
      })
      .catch(err => {
        console.error(err);
        setCommunity(null);
        setCommunityLoading(false);
      });
  }, [isEditMode, postId, slug]);

  if (!isLoaded || communityLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return <NotSignedInPage message="Join a community to share your packets with the world." />;
  if (community === null) return (
    <div className="p-20 text-center text-[#818384]">
      {isEditMode ? 'Post not found or unavailable.' : `Community r/${slug} not found.`} <a href="/communities" className="text-orange-500 hover:underline">Browse communities</a>
    </div>
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !community) return;

    setLoading(true);
    let imageUrl = existingImageUrl;

    try {
      const token = await getToken();

      if (type === 'image' && imageFile) {
        try {
          imageUrl = await uploadPostImage(imageFile, user.id);
        } catch (uploadErr: any) {
          alert(`Image upload failed: ${uploadErr instanceof Error ? uploadErr.message : 'Supabase storage is not available.'}`);
          setLoading(false);
          return;
        }
      }

      const res = await apiFetch(isEditMode ? `/api/posts/${postId}` : '/api/posts', {
        method: isEditMode ? 'PUT' : 'POST',
        body: JSON.stringify({
          title,
          content: type === 'text' ? content : '',
          type,
          imageUrl,
          linkUrl: type === 'link' ? normalizeExternalUrl(linkUrl) : '',
          communityId: community.id
        })
      }, token);

      if (res.ok) {
        const savedPost = await res.json();
        navigate(`/post/${savedPost.id}`);
      } else {
        alert(await readApiError(res, isEditMode ? 'Failed to update post.' : 'Failed to create post.'));
      }
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Backend is not reachable. Start the backend and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-5 sm:py-8 px-0 sm:px-4">
      <div className="flex items-center justify-between mb-5 sm:mb-6 pb-4 border-b border-[#343536]">
        <h1 className="min-w-0 break-words text-lg sm:text-xl font-bold">{isEditMode ? 'Edit post' : `Create a post in r/${slug}`}</h1>
      </div>

      <div className="bg-[#1a1a1b] border border-[#343536] rounded-md overflow-hidden shadow-xl">
        <div className="flex border-b border-[#343536] overflow-x-auto no-scrollbar">
          {[
            { id: 'text', icon: FileText, label: 'Post' },
            { id: 'image', icon: ImageIcon, label: 'Images' },
            { id: 'link', icon: LinkIcon, label: 'Link' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setType(tab.id as any)}
              className={cn(
                "min-w-24 flex-1 flex items-center justify-center gap-2 py-3 sm:py-4 text-sm font-bold transition-colors border-b-2",
                type === tab.id ? "text-[#d7dadc] border-orange-600 bg-[#272729]" : "text-[#818384] border-transparent hover:bg-[#272729]"
              )}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-3 sm:p-4 space-y-4">
          <input
            type="text"
            placeholder="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#0f0f10] border border-[#343536] rounded p-3 text-sm focus:outline-none focus:border-orange-600 transition-colors"
          />

          {type === 'text' && (
            <textarea
              placeholder="Text (optional)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-[#0f0f10] border border-[#343536] rounded p-3 text-sm focus:outline-none focus:border-orange-600 min-h-[160px] transition-colors"
            />
          )}

          {type === 'link' && (
            <input
              type="text"
              inputMode="url"
              placeholder="Url, like example.com or https://example.com"
              required
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="w-full bg-[#0f0f10] border border-[#343536] rounded p-3 text-sm focus:outline-none focus:border-orange-600 transition-colors"
            />
          )}

          {type === 'image' && (
            <div className="border-2 border-dashed border-[#343536] rounded-md p-4 sm:p-8 flex flex-col items-center justify-center hover:border-orange-600/50 transition-colors cursor-pointer relative">
              {imagePreview ? (
                <div className="relative w-full flex flex-col items-center">
                  <img src={imagePreview} alt="Preview" className="max-h-[55vh] sm:max-h-[300px] object-contain rounded" />
                  <button 
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null); setExistingImageUrl(''); }}
                    className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-black"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center cursor-pointer w-full h-full py-10">
                  <Upload className="text-[#818384] mb-2" size={32} />
                  <span className="text-sm font-bold text-orange-600">Upload Image</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              )}
            </div>
          )}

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
              disabled={loading || !title.trim()}
              className="justify-center px-8 py-2 rounded-full bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(234,88,12,0.3)] flex items-center gap-2"
            >
              {loading && <Loader2 className="animate-spin" size={16} />}
              {isEditMode ? 'Update' : 'Transmit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
