export const analyzeIntent = (query) => {
  const q = query.toLowerCase();

  let intent = "general";

  // tutorial intent
  if (
    q.includes("how to") ||
    q.includes("tutorial") ||
    q.includes("learn") ||
    q.includes("guide")
  ) {
    intent = "learning";
  }

  // definition intent
  if (
    q.includes("what is") ||
    q.includes("define") ||
    q.includes("meaning")
  ) {
    intent = "definition";
  }

  // project/build intent
  if (
    q.includes("build") ||
    q.includes("create") ||
    q.includes("make")
  ) {
    intent = "building";
  }

  return intent;
};