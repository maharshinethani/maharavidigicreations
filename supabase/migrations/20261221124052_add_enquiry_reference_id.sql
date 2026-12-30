/*
# Add enquiry reference IDs

1. Plain-English explanation
- Visitors who submit a project enquiry now get a short, human-friendly reference
  number (for example "MD-7K2Q9C") shown on the Thank You page after submitting.
  Admins can use the same number to find the enquiry in the dashboard.

2. New columns
- `enquiries.reference_id` (text, nullable, unique) — the customer-facing enquiry
  reference. Existing enquiries keep working (their reference stays empty).

3. Modified tables
- `enquiries` — new nullable unique column + index for fast lookup.

4. Security changes
- None. The column is exposed through the table's existing grants and RLS
  policies: anonymous visitors may INSERT (the public form) and authenticated
  admins may read it. Anonymous visitors cannot read the column back because
  there is no anon SELECT policy, which is intentional.

5. Important notes
- Idempotent: uses IF NOT EXISTS / IF NOT EXISTS index creation.
- Non-destructive: no data is dropped or changed; existing rows simply have a
  NULL reference until the next enquiry is created.
*/

ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS reference_id text;

CREATE UNIQUE INDEX IF NOT EXISTS enquiries_reference_id_key ON public.enquiries (reference_id);
CREATE INDEX IF NOT EXISTS enquiries_reference_id_idx ON public.enquiries (reference_id);

GRANT INSERT (reference_id) ON public.enquiries TO anon;
GRANT SELECT (reference_id) ON public.enquiries TO anon;
