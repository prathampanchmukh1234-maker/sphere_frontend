import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ClerkProvider, useAuth, useUser, useClerk } from '@clerk/clerk-react';
import { useEffect, useState } from 'react';
import Navbar from './components/ui/Navbar';
import Sidebar from './components/ui/Sidebar';
import HomePage from './pages/HomePage';
import CommunityPage from './pages/CommunityPage';
import SubmitPostPage from './pages/SubmitPostPage';
import PostDetailPage from './pages/PostDetailPage';
import ProfilePage from './pages/ProfilePage';
import SearchPage from './pages/SearchPage';
import CommunitiesListPage from './pages/CommunitiesListPage';
import CreateCommunityPage from './pages/CreateCommunityPage';
import { Ghost, Loader2 } from 'lucide-react';

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

import { apiFetch, API_BASE } from './lib/api';

// Inner component so it can use Clerk hooks
function AppContent() {
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const clerk = useClerk();

  // Sync user to DB whenever they sign in
  useEffect(() => {
    if (!isSignedIn || !user) return;

    let attempts = 0;
    const maxAttempts = 5;

    const sync = async () => {
      try {
        const token = await getToken();
        if (!token) {
          // Token not ready yet - retry after short delay
          if (attempts < maxAttempts) {
            attempts++;
            console.warn(`[SYNC] getToken() returned null, retrying (${attempts}/${maxAttempts})...`);
            setTimeout(sync, 800);
          } else {
            console.error('[SYNC] Could not get token after max retries. User may not be synced.');
          }
          return;
        }

        const res = await apiFetch('/api/me', { method: 'POST' }, token);

        if (res.ok) {
          console.log('[SYNC] User synced to DB successfully');
        } else {
          let errData = {};
          try {
            if (res.status !== 204) {
              errData = await res.json();
            }
          } catch (e) {
            console.warn('[SYNC] Could not parse error response as JSON');
          }
          console.error('[SYNC] /api/me returned error:', res.status, errData);
        }
      } catch (e) {
        console.error('[SYNC] Failed to sync user:', e);
      }
    };

    // Small initial delay to let Clerk session fully initialize
    const timer = setTimeout(sync, 300);
    return () => clearTimeout(timer);
  }, [isSignedIn, user?.id, user?.imageUrl]);

  // DEV ONLY: log auth debug info to console
  useEffect(() => {
    if (!isSignedIn || !user || import.meta.env.PROD) return;
    const debugAuth = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const res = await apiFetch('/api/debug/auth', {}, token);
        const data = await res.json();
        console.log('[DEBUG] Auth status:', data);
        if (!data.isAuthenticated) {
          console.error('[DEBUG] ⚠️  Backend cannot authenticate this token!');
          console.error('[DEBUG] Check: (1) Are both Clerk keys from the same app at dashboard.clerk.com?');
          console.error('[DEBUG] Check: (2) Did you restart the backend after updating .env?');
          console.error('[DEBUG] Check: (3) Is authorizedParties set correctly in clerkMiddleware?');
        }
      } catch (e) {
        console.error('[DEBUG] Auth debug failed:', e);
      }
    };
    setTimeout(debugAuth, 1500);
  }, [isSignedIn, user?.id]);

  if (!clerk.loaded) {
    return (
      <div className="min-h-screen bg-[#0f0f10] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
          <p className="text-[#818384] text-sm animate-pulse">Initializing neural link...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f10] text-[#d7dadc]">
      <Navbar />
      <Sidebar />
      <main className="md:ml-64 pt-28 sm:pt-14 min-h-screen">
        <div className="w-full max-w-full px-3 sm:px-4 md:px-6">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/communities" element={<CommunitiesListPage />} />
            <Route path="/create-community" element={<CreateCommunityPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/r/:slug" element={<CommunityPage />} />
            <Route path="/r/:slug/submit" element={<SubmitPostPage />} />
            <Route path="/post/:id" element={<PostDetailPage />} />
            <Route path="/post/:id/edit" element={<SubmitPostPage />} />
            <Route path="/profile/:username" element={<ProfilePage />} />
            <Route path="*" element={
              <div className="flex flex-col items-center justify-center py-20 text-[#818384] gap-4">
                <Ghost size={64} className="opacity-20" />
                <p>Sector 404: Grid coordinates unknown.</p>
              </div>
            } />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  if (!CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="min-h-screen bg-[#0f0f10] flex items-center justify-center p-4">
        <div className="bg-[#1a1a1b] border border-[#343536] rounded-lg p-8 max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center mx-auto font-bold text-white text-2xl">!</div>
          <h2 className="text-xl font-bold">Configuration Missing</h2>
          <p className="text-[#818384] text-sm">VITE_CLERK_PUBLISHABLE_KEY is required.</p>
        </div>
      </div>
    );
  }

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
      <Router>
        <AppContent />
      </Router>
    </ClerkProvider>
  );
}
