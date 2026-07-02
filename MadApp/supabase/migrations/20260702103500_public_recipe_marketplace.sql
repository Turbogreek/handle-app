alter table public.recipes
add column if not exists like_count integer not null default 0
check (like_count >= 0);

update public.recipes r
set like_count = coalesce(likes.count, 0)
from (
  select recipe_id, count(*)::integer as count
  from public.saved_recipes
  where is_starred = true
  group by recipe_id
) likes
where likes.recipe_id = r.id;

update public.recipes
set like_count = 0
where like_count is null;

create or replace function public.sync_recipe_like_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.is_starred then
      update public.recipes
      set like_count = like_count + 1
      where id = new.recipe_id;
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if coalesce(old.is_starred, false) <> coalesce(new.is_starred, false) then
      update public.recipes
      set like_count = greatest(0, like_count + case when new.is_starred then 1 else -1 end)
      where id = new.recipe_id;
    end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    if old.is_starred then
      update public.recipes
      set like_count = greatest(0, like_count - 1)
      where id = old.recipe_id;
    end if;
    return old;
  end if;

  return null;
end;
$$;

revoke all on function public.sync_recipe_like_count() from public;
revoke all on function public.sync_recipe_like_count() from anon;
revoke all on function public.sync_recipe_like_count() from authenticated;

drop trigger if exists sync_recipe_like_count_on_saved_recipes on public.saved_recipes;

create trigger sync_recipe_like_count_on_saved_recipes
after insert or update of is_starred or delete on public.saved_recipes
for each row
execute function public.sync_recipe_like_count();

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'Authenticated users can read public recipe author profiles'
  ) then
    create policy "Authenticated users can read public recipe author profiles"
    on public.profiles
    for select
    to authenticated
    using (
      exists (
        select 1
        from public.recipes
        where recipes.user_id = profiles.id
          and recipes.is_public = true
      )
    );
  end if;
end
$$;
