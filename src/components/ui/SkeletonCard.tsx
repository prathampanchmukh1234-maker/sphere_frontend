export const SkeletonCard = () => {
  return (
    <div className="bg-[#1a1a1b] border border-[#343536] rounded-md p-3 sm:p-4 flex gap-3 sm:gap-4 animate-pulse">
      <div className="w-8 shrink-0 flex flex-col items-center gap-2">
        <div className="w-6 h-6 bg-[#272729] rounded" />
        <div className="w-4 h-4 bg-[#272729] rounded" />
        <div className="w-6 h-6 bg-[#272729] rounded" />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#272729] rounded-full" />
          <div className="w-24 h-3 bg-[#272729] rounded" />
        </div>
        <div className="w-3/4 h-5 bg-[#272729] rounded" />
        <div className="w-full h-24 bg-[#272729] rounded" />
        <div className="flex gap-4">
          <div className="w-16 h-4 bg-[#272729] rounded" />
          <div className="w-16 h-4 bg-[#272729] rounded" />
        </div>
      </div>
    </div>
  );
};

export function SkeletonProfile() {
  return (
    <div className="max-w-4xl mx-auto py-5 sm:py-8 px-0 sm:px-4 space-y-6 animate-pulse">
      <div className="bg-[#1a1a1b] border border-[#343536] rounded-md p-4 sm:p-6 flex items-center gap-4 sm:gap-6">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#272729] shrink-0" />
        <div className="space-y-3 flex-1">
          <div className="h-6 w-48 bg-[#272729] rounded" />
          <div className="h-4 w-64 bg-[#272729] rounded" />
        </div>
      </div>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}
