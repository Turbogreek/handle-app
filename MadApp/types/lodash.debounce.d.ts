declare module "lodash.debounce" {
  type DebouncedFunction<T extends (...args: any[]) => any> = ((
    ...args: Parameters<T>
  ) => void) & {
    cancel: () => void;
    flush: () => ReturnType<T> | undefined;
  };

  export default function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait?: number,
  ): DebouncedFunction<T>;
}
