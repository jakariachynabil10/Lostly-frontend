interface StaffStatesProps {
  label?: string;
  message?: string;
  onRetry?: () => void;
}

export function StaffSkeleton({ label = "Loading" }: StaffStatesProps) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      <span className="sr-only">{label}...</span>
      <div className="h-10 animate-pulse rounded-lg bg-[#E6E9F0]" />
      <div className="staff-card h-36 animate-pulse bg-[#F1F4F9]" />
    </div>
  );
}

export function StaffErrorState({ message = "Something went wrong.", onRetry }: StaffStatesProps) {
  return (
    <div role="alert" aria-live="assertive" className="rounded-xl border border-[#E9B4AE] bg-[#FDECEA] p-4 text-sm text-[#8F1C14]">
      <p>{message}</p>
      {onRetry && <button type="button" onClick={onRetry} className="mt-3 min-h-11 rounded-lg border border-[#B42318] px-4 font-semibold text-[#8F1C14] hover:bg-white">Try again</button>}
    </div>
  );
}
