import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { getAllPostsMeta } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Owner Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  const repoPosts = getAllPostsMeta({ includeDrafts: true });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <AdminDashboard repoPosts={repoPosts} />
    </div>
  );
}
