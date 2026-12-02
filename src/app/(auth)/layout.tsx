import { Logo } from "@/components/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-svh flex-col items-center px-4 py-10 sm:py-16">
      <Logo className="mb-6" />
      {children}
    </main>
  );
}
