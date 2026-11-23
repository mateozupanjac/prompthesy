import { AppHeader } from "@/components/app/app-header";
import { requireUser } from "@/lib/auth/session";

// Everything behind sign-in. The middleware already turns away visitors
// without a session cookie; this checks the session itself.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-xuan font-noto-serif text-silk">
      <AppHeader email={user.email} />
      {children}
    </div>
  );
}
