import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ross County Gap Mapper",
  description: "Local economy gap analysis and partnership proposals for Ross County, Ohio.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-[#1b1b1b] font-sans antialiased">
        <header className="border-b border-gray-300 bg-[#f0f0f0]">
          <div className="max-w-5xl mx-auto px-4 py-3">
            <h1 className="text-xl font-semibold text-[#005ea2]">
              Ross County Gap Mapper
            </h1>
            <p className="text-sm text-gray-700">
              Local economy analysis · Partnership proposals
            </p>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
        <footer className="border-t border-gray-300 bg-[#f0f0f0] mt-12">
          <div className="max-w-5xl mx-auto px-4 py-4 text-sm text-gray-600">
            Public data sources only. Not an official government site.
          </div>
        </footer>
      </body>
    </html>
  );
}
