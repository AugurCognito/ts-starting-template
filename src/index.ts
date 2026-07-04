/**
 * Sample module — replace with real code.
 * Exists so `pnpm verify` has something real to typecheck, lint, test, and build
 * from the very first commit.
 */

export interface GreetOptions {
  name: string;
  excited?: boolean;
}

export function greet({ name, excited = false }: GreetOptions): string {
  if (name.trim() === '') {
    throw new Error('name must be non-empty');
  }
  return `Hello, ${name}${excited ? '!' : '.'}`;
}
