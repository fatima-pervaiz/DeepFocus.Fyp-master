const encode = (value) => encodeURIComponent(value || "");

const videoTopics = [
  "Full Course for Beginners",
  "Comprehensive Tutorial",
  "Advanced Concepts Explained",
  "Practical Projects and Examples",
  "Learn in 1 Hour",
  "Crash Course",
  "Step-by-Step Guide",
  "Best Practices and Tips",
  "Interview Preparation",
  "Real-World Application",
  "Deep Dive Workshop",
  "Zero to Hero Track",
  "Essentials Explained",
  "Production Ready Skills",
  "Expert Level Training",
  "Quick Start Guide",
  "Masterclass Series",
  "From Scratch Bootcamp",
  "Ultimate Resource List",
  "Modern Approach Tutorial",
];

const articleSources = [
  { source: "Google Search", id: "a-0", url: (q) => `https://www.google.com/search?q=${q}` },
  { source: "Wikipedia", id: "a-1", url: (q) => `https://en.wikipedia.org/w/index.php?search=${q}` },
  { source: "Medium", id: "a-2", url: (q) => `https://medium.com/search?q=${q}` },
  { source: "DEV Community", id: "a-3", url: (q) => `https://dev.to/search?q=${q}` },
  { source: "Stack Overflow", id: "a-4", url: (q) => `https://stackoverflow.com/search?q=${q}` },
  { source: "Reddit", id: "a-5", url: (q) => `https://www.reddit.com/search/?q=${q}` },
  { source: "Quora", id: "a-6", url: (q) => `https://www.quora.com/search?q=${q}` },
  { source: "SlideShare", id: "a-7", url: (q) => `https://www.slideshare.net/search/slideshow?searchfrom=header&q=${q}` },
  { source: "ResearchGate", id: "a-8", url: (q) => `https://www.researchgate.net/search/publication?q=${q}` },
  { source: "Google Scholar", id: "a-9", url: (q) => `https://scholar.google.com/scholar?q=${q}` },
  { source: "YouTube", id: "a-10", url: (q) => `https://www.youtube.com/results?search_query=${q}` },
  { source: "GitHub", id: "a-11", url: (q) => `https://github.com/search?q=${q}` },
  { source: "Pinterest", id: "a-12", url: (q) => `https://www.pinterest.com/search/pins/?q=${q}` },
  { source: "DuckDuckGo", id: "a-13", url: (q) => `https://duckduckgo.com/?q=${q}` },
  { source: "Bing", id: "a-14", url: (q) => `https://www.bing.com/search?q=${q}` },
  { source: "Yahoo", id: "a-15", url: (q) => `https://search.yahoo.com/search?p=${q}` },
  { source: "LinkedIn", id: "a-16", url: (q) => `https://www.linkedin.com/search/results/content/?keywords=${q}` },
  { source: "Product Hunt", id: "a-17", url: (q) => `https://www.producthunt.com/search?q=${q}` },
  { source: "Hacker News", id: "a-18", url: (q) => `https://hn.algolia.com/?query=${q}` },
  { source: "Wikipedia Simple", id: "a-19", url: (q) => `https://simple.wikipedia.org/w/index.php?search=${q}` },
];

const coursePlatforms = [
  { platform: "Coursera", url: (q) => `https://www.coursera.org/search?query=${q}` },
  { platform: "edX", url: (q) => `https://www.edx.org/search?q=${q}` },
  { platform: "Udemy", url: (q) => `https://www.udemy.com/courses/search/?q=${q}` },
  { platform: "Khan Academy", url: (q) => `https://www.khanacademy.org/search?page_search_query=${q}` },
  { platform: "freeCodeCamp", url: (q) => `https://www.freecodecamp.org/news/search/?q=${q}` },
  { platform: "LinkedIn Learning", url: (q) => `https://www.linkedin.com/learning/search?keywords=${q}` },
  { platform: "Skillshare", url: (q) => `https://www.skillshare.com/search?q=${q}` },
  { platform: "FutureLearn", url: (q) => `https://www.futurelearn.com/search?q=${q}` },
  { platform: "Pluralsight", url: (q) => `https://www.pluralsight.com/search?q=${q}` },
  { platform: "DataCamp", url: (q) => `https://www.datacamp.com/courses/search?q=${q}` },
  { platform: "Google Digital Garage", url: (q) => `https://learndigital.withgoogle.com/digitalgarage/search?q=${q}` },
  { platform: "Harvard Online", url: (q) => `https://pll.harvard.edu/catalog?search=${q}` },
  { platform: "Stanford Online", url: (q) => `https://online.stanford.edu/search?search=${q}` },
  { platform: "MIT OCW", url: (q) => `https://ocw.mit.edu/search/?q=${q}` },
  { platform: "Alison", url: (q) => `https://alison.com/search?q=${q}` },
  { platform: "IBM SkillsBuild", url: (q) => `https://skillsbuild.org/search?q=${q}` },
  { platform: "AWS Training", url: (q) => `https://www.aws.training/Search?q=${q}` },
  { platform: "Codecademy", url: (q) => `https://www.codecademy.com/catalog/subject/web-development` },
  { platform: "A Cloud Guru", url: (q) => `https://acloudguru.com/browse-courses?search=${q}` },
  { platform: "Treehouse", url: (q) => `https://teamtreehouse.com/library/search?q=${q}` },
];

const arr = (n) => Array.from({ length: n }, (_, i) => i);

export const buildLocalSearchFallback = (query) => {
  const q = encode(query);

  const videos = arr(20).map((i) => ({
    type: "video",
    title: `${query} - ${videoTopics[i % videoTopics.length]}`,
    url: `https://www.youtube.com/results?search_query=${q}`,
    isFallback: true,
  }));

  const articles = articleSources.map((s) => ({
    type: "article",
    source: s.source,
    id: s.id,
    title: `Search ${query} on ${s.source}`,
    url: s.url(q),
    snippet: `Find results for "${query}" on ${s.source}`,
  }));

  const courses = coursePlatforms.map((p, i) => ({
    type: "course",
    id: i,
    title: `Search ${query} courses on ${p.platform}`,
    platform: p.platform,
    level: "All Levels",
    isFree: true,
    snippet: `Browse "${query}" courses and resources on ${p.platform}`,
    url: p.url(q),
  }));

  return {
    query,
    videos,
    articles,
    courses,
    pagination: {
      videosPage: 1,
      articlesPage: 1,
    },
    fallbackMode: true,
  };
};