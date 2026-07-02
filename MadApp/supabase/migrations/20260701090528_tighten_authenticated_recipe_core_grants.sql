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
