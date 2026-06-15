import axios from "axios";

// Heuristic keyword expansion maps
const EXPANSION_MAP = {
  react: "React JS beginner tutorial, hooks, functional components, lifecycle, state management",
  javascript: "Modern JavaScript ES6+, async/await, closures, promises, DOM manipulation, OOP",
  python: "Python programming basics, data structures, algorithms, OOP, libraries (pandas, numpy)",
  html: "HTML5 semantic structure, tags, forms, accessibility (a11y), SEO best practices",
  css: "CSS3 layouts, Flexbox, Grid, animations, responsive design, media queries, preprocessors",
  node: "Node.js backend development, Express, REST APIs, asynchronous programming, databases",
  mongodb: "MongoDB NoSQL database, schemas, CRUD operations, indexing, aggregation framework",
  sql: "SQL database queries, joins, indexes, normalization, relational database design",
  docker: "Docker containers, images, Dockerfile, docker-compose, orchestration basics",
  git: "Git version control, branching, merging, pull requests, workflow best practices",
};

// Heuristic difficulty classification
export const classifyDifficultyLocal = (title = "", snippet = "") => {
  const text = (title + " " + snippet).toLowerCase();
  
  const advancedKeywords = [
    "advanced", "expert", "deep dive", "architecture", "optimization", 
    "performance", "security", "internals", "production", "scale", "system design"
  ];
  const beginnerKeywords = [
    "beginner", "intro", "basic", "start", "easy", "fundamental", "getting started",
    "absolute", "for kids", "101", "crash course"
  ];

  if (advancedKeywords.some(kw => text.includes(kw))) {
    return "Advanced";
  }
  if (beginnerKeywords.some(kw => text.includes(kw))) {
    return "Beginner";
  }
  return "Intermediate";
};

// Local fallback engine for AI analytics
const generateLocalAI = (query, videos = [], articles = [], courses = []) => {
  const qLower = query.toLowerCase().trim();

  const greetings = ["hi", "hello", "hey", "how are you", "who are you", "help", "what can you do"];
  if (greetings.some(g => qLower === g || qLower.startsWith(g + " "))) {
    return {
      isChat: true,
      chatReply: "Hello! I am your DeepFocus Learning Assistant. I can help you explain any programming concepts, answer technical questions, or guide your learning path. What would you like to discuss today?"
    };
  }

  if (qLower.includes("react") && qLower.includes("hook")) {
    return {
      isChat: true,
      chatReply: "React Hooks allow you to use state and other React features without writing a class. Some of the most commonly used hooks are:\n\n1. **useState**: Lets you add state to functional components.\n2. **useEffect**: Handles side effects like fetching data, subscriptions, or manual DOM changes.\n3. **useContext**: Lets you subscribe to React context.\n4. **useRef**: Persists values between renders without triggering a re-render.\n\nLet me know if you want me to explain any of these in detail!"
    };
  }

  return {
    isChat: true,
    chatReply: `I am your DeepFocus Learning Assistant. You searched for **"${query}"**.\n\nThis is a great computer science topic. To learn it comprehensively, focus on understanding its foundational principles, core syntax, and practice by building hands-on projects. Let me know if you have any specific programming questions about it!`
  };
};

export const getAIHelper = async (query, videos = [], articles = [], courses = []) => {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  const isGroqActive = GROQ_API_KEY && GROQ_API_KEY !== "undefined" && GROQ_API_KEY !== "";
  const isOpenAiActive = OPENAI_API_KEY && OPENAI_API_KEY !== "undefined" && OPENAI_API_KEY !== "";

  if (!isGroqActive && !isOpenAiActive) {
    console.log("[AIService] No AI Keys found (OpenAI/Groq). Using local heuristic AI engine.");
    return generateLocalAI(query, videos, articles, courses);
  }

  try {
    const prompt = `
You are DeepFocus Learning Assistant, a highly intelligent and friendly educational AI companion.
The user is speaking to you directly in a chat context. Your goal is to converse with them, answer their questions, explain programming concepts, or provide friendly greetings.

User input: "${query}"

Guidelines:
1. Provide a direct, highly descriptive, and clean conversational response to the user's input.
2. If they ask about a topic (like "React Hooks Path"), do not generate a structured list of steps. Instead, write a detailed and well-structured text guide explaining the concept, giving code examples, and describing the learning path in standard text.
3. Keep the tone helpful, professional, and friendly.
4. Set "isChat" to true, and put your full, complete conversational response in "chatReply".
5. Keep "expandedQuery" as an empty string, "learningPath" as an empty array, and "summaries" as an empty array.

Respond ONLY with a valid JSON object matching this schema. Do not include markdown code block syntax (like \`\`\`json).
Schema:
{
  "isChat": true,
  "chatReply": "string (your full conversational explanation, you can use standard markdown format like headers, bullet points, and code blocks for beautiful styling)",
  "expandedQuery": "",
  "learningPath": [],
  "summaries": []
}
`;

    let apiUrl = "https://api.openai.com/v1/chat/completions";
    let apiKey = OPENAI_API_KEY;
    let modelName = "gpt-4o-mini";

    if (isGroqActive) {
      apiUrl = "https://api.groq.com/openai/v1/chat/completions";
      apiKey = GROQ_API_KEY;
      modelName = "llama-3.3-70b-versatile"; // Groq Llama model
      console.log("[AIService] Executing via Groq AI Platform...");
    } else {
      console.log("[AIService] Executing via OpenAI GPT Platform...");
    }

    const response = await axios.post(
      apiUrl,
      {
        model: modelName,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        response_format: { type: "json_object" },
      },
      {
        timeout: 12000,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    const resultText = response?.data?.choices?.[0]?.message?.content;
    const parsedData = JSON.parse(resultText);

    return {
      isChat: parsedData.isChat !== undefined ? parsedData.isChat : true,
      chatReply: parsedData.chatReply || "",
      expandedQuery: parsedData.expandedQuery || "",
      learningPath: parsedData.learningPath || [],
      summaries: parsedData.summaries || [],
    };

  } catch (error) {
    console.error(`[AIService] AI Engine API call failed (${error.message}), falling back to local engine.`);
    return generateLocalAI(query, videos, articles, courses);
  }
};



