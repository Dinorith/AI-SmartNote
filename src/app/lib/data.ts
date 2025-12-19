export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  summary: string;
  keywords: string[];
  category: string;
  createdDate: string;
  updatedDate?: string;
  similarNoteIds: string[];
  isFavorited: boolean;
  isArchived: boolean;
  flashcards?: Flashcard[];
}

const STORAGE_KEY = 'smartnote_notes';

// Cleanup old default notes from localStorage (IDs 1-10 were sample data)
const cleanupOldDefaults = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        // Filter out old default notes (they had IDs "1" through "10")
        const oldDefaultIds = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
        const filtered = parsed.filter(note => !oldDefaultIds.has(note.id));
        
        // Only update if we actually removed something
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
        }
      }
    }
  } catch (error) {
    console.error('Error cleaning up old defaults:', error);
  }
};

// Run cleanup on module load
cleanupOldDefaults();

export const categories = [
  "Web Development",
  "Backend Development",
  "Data Science",
  "Design",
  "Project Management",
  "Business",
  "Health & Wellness",
  "Education",
  "Technology",
  "Food & Beverage",
  "History",
  "Global Economy",
  "Personal Notes",
  "Other"
];

export const categoryColors: Record<string, string> = {
  "Web Development": "bg-blue-100 text-blue-700",
  "Backend Development": "bg-green-100 text-green-700",
  "Data Science": "bg-purple-100 text-purple-700",
  "Design": "bg-pink-100 text-pink-700",
  "Project Management": "bg-amber-100 text-amber-700",
  "Business": "bg-red-100 text-red-700",
  "Health & Wellness": "bg-emerald-100 text-emerald-700",
  "Education": "bg-indigo-100 text-indigo-700",
  "Technology": "bg-cyan-100 text-cyan-700",
  "Food & Beverage": "bg-yellow-100 text-yellow-700",
  "History": "bg-slate-100 text-slate-700",
  "Global Economy": "bg-rose-100 text-rose-700",
  "Personal Notes": "bg-orange-100 text-orange-700",
  "Other": "bg-gray-100 text-gray-700"
};

export const generateAISummary = (content: string): string => {
  // Professional AI Summarization: Extract main ideas (20-30% of original length)
  
  const sentences = content
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 10);
  
  if (sentences.length === 0) return `Overview: ${content.substring(0, 80)}`;
  
  const contentLength = content.split(/\s+/).length;
  const targetLength = Math.floor(contentLength * 0.35); // Target 35% of original for longer summaries
  
  // Score sentences by importance (main idea indicators)
  const scoredSentences: Array<{sentence: string, score: number, index: number}> = [];
  
  const importanceKeywords = [
    'main', 'key', 'important', 'significant', 'critical', 'essential', 'primary',
    'conclude', 'summary', 'overall', 'result', 'impact', 'effect', 'outcome',
    'therefore', 'thus', 'ultimately', 'importantly', 'notably', 'specifically',
    'in summary', 'in conclusion', 'leading', 'development', 'change', 'innovation'
  ];
  
  const minorDetailKeywords = [
    'for example', 'such as', 'like', 'instance', 'specifically', 'e.g', 'i.e',
    'also', 'furthermore', 'additionally', 'moreover', 'however', 'but', 'although',
    'indeed', 'while', 'though', 'perhaps', 'maybe', 'probably', 'possibly'
  ];
  
  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const sentenceLower = sentence.toLowerCase();
    const wordCount = sentence.split(/\s+/).length;
    let score = 0;
    
    // Position scoring: first few and last few sentences are usually important
    if (i < 2) score += 5; // Opening sentences
    if (i >= sentences.length - 2) score += 4; // Closing sentences
    
    // Keyword scoring: main idea indicators
    for (const keyword of importanceKeywords) {
      if (sentenceLower.includes(keyword)) {
        score += 3;
      }
    }
    
    // Penalize sentences with minor details
    for (const keyword of minorDetailKeywords) {
      if (sentenceLower.includes(keyword)) {
        score -= 2;
      }
    }
    
    // Length preference: medium-length sentences tend to have main ideas
    if (wordCount >= 8 && wordCount <= 25) {
      score += 2;
    }
    
    // Check for key numbers/dates/proper nouns (often indicate main content)
    if (/\d{3,4}|[A-Z][a-z]+\s+[A-Z][a-z]+/.test(sentence)) {
      score += 1;
    }
    
    // Avoid repetition penalty: if similar to previous sentence, lower score
    if (i > 0) {
      const prevSentence = sentences[i - 1].toLowerCase();
      const similarity = sentenceLower.split(/\s+/).filter(w => 
        prevSentence.includes(w) && w.length > 4
      ).length;
      if (similarity > 5) {
        score -= 4; // Penalize repetitive sentences
      }
    }
    
    scoredSentences.push({sentence, score, index: i});
  }
  
  // Select top sentences that maintain logical flow
  const selectedIndices = new Set<number>();
  const sortedByScore = [...scoredSentences].sort((a, b) => b.score - a.score);
  
  let summaryLength = 0;
  for (const {index, sentence} of sortedByScore) {
    if (selectedIndices.has(index)) continue;
    
    const sentenceLength = sentence.split(/\s+/).length;
    if (summaryLength + sentenceLength <= targetLength * 1.2) { // Allow 20% overage
      selectedIndices.add(index);
      summaryLength += sentenceLength;
    }
    
    if (selectedIndices.size >= 5) break; // Max 5 sentences
  }
  
  // Reconstruct summary in original order
  const summaryLines = scoredSentences
    .filter(({index}) => selectedIndices.has(index))
    .sort((a, b) => a.index - b.index) // Maintain logical order
    .map(({sentence}) => sentence);
  
  // If we have too few sentences, add more meaningful ones
  if (summaryLines.length < 2) {
    const additionalSentences = scoredSentences
      .filter(({index}) => !selectedIndices.has(index))
      .slice(0, 5 - summaryLines.length);
    
    summaryLines.push(...additionalSentences
      .sort((a, b) => a.index - b.index)
      .map(({sentence}) => sentence));
  }
  
  // Build final summary
  let summary = summaryLines
    .map(s => {
      const trimmed = s.trim();
      // Remove leading articles and lowercase for better flow between sentences
      const cleaned = trimmed.replace(/^(The|A|An|This|That)\s+/i, '');
      return capitalizeFirst(cleaned);
    })
    .filter(s => s.length > 10)
    .join('. ');
  
  // Cleanup extra spaces
  summary = summary.replace(/\s+/g, ' ').trim();
  
  // Ensure proper ending
  if (!summary.endsWith('.') && !summary.endsWith('!') && !summary.endsWith('?')) {
    summary += '.';
  }
  
  // Fallback if summary is empty
  if (summary.length < 30) {
    const fallback = sentences
      .slice(0, 3)
      .map(s => capitalizeFirst(s))
      .join('. ');
    return (fallback + '.').substring(0, 400);
  }
  
  return summary;
};

