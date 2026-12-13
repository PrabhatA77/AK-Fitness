import { Link } from "react-router-dom";
import Logo from "../../components/common/Logo";
import ThemeToggle from "../../components/common/ThemeToggle";
import Button from "../../components/ui/Button";
import useAuthStore from "../../store/useAuthStore";

const MemberDashboardPage = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isLoading = useAuthStore((state) => state.isLoading);

  return (
    <div className="min-h-dvh bg-primary text-heading">
      <header className="flex items-center justify-between border-b border-border px-4">
        <Link to="/">
          <Logo size="sm" />
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Button
            size="sm"
            variant="secondary"
            onClick={logout}
            isLoading={isLoading}
          >
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4 sm:p-8">
        <h1 className="text-3xl">
          Welcome, {user?.name}
        </h1>

        <div className="mt-6 rounded-sharp border border-border bg-secondary p-5">
          <h2 className="text-xl">Your Profile</h2>

          <p className="mt-3 text-muted">
            Mobile: +91 {user?.phone}
          </p>

          <p className="mt-2 text-muted">
            Membership: Not yet activated
          </p>
        </div>
      </main>
    </div>
  );
};

export default MemberDashboardPage;