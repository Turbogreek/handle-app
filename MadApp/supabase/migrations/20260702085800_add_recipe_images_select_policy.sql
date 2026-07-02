do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Authenticated users can read own recipe images'
  ) then
    create policy "Authenticated users can read own recipe images"
    on storage.objects
    for select
    to authenticated
    using (
      bucket_id = 'recipe-images'
      and (storage.foldername(name))[1] = (select auth.uid()::text)
    );
  end if;
end
$$;
