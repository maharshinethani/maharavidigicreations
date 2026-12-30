/*
# Fix: allow anonymous role to evaluate is_admin()

1. Plain-English explanation
- Public pages were failing with "permission denied for function is_admin"
  because the row-security read policies call is_admin() and anonymous
  visitors (who have no login) were not allowed to execute that function.
- The function only answers "is the current session's user an admin?" for the
  caller's own session, so letting the anonymous role call it is safe: it
  simply returns false for anyone not signed in.

2. Modified objects
- public.is_admin() — EXECUTE privilege granted to the anon role.

3. Security changes
- Only adds EXECUTE on a SECURITY DEFINER boolean check. It does not expose
  any table data and changes no policies.
*/

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
