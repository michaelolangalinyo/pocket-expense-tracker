CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  category text NOT NULL DEFAULT 'other',
  note text NOT NULL DEFAULT '',
  spent_on date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX expenses_user_spent_idx ON public.expenses (user_id, spent_on DESC, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO authenticated;
GRANT ALL ON public.expenses TO service_role;

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own expenses" ON public.expenses
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Users add own expenses" ON public.expenses
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users edit own expenses" ON public.expenses
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users delete own expenses" ON public.expenses
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);