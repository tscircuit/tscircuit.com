import Header from "@/components/Header"
import PowerDesignPreview from "@/components/PowerDesigner/PowerDesignPreview"
import { Button } from "@/components/ui/button"
import { usePowerReferenceCatalog } from "@/hooks/use-power-reference-catalog"
import { usePackagePreviewSelection } from "@/hooks/use-package-preview-selection"
import { updatePackagePreviewSelection } from "@/lib/package-preview-selection"
import { Link, useParams } from "wouter"
import { Helmet } from "react-helmet-async"

export default function PowerReferencePage() {
  const { id } = useParams<{ id: string }>()
  const catalog = usePowerReferenceCatalog()
  const design = catalog.data?.find((item) => item.id === id)
  const selection = usePackagePreviewSelection()
  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-900">
      <Helmet>
        <title>
          {design ? `${design.chip} reference circuit` : "Reference circuit"} –
          tscircuit
        </title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <Header />
      <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/power-designer"
          className="mb-5 inline-block text-sm text-blue-600 hover:underline"
        >
          Power Designer
        </Link>
        {catalog.isLoading ? (
          <p role="status">Loading reference circuit…</p>
        ) : catalog.isError ? (
          <div role="alert">
            <p>Unable to load reference circuits.</p>
            <Button variant="outline" onClick={() => catalog.refetch()}>
              Retry
            </Button>
          </div>
        ) : design ? (
          <div className="overflow-hidden rounded-md border bg-white">
            <PowerDesignPreview
              design={design}
              selection={selection}
              onSelectionChange={updatePackagePreviewSelection}
              isReferencePage
            />
          </div>
        ) : (
          <p role="alert">Reference circuit not found.</p>
        )}
      </main>
    </div>
  )
}
