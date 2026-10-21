export function checkRuntime(schemaPath: string, exerciseClient?: (context: { base: string; password: string }) => Promise<void>): Promise<string[]>;
