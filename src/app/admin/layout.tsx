import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Console Outbound B2B",
  description: "Console privata di scouting B2B, audit prestazionale e invio sequenze email.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#14181F] font-sans">
      {children}
    </div>
  );
}
