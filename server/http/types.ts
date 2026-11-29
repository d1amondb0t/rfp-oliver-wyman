export type FieldError = { field: string; message: string };

export type Parsed<T> = { ok: true; value: T } | { ok: false; message: string };

export type ParsedValues<T extends Record<string, Parsed<unknown>>> = {
  [K in keyof T]: T[K] extends Parsed<infer V> ? V : never;
};
