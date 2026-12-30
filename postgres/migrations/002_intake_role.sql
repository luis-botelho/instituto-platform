-- Requires a separately created non-owner LOGIN role caminhos_intake, with a secret
-- configured outside source control. Run as schema owner on the new isolated database.
-- Never run against an existing Supabase database.
alter role caminhos_intake set statement_timeout = '10s';
grant usage on schema public to caminhos_intake;
revoke all on table public.submissions, public.demands from caminhos_intake;
grant insert (protocol, type, name, email, phone, locality, relationship, details, notes, consented_at)
  on public.submissions to caminhos_intake;
grant insert (protocol, name, email, locality, manifestation_type, topic, territorial_reference, report, consented_at)
  on public.demands to caminhos_intake;
-- INSERT ... RETURNING is restricted to protocol only. No PII read privilege.
grant select (protocol) on public.submissions, public.demands to caminhos_intake;
drop policy if exists intake_insert on public.submissions;
create policy intake_insert on public.submissions for insert to caminhos_intake with check (status = 'pending');
drop policy if exists intake_insert on public.demands;
create policy intake_insert on public.demands for insert to caminhos_intake with check (status = 'received');
drop policy if exists intake_return_protocol on public.submissions;
create policy intake_return_protocol on public.submissions for select to caminhos_intake using (true);
drop policy if exists intake_return_protocol on public.demands;
create policy intake_return_protocol on public.demands for select to caminhos_intake using (true);
