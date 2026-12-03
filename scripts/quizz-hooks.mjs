// Hooks: resolve extensionless relative imports like Vite does, so the data
// modules can be imported directly under plain Node.
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (err) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !/\.[a-z]+$/i.test(specifier)
    ) {
      return await nextResolve(`${specifier}.js`, context);
    }
    throw err;
  }
}

// Vite-only runtime API: shim it so the data modules can run under plain Node.
export async function load(url, context, nextLoad) {
  const result = await nextLoad(url, context);
  if (result.format === 'module' && result.source) {
    const code = typeof result.source === 'string'
      ? result.source
      : new TextDecoder().decode(result.source);
    if (code.includes('import.meta.env')) {
      return {
        ...result,
        source: code.replace(/import\.meta\.env/g, '{ BASE_URL: "/" }'),
      };
    }
  }
  return result;
}
