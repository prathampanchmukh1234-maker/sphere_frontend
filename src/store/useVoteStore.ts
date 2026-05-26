import { create } from 'zustand';

interface VoteState {
  votes: Record<string, 'UP' | 'DOWN' | null>;
  setVote: (postId: string, type: 'UP' | 'DOWN' | null) => void;
}

export const useVoteStore = create<VoteState>((set) => ({
  votes: {},
  setVote: (postId, type) => 
    set((state) => ({
      votes: { ...state.votes, [postId]: type }
    })),
}));
