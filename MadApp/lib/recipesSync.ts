type RecipeSyncListener = () => void;

const listeners = new Set<RecipeSyncListener>();

export function subscribeToRecipeSync(listener: RecipeSyncListener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function notifyRecipeChanged() {
  listeners.forEach((listener) => {
    listener();
  });
}