// Helper function to capitalize first letter
const capitalizeFirst = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const generateKeywords = (content: string): string[] => {
  // Enhanced keyword extraction: Multi-word phrases + weighted frequency
  
  const contentLower = content.toLowerCase();
  
  // Extract single words and count frequency
  const words = contentLower
    .match(/\b[a-z]{4,}\b/g) || [];
  
  // Stopwords to exclude
  const stops = new Set([
    'that', 'this', 'with', 'from', 'have', 'been', 'were', 'their', 'which', 'about',
    'would', 'could', 'should', 'other', 'more', 'just', 'only', 'some', 'also', 'very',
    'into', 'where', 'there', 'when', 'what', 'them', 'your', 'than', 'more', 'such',
    'make', 'made', 'does', 'done', 'being', 'them', 'himself', 'include', 'important',
    'different', 'really', 'well', 'even', 'much', 'same', 'many', 'most', 'after', 'before',
    'because', 'through', 'during', 'between', 'among', 'within', 'while', 'these', 'those'
  ]);
  
  // Count word frequencies
  const wordFreq: Record<string, number> = {};
  for (const word of words) {
    if (!stops.has(word)) {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    }
  }
  
  // Extract multi-word phrases (2-3 words, must appear together)
  const phrases: Record<string, number> = {};
  
  // Look for noun phrases with adjectives/verbs
  const twoWordPattern = /\b([a-z]{4,})\s+([a-z]{4,})\b/g;
  let match;
  while ((match = twoWordPattern.exec(contentLower)) !== null) {
    const word1 = match[1];
    const word2 = match[2];
    
    // Include phrases that aren't just stopwords
    if (!stops.has(word1) && !stops.has(word2)) {
      const phrase = `${word1} ${word2}`;
      phrases[phrase] = (phrases[phrase] || 0) + 1;
    }
  }
  
  // Combine single words and phrases with weighted scoring
  const combined: Array<[string, number]> = [];
  
  // Add single words with weight based on frequency
  Object.entries(wordFreq).forEach(([word, freq]) => {
    const weight = word.length > 10 ? freq * 1.8 : freq * 1.2;
    combined.push([word, weight]);
  });
  
  // Add multi-word phrases with higher weight (they're more specific)
  Object.entries(phrases).forEach(([phrase, freq]) => {
    // Only include phrases that appear at least twice or are highly relevant
    if (freq >= 2) {
      const weight = freq * 2.5; // 2.5x boost for multi-word phrases
      combined.push([phrase, weight]);
    } else if (freq === 1 && phrase.split(/\s+/).some(w => wordFreq[w] > 3)) {
      // Include single-occurrence phrases if component word is frequent
      const weight = freq * 2.0;
      combined.push([phrase, weight]);
    }
  });
  
  // Sort by weight, then by length (prefer longer terms)
  const sorted = combined
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return b[0].length - a[0].length;
    })
    .slice(0, 8); // Get top 8 candidates
  
  // Return top 5 keywords
  const topKeywords = sorted.slice(0, 5).map(([keyword]) => keyword);
  
  return topKeywords.length > 0 
    ? topKeywords 
    : Object.entries(wordFreq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([word]) => word);
};

