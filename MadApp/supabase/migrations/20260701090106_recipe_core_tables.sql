create extension if not exists pgcrypto;

create or replace function public.set_current_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

revoke all on function public.set_current_updated_at() from public;
revoke all on function public.set_current_updated_at() from anon;
revoke all on function public.set_current_updated_at() from authenticated;

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  description text,
  image_url text,
  prep_time_min integer check (prep_time_min is null or prep_time_min > 0),
  servings integer check (servings is null or servings > 0),
  is_public boolean not null default false,
  is_standard boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  amount numeric,
  unit text,
  sort_order integer
);

create table if not exists public.steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  description text not null check (length(trim(description)) > 0),
  sort_order integer,
  timer_seconds integer check (timer_seconds is null or timer_seconds >= 0)
);

create table if not exists public.recipe_tags (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  tag text not null check (length(trim(tag)) > 0)
);

create table if not exists public.saved_recipes (
  user_id uuid not null references auth.users (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  is_pinned boolean not null default false,
  is_starred boolean not null default false,
  saved_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, recipe_id)
);

create table if not exists public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  barcode text,
  amount numeric,
  unit text,
  expires_at date,
  added_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists set_recipes_updated_at on public.recipes;

create trigger set_recipes_updated_at
  before update on public.recipes
  for each row execute procedure public.set_current_updated_at();

create index if not exists recipes_user_id_idx on public.recipes (user_id);
create index if not exists recipes_created_at_idx on public.recipes (created_at desc);
create index if not exists recipes_public_idx on public.recipes (is_public) where is_public = true;
create index if not exists recipes_standard_idx on public.recipes (is_standard) where is_standard = true;
create index if not exists ingredients_recipe_id_sort_order_idx on public.ingredients (recipe_id, sort_order);
create index if not exists steps_recipe_id_sort_order_idx on public.steps (recipe_id, sort_order);
create index if not exists recipe_tags_recipe_id_idx on public.recipe_tags (recipe_id);
create index if not exists recipe_tags_tag_idx on public.recipe_tags (lower(tag));
create index if not exists saved_recipes_user_id_idx on public.saved_recipes (user_id);
create index if not exists saved_recipes_recipe_id_idx on public.saved_recipes (recipe_id);
create index if not exists pantry_items_user_id_idx on public.pantry_items (user_id);
create index if not exists pantry_items_barcode_idx on public.pantry_items (barcode) where barcode is not null;

alter table public.recipes enable row level security;
alter table public.ingredients enable row level security;
alter table public.steps enable row level security;
alter table public.recipe_tags enable row level security;
alter table public.saved_recipes enable row level security;
alter table public.pantry_items enable row level security;

revoke all on public.recipes from anon;
revoke all on public.ingredients from anon;
revoke all on public.steps from anon;
revoke all on public.recipe_tags from anon;
revoke all on public.saved_recipes from anon;
revoke all on public.pantry_items from anon;

revoke all on public.recipes from authenticated;
revoke all on public.ingredients from authenticated;
revoke all on public.steps from authenticated;
revoke all on public.recipe_tags from authenticated;
revoke all on public.saved_recipes from authenticated;
revoke all on public.pantry_items from authenticated;

grant select, insert, update, delete on public.recipes to authenticated;
grant select, insert, update, delete on public.ingredients to authenticated;
grant select, insert, update, delete on public.steps to authenticated;
grant select, insert, update, delete on public.recipe_tags to authenticated;
grant select, insert, update, delete on public.saved_recipes to authenticated;
grant select, insert, update, delete on public.pantry_items to authenticated;

drop policy if exists "Authenticated users can read visible recipes" on public.recipes;
drop policy if exists "Authenticated users can insert own recipes" on public.recipes;
drop policy if exists "Authenticated users can update own recipes" on public.recipes;
drop policy if exists "Authenticated users can delete own recipes" on public.recipes;

create policy "Authenticated users can read visible recipes"
  on public.recipes
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or is_public = true
    or is_standard = true
  );

create policy "Authenticated users can insert own recipes"
  on public.recipes
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and is_standard = false
  );

create policy "Authenticated users can update own recipes"
  on public.recipes
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and is_standard = false
  );

