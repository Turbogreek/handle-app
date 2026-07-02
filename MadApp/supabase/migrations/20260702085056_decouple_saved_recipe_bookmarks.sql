alter table public.saved_recipes
add column if not exists is_saved boolean not null default true;

create index if not exists saved_recipes_user_is_saved_idx
on public.saved_recipes (user_id, is_saved)
where is_saved = true;