export const predictCategory = (content: string, keywords: string[]): string => {
  // Multi-disciplinary category prediction with enhanced weighted scoring
  
  const text = (content + ' ' + keywords.join(' ')).toLowerCase();
  const contentLength = content.split(/\s+/).length;
  
  // Define keywords for each category
  const categoryKeywords: Record<string, string[]> = {
    "Web Development": [
      'react', 'vue', 'angular', 'css', 'html', 'javascript', 'frontend', 'typescript', 'responsive', 'layout', 'component', 'jsx', 'styled', 'web', 'browser', 'dom', 'bootstrap', 'tailwind', 'webpack', 'vite', 'babel', 'node.js', 'npm', 'yarn', 'build', 'compile', 'sass', 'less', 'postcss', 'rollup', 'parcel', 'next.js', 'nuxt', 'gatsby', 'svelte', 'ember', 'backbone', 'jquery', 'server-side rendering', 'ssr', 'static site generation', 'ssg', 'prerendering', 'hydration', 'performance', 'seo', 'meta tags', 'open graph', 'pagination', 'infinite scroll', 'lazy loading', 'image optimization', 'code splitting', 'tree shaking', 'minification', 'compression', 'gzip', 'brotli', 'cdn', 'edge network', 'web worker', 'service worker', 'pwa', 'progressive web app', 'offline', 'cache', 'local storage', 'session storage', 'indexed db', 'webgl', 'canvas', 'svg', 'viewport', 'mobile first', 'a11y', 'wcag', 'aria', 'semantic html', 'seo optimization'
    ],
    "Backend Development": [
      'node', 'api', 'backend', 'server', 'database', 'sql', 'rest', 'http', 'endpoint', 'microservice', 'infrastructure', 'deployment', 'express', 'django', 'flask', 'fastapi', 'spring', 'java', 'python', 'golang', 'rust', 'c#', 'dotnet', 'php', 'laravel', 'symfony', 'rails', 'ruby', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'graphql', 'grpc', 'websocket', 'tcp', 'socket', 'authentication', 'authorization', 'middleware', 'routing', 'middleware stack', 'controller', 'service', 'repository', 'orm', 'query builder', 'migration', 'seeding', 'transaction', 'constraint', 'foreign key', 'join', 'aggregate', 'index', 'partition', 'replication', 'sharding', 'load balancing', 'rate limiting', 'throttling', 'caching strategy', 'session management', 'jwt token', 'oauth2', 'saml', 'error handling', 'logging', 'monitoring', 'health check', 'graceful shutdown', 'process management', 'pm2', 'supervisor', 'systemd', 'docker compose', 'kubernetes', 'helm', 'istio'
    ],
    "Data Science": [
      'machine learning', 'data', 'neural', 'ai', 'python', 'analytics', 'model', 'prediction', 'algorithm', 'dataset', 'visualization', 'statistic', 'regression', 'classification', 'clustering', 'deep learning', 'tensorflow', 'pytorch', 'sklearn', 'pandas', 'numpy', 'scipy', 'matplotlib', 'plotly', 'seaborn', 'jupyter', 'notebook', 'data science', 'big data', 'hadoop', 'spark', 'nlp', 'natural language processing', 'computer vision', 'feature', 'feature engineering', 'feature selection', 'training', 'testing', 'validation', 'accuracy', 'precision', 'recall', 'f1', 'confusion matrix', 'roc curve', 'auc', 'cross validation', 'k-fold', 'hyperparameter', 'grid search', 'random search', 'optimization', 'ensemble', 'xgboost', 'gradient boosting', 'random forest', 'decision tree', 'neural network', 'convolutional neural network', 'cnn', 'recurrent neural network', 'rnn', 'lstm', 'gru', 'transformer', 'bert', 'gpt', 'attention mechanism', 'embedding', 'word2vec', 'glove', 'sentiment analysis', 'text classification', 'named entity recognition', 'ner', 'machine translation', 'image recognition', 'object detection', 'semantic segmentation', 'generative model', 'gan', 'vae', 'diffusion model', 'reinforcement learning', 'supervised learning', 'unsupervised learning', 'semi-supervised learning'
    ],
    "Design": [
      'design', 'ux', 'ui', 'user', 'interface', 'experience', 'color', 'typography', 'wireframe', 'prototype', 'accessibility', 'visual', 'layout', 'aesthetic', 'figma', 'sketch', 'adobe', 'photoshop', 'illustrator', 'xd', 'invision', 'mockup', 'usability', 'user research', 'persona', 'journey map', 'user flow', 'interaction', 'animation', 'responsive', 'grid', 'spacing', 'contrast', 'hierarchy', 'consistency', 'brand', 'icon', 'illustration', 'button', 'form', 'navigation', 'component library', 'design system', 'css', 'shadow', 'border', 'rounded', 'gradient', 'whitespace', 'golden ratio', 'symmetry', 'emphasis', 'balance', 'scale', 'proportion', 'gestalt principles', 'color theory', 'hue', 'saturation', 'brightness', 'palette', 'contrast ratio', 'wcag compliance', 'sans serif', 'serif', 'font weight', 'line height', 'kerning', 'leading', 'interaction design', 'microinteraction', 'transition', 'easing', 'feedback', 'affordance', 'signifier', 'error state', 'loading state', 'empty state', 'success state', 'dark mode', 'light mode', 'theme', 'variant', 'state management', 'compound component', 'headless component', 'design token', 'tailwind', 'storybook'
    ],
    "Project Management": [
      'agile', 'scrum', 'kanban', 'project', 'sprint', 'workflow', 'team', 'deadline', 'milestone', 'process', 'management', 'task', 'planning', 'waterfall', 'lean', 'backlog', 'product backlog', 'sprint backlog', 'user story', 'acceptance criteria', 'definition of done', 'burndown', 'burnup', 'velocity', 'retrospective', 'standup', 'daily standup', 'sprint review', 'sprint planning', 'grooming', 'refinement', 'estimation', 'story point', 'planning poker', 'sizing', 'jira', 'asana', 'trello', 'monday', 'notion', 'confluence', 'timeline', 'gantt', 'resource', 'allocation', 'capacity planning', 'stakeholder', 'communication', 'documentation', 'knowledge transfer', 'onboarding', 'offboarding', 'risk', 'risk assessment', 'contingency', 'scope', 'scope creep', 'change management', 'budget', 'cost estimation', 'cost control', 'quality', 'quality assurance', 'testing', 'bug tracking', 'defect', 'delivery', 'release', 'deployment', 'rollout', 'rollback', 'iteration', 'continuous improvement', 'lessons learned', 'post mortem', 'root cause analysis'
    ],
    "Business": [
      'sales', 'marketing', 'revenue', 'profit', 'business', 'strategy', 'customer', 'brand', 'market', 'growth', 'roi', 'entrepreneur', 'investment', 'finance', 'accounting', 'budget', 'cost', 'price', 'demand', 'supply', 'consumer', 'retail', 'wholesale', 'b2b', 'b2c', 'startup', 'venture', 'fundraising', 'pitch', 'valuation', 'equity', 'debt', 'loan', 'mortgage', 'insurance', 'portfolio', 'stock', 'bond', 'dividend', 'earnings', 'quarterly', 'annual', 'fiscal', 'cash flow', 'balance sheet', 'income statement', 'competitive', 'monopoly', 'partnership', 'merger', 'acquisition', 'ipo', 'corporate', 'swot', 'pestle', 'competitor analysis', 'market segmentation', 'target market', 'value proposition', 'unique selling point', 'usp', 'marketing mix', 'four p\'s', 'product', 'place', 'distribution', 'promotion', 'advertising', 'social media marketing', 'content marketing', 'seo', 'sem', 'email marketing', 'conversion rate', 'funnel', 'customer acquisition', 'customer retention', 'lifetime value', 'churn rate', 'net promoter score', 'nps', 'customer satisfaction', 'csat', 'employee engagement', 'company culture', 'organizational structure', 'chain of command', 'delegation', 'leadership', 'vision', 'mission', 'values'
    ],
    "Global Economy": [
      'global', 'economy', 'international', 'trade', 'commodity', 'commerce', 'export', 'import', 'tariff', 'customs', 'supply chain', 'logistics', 'shipping', 'freight', 'market', 'economic', 'gdp', 'financial', 'inflation', 'deflation', 'currency', 'exchange', 'global trade', 'commerce', 'nation', 'country', 'worldwide', 'cross-border', 'goods', 'services', 'industry', 'manufacturing', 'production', 'factory', 'outsourcing', 'offshoring', 'nearshoring', 'trade agreement', 'wto', 'nafta', 'usmca', 'eu', 'brexit', 'sanctions', 'embargo', 'free trade', 'protectionism', 'dumping', 'intellectual property', 'patent', 'trademark', 'copyright', 'licensing', 'fdi', 'foreign direct investment', 'investment policy', 'emerging market', 'developed market', 'developing country', 'gdp growth', 'gni', 'per capita income', 'purchasing power parity', 'ppp', 'debt crisis', 'currency crisis', 'financial crisis', 'recession', 'depression', 'commodity price', 'oil price', 'gold price', 'agriculture', 'manufacturing', 'services', 'technology sector', 'finance sector'
    ],
    "Food & Beverage": [
      'food', 'beverage', 'coffee', 'tea', 'recipe', 'cooking', 'restaurant', 'cuisine', 'ingredient', 'nutrition', 'diet', 'meal', 'drink', 'taste', 'flavor', 'seasoning', 'portion', 'catering', 'kitchen', 'chef', 'culinary', 'gastronomic', 'harvest', 'crop', 'plantation', 'agriculture', 'fermentation', 'roasting', 'brewing', 'bean', 'grain', 'spice', 'herb', 'organic', 'farm', 'producer', 'roaster', 'distillery', 'winery', 'distill', 'blend', 'flavor profile', 'aromatic', 'bitter', 'sweet', 'sour', 'umami', 'savory', 'presentation', 'plating', 'garnish', 'texture', 'mouthfeel', 'pairing', 'wine pairing', 'food pairing', 'nutrition facts', 'calorie', 'macronutrient', 'micronutrient', 'vitamin', 'mineral', 'protein', 'carbohydrate', 'fat', 'fiber', 'allergen', 'gluten free', 'dairy free', 'vegan', 'vegetarian', 'keto', 'paleo', 'low carb', 'low fat', 'high protein', 'sustainable', 'fair trade', 'locally sourced', 'seasonal', 'pesticide', 'gmo free', 'artisanal', 'craft', 'premium', 'luxury', 'fast food', 'quick service', 'full service', 'fine dining', 'casual dining', 'food truck', 'food hall', 'delivery', 'takeout'
    ],
    "History": [
      'history', 'historical', 'past', 'ancient', 'medieval', 'century', 'decade', 'war', 'peace', 'civilization', 'heritage', 'legacy', 'ancestor', 'narrative', 'chronicle', 'memoir', 'biography', 'legend', 'mythology', 'folklore', 'archive', 'document', 'artifact', 'relic', 'monument', 'historical event', 'historical figure', 'dynasty', 'empire', 'kingdom', 'reign', 'conquest', 'colonization', 'revolution', 'independence', 'sovereignty', 'treaty', 'alliance', 'conflict', 'battle', 'siege', 'invasion', 'migration', 'trade route', 'cultural exchange', 'renaissance', 'enlightenment', 'industrial revolution', 'victorian', 'edwardian', 'roaring twenties', 'depression era', 'post-war', 'cold war', 'space age', 'digital age', 'cultural movement', 'art movement', 'philosophical school', 'intellectual tradition', 'historical period', 'epoch', 'era', 'age'
    ],
    "Health & Wellness": [
      'health', 'wellness', 'fitness', 'exercise', 'medical', 'disease', 'nutrition', 'diet', 'therapy', 'mental', 'holistic', 'resilience', 'recovery', 'sleep', 'immune', 'metabolic', 'micronutrients', 'blood sugar', 'weight', 'sport', 'yoga', 'meditation', 'lifestyle', 'cardiovascular', 'physical', 'mental health', 'depression', 'anxiety', 'stress', 'muscle', 'bone', 'heart', 'brain', 'organ', 'syndrome', 'disorder', 'treatment', 'diagnosis', 'symptom', 'cure', 'rehabilitation', 'pharmaceutical', 'vitamin', 'mineral', 'protein', 'carbohydrate', 'fat', 'calorie', 'hydration', 'water', 'stretching', 'running', 'walking', 'swimming', 'cycling', 'training', 'stamina', 'endurance', 'strength', 'flexibility', 'wellbeing', 'self-care', 'mindfulness', 'breathing', 'relax', 'calm', 'energy', 'preventive care', 'checkup', 'screening', 'vaccination', 'immunization', 'infection', 'contagious', 'incubation period', 'infection control', 'hygiene', 'sanitation', 'sleep quality', 'sleep cycle', 'rem sleep', 'deep sleep', 'insomnia', 'sleep apnea', 'circadian rhythm', 'hormone', 'cortisol', 'melatonin', 'dopamine', 'serotonin', 'metabolism', 'metabolic rate', 'calorie burn', 'nutrition label', 'serving size', 'daily value', 'recommended allowance', 'supplementation', 'supplement', 'herbal remedy', 'alternative medicine', 'acupuncture', 'chiropractic', 'massage', 'physical therapy', 'occupational therapy', 'speech therapy'
    ],
    "Education": [
      'education', 'learning', 'school', 'course', 'university', 'college', 'student', 'teacher', 'professor', 'instructor', 'study', 'academic', 'lesson', 'science', 'biology', 'ecology', 'chemistry', 'physics', 'botany', 'zoology', 'organism', 'species', 'habitat', 'ecosystem', 'fungi', 'bacteria', 'microorganism', 'cell', 'tissue', 'organ', 'genetic', 'genetics', 'dna', 'rna', 'protein', 'enzyme', 'photosynthesis', 'symbiotic', 'symbiosis', 'predator', 'prey', 'food chain', 'food web', 'biodiversity', 'conservation', 'endangered species', 'extinction', 'evolution', 'natural selection', 'adaptation', 'mutation', 'nature', 'research', 'experiment', 'hypothesis', 'observation', 'theory', 'concept', 'principle', 'law', 'method', 'scientific method', 'empirical', 'peer review', 'technique', 'skill', 'training', 'workshop', 'seminar', 'lecture', 'tutorial', 'guide', 'manual', 'textbook', 'curriculum', 'syllabus', 'exam', 'test', 'quiz', 'assignment', 'project', 'thesis', 'dissertation', 'research paper', 'journal', 'publication', 'article', 'book', 'chapter', 'explanation', 'definition', 'example', 'case study', 'analysis', 'review', 'critique', 'assessment', 'evaluation', 'grading', 'scoring', 'rubric', 'feedback', 'improvement', 'development', 'mathematics', 'algebra', 'geometry', 'calculus', 'statistics', 'probability', 'literature', 'history', 'geography', 'language', 'foreign language', 'english', 'spanish', 'french', 'german', 'chinese', 'grammar', 'vocabulary', 'composition', 'critical thinking', 'problem solving', 'analytical', 'quantitative', 'qualitative', 'stem', 'liberal arts'
    ],
    "Technology": [
      'technology', 'software', 'hardware', 'system', 'computer', 'digital', 'cloud', 'network', 'security', 'it', 'cyber', 'tech', 'innovation', 'artificial intelligence', 'ai', 'machine', 'robot', 'robotics', 'automation', 'iot', 'internet of things', 'smart device', 'smart home', 'blockchain', 'cryptocurrency', 'bitcoin', 'ethereum', 'smart contract', 'defi', 'decentralized finance', 'nft', 'non-fungible token', 'virtual reality', 'vr', 'augmented reality', 'ar', 'extended reality', 'xr', 'metaverse', 'web3', 'web 3.0', 'saas', 'software as a service', 'paas', 'platform as a service', 'iaas', 'infrastructure as a service', 'serverless', 'function as a service', 'faas', 'docker', 'containerization', 'kubernetes', 'k8s', 'container', 'microservices', 'api', 'rest api', 'web service', 'integration', 'data center', 'cdn', 'content delivery network', 'load balancer', 'firewall', 'vpn', 'virtual private network', 'encryption', 'decryption', 'hash', 'cryptography', 'ssl', 'tls', 'certificate', 'authentication', 'multifactor authentication', 'mfa', 'oauth', 'oauth2', 'jwt', 'token', 'session', 'cookie', 'cache', 'redis', 'memcached', 'optimization', 'performance', 'scalability', 'reliability', 'availability', 'monitoring', 'observability', 'logging', 'debugging', 'profiling', 'testing', 'unit test', 'integration test', 'end-to-end test', 'ci/cd', 'continuous integration', 'continuous deployment', 'git', 'version control', 'devops', 'infrastructure as code', 'iac', 'terraform', 'ansible', 'puppet', 'chef', 'agile development'
    ],
    "Personal Notes": [
      'personal', 'thoughts', 'feelings', 'diary', 'reflection', 'journal', 'memory', 'experience', 'story', 'moment', 'day', 'life', 'event', 'idea', 'note', 'reminder', 'todo', 'goal', 'dream', 'aspiration', 'motivation', 'inspiration', 'quote', 'poem', 'creative', 'writing', 'sketch', 'brainstorm', 'thought', 'feeling', 'emotion', 'mood', 'observation', 'insight', 'lesson', 'learned', 'mistake', 'success', 'failure', 'challenge', 'problem', 'solution', 'question', 'answer', 'realization', 'breakthrough', 'epiphany', 'gratitude', 'appreciation', 'love', 'friendship', 'family', 'relationship', 'connection', 'personal growth', 'self-discovery', 'self-improvement', 'habit', 'routine', 'schedule', 'priority', 'value', 'belief', 'principle', 'philosophy', 'perspective', 'viewpoint', 'opinion', 'advice', 'tip', 'trick', 'hack', 'life hack', 'productivity', 'time management', 'procrastination', 'motivation', 'confidence', 'self-esteem', 'imposter syndrome', 'fear', 'worry', 'excitement', 'joy', 'sadness', 'anger', 'frustration', 'disappointment', 'regret', 'hope', 'optimism', 'pessimism', 'gratitude list', 'bucket list', 'vision board', 'affirmation', 'mantra', 'meditation log', 'workout log', 'reading list', 'movie review', 'book review', 'travel log', 'adventure', 'exploration', 'discovery'
    ],
  };
  
  // Calculate weighted scores for each category
  const categoryScores: Record<string, number> = {};
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    let score = 0;
    let matchCount = 0;
    
    for (const keyword of keywords) {
      const keywordLower = keyword.toLowerCase();
      // Count occurrences using regex word boundaries
      const matches = (text.match(new RegExp(`\\b${keywordLower}\\b`, 'g')) || []);
      const occurrences = matches.length;
      
      if (occurrences > 0) {
        matchCount++;
        
        // Enhanced weighting: longer and more frequent keywords score higher
        const lengthWeight = keywordLower.length > 10 ? 2.5 : 
                           keywordLower.length > 6 ? 1.8 : 1;
        
        // Frequency bonus with diminishing returns
        const frequencyBonus = occurrences > 1 ? Math.min(occurrences * 0.7, 3) : 0;
        
        // Relevance ratio: how much of content is about this topic
        const relevanceRatio = occurrences / Math.max(contentLength / 100, 1);
        
        score += (lengthWeight + frequencyBonus) * (1 + relevanceRatio * 0.3);
      }
    }
    
    // Strong boost for categories with multiple keyword matches
    if (matchCount >= 3) {
      score *= 1.5;
    }
    
    categoryScores[category] = score;
  }
  
  // Find best category
  let bestCategory = 'General';
  let bestScore = 0;
  
  for (const [category, score] of Object.entries(categoryScores)) {
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }
  
  return bestScore > 0 ? bestCategory : 'General';
};