create policy "Authenticated users can delete own recipes"
  on public.recipes
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Authenticated users can read visible recipe ingredients" on public.ingredients;
drop policy if exists "Authenticated users can insert own recipe ingredients" on public.ingredients;
drop policy if exists "Authenticated users can update own recipe ingredients" on public.ingredients;
drop policy if exists "Authenticated users can delete own recipe ingredients" on public.ingredients;

create policy "Authenticated users can read visible recipe ingredients"
  on public.ingredients
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = ingredients.recipe_id
        and (
          recipes.user_id = (select auth.uid())
          or recipes.is_public = true
          or recipes.is_standard = true
        )
    )
  );

create policy "Authenticated users can insert own recipe ingredients"
  on public.ingredients
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = ingredients.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

create policy "Authenticated users can update own recipe ingredients"
  on public.ingredients
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = ingredients.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = ingredients.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

create policy "Authenticated users can delete own recipe ingredients"
  on public.ingredients
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = ingredients.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

drop policy if exists "Authenticated users can read visible recipe steps" on public.steps;
drop policy if exists "Authenticated users can insert own recipe steps" on public.steps;
drop policy if exists "Authenticated users can update own recipe steps" on public.steps;
drop policy if exists "Authenticated users can delete own recipe steps" on public.steps;

create policy "Authenticated users can read visible recipe steps"
  on public.steps
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = steps.recipe_id
        and (
          recipes.user_id = (select auth.uid())
          or recipes.is_public = true
          or recipes.is_standard = true
        )
    )
  );

create policy "Authenticated users can insert own recipe steps"
  on public.steps
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = steps.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

create policy "Authenticated users can update own recipe steps"
  on public.steps
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = steps.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = steps.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

create policy "Authenticated users can delete own recipe steps"
  on public.steps
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = steps.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

drop policy if exists "Authenticated users can read visible recipe tags" on public.recipe_tags;
drop policy if exists "Authenticated users can insert own recipe tags" on public.recipe_tags;
drop policy if exists "Authenticated users can update own recipe tags" on public.recipe_tags;
drop policy if exists "Authenticated users can delete own recipe tags" on public.recipe_tags;

create policy "Authenticated users can read visible recipe tags"
  on public.recipe_tags
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = recipe_tags.recipe_id
        and (
          recipes.user_id = (select auth.uid())
          or recipes.is_public = true
          or recipes.is_standard = true
        )
    )
  );

create policy "Authenticated users can insert own recipe tags"
  on public.recipe_tags
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = recipe_tags.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

create policy "Authenticated users can update own recipe tags"
  on public.recipe_tags
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = recipe_tags.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = recipe_tags.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

create policy "Authenticated users can delete own recipe tags"
  on public.recipe_tags
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.recipes
      where recipes.id = recipe_tags.recipe_id
        and recipes.user_id = (select auth.uid())
    )
  );

drop policy if exists "Authenticated users can read own saved recipes" on public.saved_recipes;
drop policy if exists "Authenticated users can insert own saved recipes" on public.saved_recipes;
drop policy if exists "Authenticated users can update own saved recipes" on public.saved_recipes;
drop policy if exists "Authenticated users can delete own saved recipes" on public.saved_recipes;

create policy "Authenticated users can read own saved recipes"
  on public.saved_recipes
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Authenticated users can insert own saved recipes"
  on public.saved_recipes
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.recipes
      where recipes.id = saved_recipes.recipe_id
        and (
          recipes.user_id = (select auth.uid())
          or recipes.is_public = true
          or recipes.is_standard = true
        )
    )
  );

create policy "Authenticated users can update own saved recipes"
  on public.saved_recipes
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Authenticated users can delete own saved recipes"
  on public.saved_recipes
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Authenticated users can read own pantry items" on public.pantry_items;
drop policy if exists "Authenticated users can insert own pantry items" on public.pantry_items;
drop policy if exists "Authenticated users can update own pantry items" on public.pantry_items;
drop policy if exists "Authenticated users can delete own pantry items" on public.pantry_items;

create policy "Authenticated users can read own pantry items"
  on public.pantry_items
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Authenticated users can insert own pantry items"
  on public.pantry_items
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "Authenticated users can update own pantry items"
  on public.pantry_items
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Authenticated users can delete own pantry items"
  on public.pantry_items
  for delete
  to authenticated
  using (user_id = (select auth.uid()));
