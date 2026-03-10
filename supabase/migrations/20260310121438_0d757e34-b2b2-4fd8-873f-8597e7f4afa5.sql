
CREATE POLICY "Allow anonymous delete"
ON public.transactions
FOR DELETE
TO anon
USING (true);

CREATE POLICY "Users can delete their own transactions"
ON public.transactions
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

DELETE FROM public.transactions WHERE id IN ('3ee9c143-ade1-4062-bef4-b88300063aeb', '01f78f8d-cf0e-49c8-a97b-8b3308293cf9');
