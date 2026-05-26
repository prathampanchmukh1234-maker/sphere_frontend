import { SignInButton } from '@clerk/clerk-react';
import { ShieldAlert } from 'lucide-react';

export const NotSignedInPage = ({ message = "You need to be signed in to do this" }: { message?: string }) => {
  return (
    <div className="flex items-center justify-center min-h-[60vh] px-0 sm:px-4">
      <div className="bg-[#1a1a1b] border border-[#343536] p-5 sm:p-8 rounded-lg max-w-sm w-full text-center space-y-6 shadow-2xl">
        <div className="w-16 h-16 bg-orange-600/10 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="text-orange-600" size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Authentication Required</h2>
          <p className="text-[#818384] text-sm">{message}</p>
        </div>
        <SignInButton mode="modal">
          <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-full transition-all shadow-[0_0_15px_rgba(234,88,12,0.3)]">
            Sign In to Sphere
          </button>
        </SignInButton>
      </div>
    </div>
  );
};
