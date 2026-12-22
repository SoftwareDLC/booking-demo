export default async function SignInPage({ searchParams }: { searchParams: Promise<{ failed?: string }> }) {
  const { failed } = await searchParams;
  return (
    <>
      <h1>Staff sign-in</h1>
      <form method="post" action="/api/sign-in">
        {failed && <p role="alert" className="error">That email and password do not match. Try again.</p>}
        <label className="field">
          Email
          <input type="email" name="email" required autoComplete="username" />
        </label>
        <label className="field">
          Password
          <input type="password" name="password" required maxLength={200} autoComplete="current-password" />
        </label>
        <button>Sign in</button>
      </form>
      {/* An ordinary account whose password is public, so anyone can try the schedule. */}
      <form method="post" action="/api/sign-in" className="demo">
        <p className="muted">Just looking around?</p>
        <input type="hidden" name="email" value="demo@cornersalon.example" />
        <input type="hidden" name="password" value="demo-staff" />
        <button className="quiet">Sign in as demo staff</button>
      </form>
    </>
  );
}
