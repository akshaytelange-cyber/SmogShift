export interface Statement {
  bind(...values: unknown[]): Statement;
  first<T>(column?: string): Promise<T | null>;
  run(): Promise<{ meta: { changes: number } }>;
}

export interface Database {
  prepare(query: string): Statement;
  batch(statements: Statement[]): Promise<unknown[]>;
}

export interface Env {
  DB?: Database;
  ASSETS?: { fetch(request: Request): Promise<Response> };
  EXTERNAL_API_ENABLED?: string;
  SESSION_SECRET?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}
