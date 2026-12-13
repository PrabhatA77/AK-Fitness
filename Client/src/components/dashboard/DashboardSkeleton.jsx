
const Skeleton = ({ className = "" }) => {
  return (
    <div
      aria-hidden="true"
      className={`
        rounded-sharp
        bg-border
        motion-safe:animate-pulse
        ${className}
      `}
    />
  );
};

const DashboardSkeleton = ({ cards = 4 }) => {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      aria-busy="true"
      className="space-y-6 sm:space-y-8"
    >
      <span className="sr-only">
        Loading dashboard information...
      </span>

      {/* Welcome section */}

      <div className="space-y-3">
        <Skeleton className="h-3 w-36" />

        <Skeleton className="h-9 w-3/4 max-w-sm" />

        <Skeleton className="h-4 w-full max-w-md" />
      </div>

      {/* Statistics */}

      <div
        className="
          grid grid-cols-2 gap-3
          sm:gap-4 xl:grid-cols-4
        "
      >
        {Array.from({ length: cards }, (_, index) => (
          <div
            key={index}
            className="
              space-y-4 rounded-sharp
              border border-border
              bg-secondary p-4 sm:p-5
            "
          >
            <Skeleton className="h-11 w-11" />

            <Skeleton className="h-3 w-4/5" />

            <Skeleton className="h-8 w-20" />

            <Skeleton className="h-3 w-3/5" />
          </div>
        ))}
      </div>

      {/* Main content */}

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">

        <div className="rounded-sharp border border-border bg-secondary p-5">

          <Skeleton className="mb-6 h-5 w-40" />

          <Skeleton className="h-48 w-full" />

        </div>

        <div className="space-y-4 rounded-sharp border border-border bg-secondary p-5">

          <Skeleton className="mb-5 h-5 w-32" />

          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-3"
            >
              <Skeleton className="h-11 w-11 shrink-0" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}

        </div>

      </div>
    </div>
  );
};

export default DashboardSkeleton;
