interface StaffStatesProps {
  label?: string;
  message?: string;
}

export function StaffSkeleton({ label = "Loading" }: StaffStatesProps) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      <span className="sr-only">{label}...</span>
      <div className="h-10 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-36 animate-pulse rounded-lg bg-slate-200" />
    </div>
  );
}

export function StaffErrorState({ message = "Something went wrong." }: StaffStatesProps) {
  return (
    <p role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-800">
      {message}
    </p>
  );
}
