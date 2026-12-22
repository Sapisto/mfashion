import Link from "next/link";
import { ProductCard } from "@/components/store/ProductCard";
import { ShopFilters } from "@/components/store/ShopFilters";
import { getProducts } from "@/lib/data/products";
import { getCategories } from "@/lib/data/categories";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

const PER_PAGE = 12;

interface Props {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    featured?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  const [productsResult, categories] = await Promise.all([
    getProducts(params, page, PER_PAGE),
    getCategories(),
  ]);
  const { products, total } = productsResult;

  const totalPages = Math.ceil(total / PER_PAGE);
  const activeCategory = params.category ?? "";
  const activeSort = params.sort ?? "newest";

  // Build a URL with preserved filters but updated page
  function pageUrl(p: number) {
    const q = new URLSearchParams();
    if (params.category) q.set("category", params.category);
    if (params.sort) q.set("sort", params.sort);
    if (params.featured) q.set("featured", params.featured);
    if (params.q) q.set("q", params.q);
    if (p > 1) q.set("page", String(p));
    return `/shop${q.toString() ? `?${q}` : ""}`;
  }

  const from = (page - 1) * PER_PAGE + 1;
  const to = Math.min(page * PER_PAGE, total);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page title */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-brand-charcoal">
          {params.category
            ? categories.find((c) => c.slug === params.category)?.name ?? "Collection"
            : params.featured === "true"
            ? "New Arrivals"
            : "All Collections"}
        </h1>
        <p className="text-brand-muted text-sm mt-1">
          {total === 0
            ? "No pieces found"
            : total === 1
            ? "1 piece"
            : totalPages > 1
            ? `Showing ${from}–${to} of ${total} pieces`
            : `${total} pieces`}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="lg:w-56 shrink-0">
          <ShopFilters
            categories={categories}
            activeCategory={activeCategory}
            activeSort={activeSort}
          />
        </aside>

        {/* Product grid + pagination */}
        <div className="flex-1 flex flex-col gap-12">
          {products.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-brand-muted text-lg">No pieces found.</p>
              <Link
                href="/shop"
                className="mt-4 inline-block text-brand-terracotta hover:underline text-sm font-medium"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination current={page} total={totalPages} pageUrl={pageUrl} />
          )}
        </div>
      </div>
    </div>
  );
}

function Pagination({
  current,
  total,
  pageUrl,
}: {
  current: number;
  total: number;
  pageUrl: (p: number) => string;
}) {
  // Build visible page numbers with ellipsis
  function pages() {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, "…", total];
    if (current >= total - 3) return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
    return [1, "…", current - 1, current, current + 1, "…", total];
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4 border-t border-brand-border">
      <div className="flex items-center gap-1">
        {/* Prev */}
        {current > 1 ? (
          <Link
            href={pageUrl(current - 1)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold tracking-wider uppercase text-brand-muted hover:text-brand-charcoal transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </Link>
        ) : (
          <span className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold tracking-wider uppercase text-brand-border cursor-not-allowed">
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </span>
        )}

        <div className="flex items-center gap-1 mx-2">
          {pages().map((p, i) =>
            p === "…" ? (
              <span key={`ellipsis-${i}`} className="w-8 text-center text-brand-muted text-sm">
                ···
              </span>
            ) : (
              <Link
                key={p}
                href={pageUrl(p as number)}
                className={`w-8 h-8 flex items-center justify-center text-sm transition-all rounded-sm ${
                  p === current
                    ? "bg-brand-charcoal text-white font-semibold"
                    : "text-brand-muted hover:text-brand-charcoal hover:bg-brand-sand"
                }`}
              >
                {p}
              </Link>
            )
          )}
        </div>

        {/* Next */}
        {current < total ? (
          <Link
            href={pageUrl(current + 1)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold tracking-wider uppercase text-brand-muted hover:text-brand-charcoal transition-colors"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <span className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold tracking-wider uppercase text-brand-border cursor-not-allowed">
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <p className="text-[11px] tracking-widest uppercase text-brand-muted">
        Page {current} of {total}
      </p>
    </div>
  );
}