export const generateFlashcards = (content: string, title: string = ''): Flashcard[] => {
  /**
   * IMPROVED COMPREHENSION-BASED FLASHCARD GENERATION
   * Generates exactly 3 flashcards per note:
   * 1. Main Topic - Extract the primary subject/title concept (relates to title if provided)
   * 2. Purpose - Determine WHY the text was written (explain, inform, describe, etc)
   * 3. Conclusion - Extract the final message, result, or key takeaway
   */

  if (!content || content.length < 50) return [];

  // Extract all sentences
  const allSentences = content
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  // Filter to meaningful sentences (min 20 chars, 4+ words)
  const sentences = allSentences
    .filter(s => s.length > 20 && s.split(/\s+/).length >= 4);

  if (sentences.length === 0) return [];

  const flashcards: Flashcard[] = [];

  // Extract keywords for Main Topic matching
  const keywords = generateKeywords(content);

  // Refine answer by removing filler phrases and making it clearer
  const refineAnswer = (text: string): string => {
    let refined = text.trim();
    
    // Remove common filler phrases at the beginning
    refined = refined.replace(/^(This text|This note|This passage|The text|The passage|The note|It is|It's)\s+/i, '');
    
    // Clean up extra spaces
    refined = refined.replace(/\s+/g, ' ').trim();
    
    // Capitalize first letter
    refined = refined.charAt(0).toUpperCase() + refined.slice(1);
    
    return refined;
  };

  const truncateAnswer = (answer: string, maxLength: number = 250): string => {
    // First refine the answer
    let refined = refineAnswer(answer);
    
    if (refined.length <= maxLength) return refined;
    
    let truncated = refined.substring(0, maxLength).trim();
    
    // Find the last complete sentence or clause
    const lastPeriod = truncated.lastIndexOf('.');
    const lastQuestion = truncated.lastIndexOf('?');
    const lastComma = truncated.lastIndexOf(',');
    const lastExclamation = truncated.lastIndexOf('!');
    
    // Prefer period/question/exclamation over comma
    let lastPunctuation = Math.max(lastPeriod, lastQuestion, lastExclamation);
    
    if (lastPunctuation > maxLength * 0.5) {
      truncated = truncated.substring(0, lastPunctuation + 1);
    } else if (lastComma > maxLength * 0.6) {
      truncated = truncated.substring(0, lastComma);
      if (!truncated.match(/[.!?]$/)) {
        truncated += '.';
      }
    } else {
      const lastSpace = truncated.lastIndexOf(' ');
      if (lastSpace > maxLength * 0.6) {
        truncated = truncated.substring(0, lastSpace);
      }
      if (!truncated.match(/[.!?]$/)) {
        truncated += '.';
      }
    }
    
    return truncated;
  };

  // Find best sentence from a list based on quality metrics
  const findBestSentence = (sentenceList: string[], minLength: number = 30): string => {
    if (sentenceList.length === 0) return '';
    
    // Score sentences based on quality metrics
    const scored = sentenceList
      .filter(s => s.length >= minLength)
      .map(sentence => {
        let score = 0;
        
        // Sentence length score (not too short, not too long)
        const words = sentence.split(/\s+/).length;
        if (words >= 10 && words <= 30) score += 3;
        else if (words >= 8 && words <= 35) score += 2;
        else if (words >= 6) score += 1;
        
        // Content density (fewer articles, more nouns/verbs)
        const contentWords = sentence.match(/\b(the|a|an|is|are|was|were|be|been)\b/gi) || [];
        score += Math.max(0, 3 - (contentWords.length / 2));
        
        // Avoid vague pronouns at start
        if (!sentence.match(/^(it|they|these|those|this|that)\s/i)) score += 1;
        
        return { sentence, score };
      })
      .sort((a, b) => b.score - a.score);
    
    return scored.length > 0 ? scored[0].sentence : sentenceList[0];
  };

  // ============================================
  // FLASHCARD 1: MAIN TOPIC (Extract Subject / Title Concept)
  // ============================================
  let topicAnswer = '';
  
  const topicCandidates: string[] = [];
  
  // Priority 1: Find sentences that relate to the title (if provided)
  if (title) {
    const titleWords = title.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    for (const sentence of sentences.slice(0, 5)) {
      const lower = sentence.toLowerCase();
      const matchCount = titleWords.filter(w => lower.includes(w)).length;
      // Include if sentence mentions at least 1 title word or half of title words
      if (matchCount >= Math.max(1, titleWords.length / 2)) {
        topicCandidates.push(sentence);
      }
    }
  }
  
  // Priority 2: Sentences with top keywords
  if (keywords.length > 0 && topicCandidates.length < 2) {
    for (const sentence of sentences.slice(0, 4)) {
      const lower = sentence.toLowerCase();
      if (keywords.slice(0, 2).some(kw => lower.includes(kw.toLowerCase()))) {
        topicCandidates.unshift(sentence); // Add to front
      }
    }
  }
  
  // Priority 3: Opening sentences as fallback
  if (topicCandidates.length === 0) {
    if (sentences.length > 0) topicCandidates.push(sentences[0]);
    if (sentences.length > 1) topicCandidates.push(sentences[1]);
  }
  
  topicAnswer = findBestSentence(topicCandidates, 20);

  if (topicAnswer && topicAnswer.length > 20) {
    flashcards.push({
      id: 'fc-main-topic-' + Math.random().toString(36).substr(2, 9),
      question: 'What is the main topic or subject of this text?',
      answer: truncateAnswer(topicAnswer, 300) // Allow longer answers for better context
    });
  }

  // ============================================
  // FLASHCARD 2: PURPOSE (Determine Intent)
  // ============================================
  let purposeAnswer = '';
  
  const purposeIndicators = [
    'purpose', 'aim', 'goal', 'intended', 'design', 'create', 'build',
    'help', 'show', 'explain', 'demonstrate', 'describe', 'compare',
    'contrast', 'analyze', 'examine', 'investigate', 'explore',
    'understand', 'learn', 'discover', 'improve', 'achieve', 'solve',
    'address', 'enable', 'facilitate', 'establish', 'develop', 'discuss',
    'present', 'outline', 'provide', 'offer', 'give', 'show how'
  ];
  
  const purposeCandidates: string[] = [];
  
  // Find sentences with strong purpose indicators
  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();
    const matchCount = purposeIndicators.filter(indicator => lower.includes(indicator)).length;
    
    if (matchCount > 0 && sentence.length > 40) {
      purposeCandidates.push(sentence);
    }
  }
  
  // If found explicit purpose, use best one
  if (purposeCandidates.length > 0) {
    purposeAnswer = findBestSentence(purposeCandidates, 40);
  } else {
    // Fallback: Use second and third sentences (often explain purpose)
    if (sentences.length > 1) {
      purposeCandidates.push(sentences[1]);
    }
    if (sentences.length > 2) {
      purposeCandidates.push(sentences[2]);
    }
    if (sentences.length > 3 && sentences.length <= 5) {
      purposeCandidates.push(sentences[Math.floor(sentences.length / 2)]);
    }
    
    purposeAnswer = findBestSentence(purposeCandidates, 30);
  }

  if (purposeAnswer && purposeAnswer.length > 30) {
    flashcards.push({
      id: 'fc-purpose-' + Math.random().toString(36).substr(2, 9),
      question: 'What is the purpose of this text or why was it written?',
      answer: truncateAnswer(purposeAnswer, 320) // Allow longer answers
    });
  }

  // ============================================
  // FLASHCARD 3: CONCLUSION / KEY TAKEAWAY
  // ============================================
  let conclusionAnswer = '';
  
  const conclusionIndicators = [
    'conclude', 'conclusion', 'summary', 'overall', 'therefore', 'thus',
    'ultimately', 'finally', 'as a result', 'result', 'outcome', 'consequence',
    'benefit', 'advantage', 'impact', 'effect', 'key takeaway', 'main point',
    'important', 'essential', 'crucial', 'significant', 'ultimately means',
    'shows that', 'reveals that', 'demonstrates that', 'proves that',
    'leads to', 'results in', 'creates', 'produces', 'means', 'implies'
  ];
  
  const conclusionCandidates: string[] = [];
  
  // Search from end of content backwards for conclusion
  for (let i = sentences.length - 1; i >= Math.max(0, sentences.length - 6); i--) {
    const sentence = sentences[i];
    const lower = sentence.toLowerCase();
    
    const matchCount = conclusionIndicators.filter(ind => lower.includes(ind)).length;
    
    if (matchCount > 0 && sentence.length > 35) {
      conclusionCandidates.unshift(sentence); // Add to front for priority
    }
  }
  
  // If found explicit conclusion indicators, use best one
  if (conclusionCandidates.length > 0) {
    conclusionAnswer = findBestSentence(conclusionCandidates, 35);
  } else {
    // Fallback: Last 2-3 sentences usually contain conclusion
    if (sentences.length >= 3) {
      conclusionCandidates.push(...sentences.slice(-3));
    } else {
      conclusionCandidates.push(...sentences.slice(-2));
    }
    
    conclusionAnswer = findBestSentence(conclusionCandidates, 30);
  }
  
  // If conclusion is still too short, try combining sentences
  if (conclusionAnswer.length < 40 && sentences.length > 2) {
    const combined = sentences.slice(-2).join(' ');
    if (combined.length > 50 && combined.length < 300) {
      conclusionAnswer = combined;
    }
  }

  if (conclusionAnswer && conclusionAnswer.length > 30) {
    flashcards.push({
      id: 'fc-conclusion-' + Math.random().toString(36).substr(2, 9),
      question: 'What is the main conclusion or key takeaway from this text?',
      answer: truncateAnswer(conclusionAnswer, 320) // Allow longer answers
    });
  }

  // Return exactly 3 comprehension-based flashcards
  return flashcards;
};

// Storage functions for persisting notes
export const getAllNotes = (): Note[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    
    // Return empty array if nothing stored yet
    return [];
  } catch (error) {
    console.error('Error loading notes:', error);
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
};

export const saveNote = (note: Omit<Note, 'id' | 'similarNoteIds' | 'updatedDate' | 'isFavorited' | 'isArchived'>): Note => {
  try {
    const notes = getAllNotes();
    const newNote: Note = {
      ...note,
      id: Date.now().toString(),
      similarNoteIds: [],
      isFavorited: false,
      isArchived: false
    };
    
    // Find similar notes by category (same category, not archived)
    const similarIds = notes
      .filter(n => n.category === note.category && !n.isArchived && n.id !== newNote.id)
      .map(n => n.id);
    newNote.similarNoteIds = similarIds;
    
    notes.push(newNote);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return newNote;
  } catch (error) {
    console.error('Error saving note:', error);
    throw error;
  }
};

export const updateNote = (id: string, updates: Partial<Note>): Note | null => {
  try {
    const notes = getAllNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index === -1) return null;
    
    const updatedNote = { 
      ...notes[index], 
      ...updates,
      updatedDate: new Date().toISOString().split('T')[0]
    };
    
    // Recalculate similar notes if category changed
    if (updates.category && updates.category !== notes[index].category) {
      const similarIds = notes
        .filter(n => n.category === updates.category && !n.isArchived && n.id !== id)
        .map(n => n.id);
      updatedNote.similarNoteIds = similarIds;
    }
    
    notes[index] = updatedNote;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return notes[index];
  } catch (error) {
    console.error('Error updating note:', error);
    return null;
  }
};

