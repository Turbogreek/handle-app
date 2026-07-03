drop policy if exists "Authenticated users can update own recipes" on public.recipes;
drop policy if exists "Authenticated users can delete own recipes" on public.recipes;

create policy "Authenticated users can update own recipes"
  on public.recipes
  for update
  to authenticated
  using (
    user_id = (select auth.uid())
    and is_standard = false
  )
  with check (
    user_id = (select auth.uid())
    and is_standard = false
  );

create policy "Authenticated users can delete own recipes"
  on public.recipes
  for delete
  to authenticated
  using (
    user_id = (select auth.uid())
    and is_standard = false
  );

drop policy if exists "Authenticated users can insert own recipe ingredients" on public.ingredients;
drop policy if exists "Authenticated users can update own recipe ingredients" on public.ingredients;
drop policy if exists "Authenticated users can delete own recipe ingredients" on public.ingredients;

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
        and recipes.is_standard = false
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
        and recipes.is_standard = false
    )
  )
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = ingredients.recipe_id
        and recipes.user_id = (select auth.uid())
        and recipes.is_standard = false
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
        and recipes.is_standard = false
    )
  );

drop policy if exists "Authenticated users can insert own recipe steps" on public.steps;
drop policy if exists "Authenticated users can update own recipe steps" on public.steps;
drop policy if exists "Authenticated users can delete own recipe steps" on public.steps;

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
        and recipes.is_standard = false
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
        and recipes.is_standard = false
    )
  )
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = steps.recipe_id
        and recipes.user_id = (select auth.uid())
        and recipes.is_standard = false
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
        and recipes.is_standard = false
    )
  );

drop policy if exists "Authenticated users can insert own recipe tags" on public.recipe_tags;
drop policy if exists "Authenticated users can update own recipe tags" on public.recipe_tags;
drop policy if exists "Authenticated users can delete own recipe tags" on public.recipe_tags;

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
        and recipes.is_standard = false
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
        and recipes.is_standard = false
    )
  )
  with check (
    exists (
      select 1
      from public.recipes
      where recipes.id = recipe_tags.recipe_id
        and recipes.user_id = (select auth.uid())
        and recipes.is_standard = false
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
        and recipes.is_standard = false
    )
  );
