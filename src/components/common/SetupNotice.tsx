import { Logo } from '@/components/layout/Navbar';

export function SetupNotice() {
  return (
    <div className="min-h-screen bg-midnight flex flex-col items-center justify-center p-6 text-center">
      <Logo />
      <div className="mt-10 max-w-md glass rounded-2xl p-8">
        <h1 className="font-display text-2xl font-semibold text-coolwhite">Site almost ready</h1>
        <p className="mt-4 text-sm text-muted-text leading-relaxed">
          The website is deployed but the database connection details have not been added to this
          environment yet. Once the project&apos;s environment variables are configured, the full
          site and admin panel will appear here automatically.
        </p>
        <p className="mt-4 text-xs text-muted-text">
          Reference: <code className="text-cyan-accent">.env.example</code> lists the two values
          needed (project URL and public anon key).
        </p>
      </div>
    </div>
  );
}