export const toggleFavorite = (id: string): Note | null => {
  try {
    const notes = getAllNotes();
    const note = notes.find(n => n.id === id);
    if (!note) return null;
    
    note.isFavorited = !note.isFavorited;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return note;
  } catch (error) {
    console.error('Error toggling favorite:', error);
    return null;
  }
};

export const archiveNote = (id: string): Note | null => {
  try {
    const notes = getAllNotes();
    const note = notes.find(n => n.id === id);
    if (!note) return null;
    
    note.isArchived = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return note;
  } catch (error) {
    console.error('Error archiving note:', error);
    return null;
  }
};

export const restoreNote = (id: string): Note | null => {
  try {
    const notes = getAllNotes();
    const note = notes.find(n => n.id === id);
    if (!note) return null;
    
    note.isArchived = false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return note;
  } catch (error) {
    console.error('Error restoring note:', error);
    return null;
  }
};

export const exportNotes = (format: 'json' | 'csv' = 'json'): void => {
  try {
    const notes = getAllNotes().filter(n => !n.isArchived);
    
    if (format === 'json') {
      const dataStr = JSON.stringify(notes, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `smartnote_export_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } else if (format === 'csv') {
      const headers = ['ID', 'Title', 'Category', 'Created Date', 'Keywords'];
      const rows = notes.map(n => [
        n.id,
        `"${n.title.replace(/"/g, '""')}"`,
        n.category,
        n.createdDate,
        `"${n.keywords.join(', ')}"`
      ]);
      
      const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
      const dataBlob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `smartnote_export_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Error exporting notes:', error);
  }
};

export const deleteNote = (id: string): boolean => {
  try {
    const notes = getAllNotes();
    const filtered = notes.filter(n => n.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting note:', error);
    return false;
  }
};

export const getNoteById = (id: string): Note | undefined => {
  const notes = getAllNotes();
  return notes.find(n => n.id === id);
};

// Keep mockNotes for backward compatibility, but use getAllNotes() for actual data
export const mockNotes: Note[] = getAllNotes();
