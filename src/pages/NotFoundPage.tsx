import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  navigate: (to: string) => void;
}

export function NotFoundPage({ navigate }: NotFoundPageProps) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20 bg-gradient-to-b from-[#F8FAFC] to-white">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#E0F2FE] border border-[#DCEAF5] text-[#0369A1] font-display text-2xl font-extrabold">
          404
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-extrabold text-[#0F172A]">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">
            The page you requested does not exist or has been moved.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to TROJAX Home</span>
        </button>
      </div>
    </div>
  );
}
