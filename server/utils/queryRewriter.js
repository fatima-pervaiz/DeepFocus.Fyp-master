export const rewriteQuery = (query, intent) => {
  const q = query.toLowerCase();

  let expanded = query;

  // learning intent boost
  if (intent === "learning") {
    expanded = `${query} tutorial step by step explained`;
  }

  // definition intent boost
  if (intent === "definition") {
    expanded = `${query} meaning explanation simple`;
  }

  // building intent boost
  if (intent === "building") {
    expanded = `${query} project source code full guide`;
  }

  // general: use the original query as-is
  if (intent === "general") {
    expanded = query;
  }

  return expanded;
};