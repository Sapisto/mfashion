import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { getPendingReviewCount } from "@/lib/data/reviews";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/admin/login");

  const pendingReviews = await getPendingReviewCount().catch(() => 0);

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Desktop sidebar */}
      <AdminSidebar pendingReviews={pendingReviews} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader user={session.user} />
        {/* Extra bottom padding on mobile so content clears the tab bar */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto pb-24 md:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <AdminMobileNav pendingReviews={pendingReviews} />
    </div>
  );
}
