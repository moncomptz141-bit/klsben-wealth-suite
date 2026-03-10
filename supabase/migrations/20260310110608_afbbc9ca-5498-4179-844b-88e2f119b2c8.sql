
-- Make user_id nullable so transactions can work without auth
ALTER TABLE public.transactions ALTER COLUMN user_id DROP NOT NULL;

-- Add policy for anonymous access (since app uses session-based auth)
CREATE POLICY "Allow anonymous select"
ON public.transactions
FOR SELECT
TO anon
USING (true);

CREATE POLICY "Allow anonymous insert"
ON public.transactions
FOR INSERT
TO anon
WITH CHECK (true);
