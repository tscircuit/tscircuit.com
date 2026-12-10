import { Skeleton } from "@/components/ui/skeleton"

export function PowerReferencePreviewSkeleton({
  hideHeader = false,
}: { hideHeader?: boolean }) {
  return (
    <div
      className="min-w-0 bg-white [container-type:inline-size]"
      role="status"
      aria-label="Loading reference circuit"
    >
      {!hideHeader && (
        <div className="grid min-h-[72px] gap-3 px-5 py-4 [@container(min-width:760px)]:flex [@container(min-width:760px)]:items-center [@container(min-width:760px)]:justify-between">
          <Skeleton className="h-7 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-36" />
            <Skeleton className="h-9 w-32" />
          </div>
        </div>
      )}
      <div
        className={
          hideHeader
            ? undefined
            : "border-t border-slate-200 px-5 pt-3 [container-type:inline-size]"
        }
      >
        <div className="mb-4 min-h-20 [@container(min-width:480px)]:min-h-10">
          <Skeleton className="h-10 w-64 max-w-full" />
        </div>
        <div
          data-preview-stage
          className="flex h-[620px] items-center justify-center rounded-md bg-gray-50 text-sm text-slate-500"
        >
          Loading circuit preview…
        </div>
        <div className="flow-root min-h-[312px]">
          <Skeleton className="mt-6 h-64 w-full" />
        </div>
      </div>
    </div>
  )
}
