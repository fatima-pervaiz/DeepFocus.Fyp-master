/**
 * Provider fallback helper
 * Primary provider runs first. If it returns empty/too few results,
 * fallback providers are executed in order.
 */

const safeArray = (v) => (Array.isArray(v) ? v : []);

const defaultMinResults = 5;

export const runWithFallback = async ({
  query,
  primary,
  fallbacks = [],
  minResults = defaultMinResults,
  logPrefix = "[ProviderFallback]",
}) => {
  const q = (query ?? "").toString().trim();
  if (!q) return [];

  const runProvider = async (provider) => {
    const name = provider?.name || "provider";
    try {
      const results = await provider.fn(q);
      return { name, results: safeArray(results), error: null };
    } catch (error) {
      return {
        name,
        results: [],
        error: error?.message || String(error),
      };
    }
  };

  const primaryRes = await runProvider(primary);
  const combined = [...primaryRes.results];

  const insufficient = combined.length < minResults;
  if (!insufficient) {
    if (primaryRes.error) {
      console.warn(`${logPrefix} primary=${primaryRes.name} error ignored (but results exist)`);
    }
    return combined;
  }

  console.warn(
    `${logPrefix} primary=${primaryRes.name} returned ${combined.length} (< ${minResults}) results. Using fallbacks...${primaryRes.error ? ` error=${primaryRes.error}` : ""}`
  );

  for (const fb of fallbacks) {
    const fbRes = await runProvider(fb);
    combined.push(...fbRes.results);

    if (combined.length >= minResults) break;
  }

  return combined;
};

