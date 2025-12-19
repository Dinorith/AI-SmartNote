# Smart Note AI Web App - System Architecture

## 1. High-Level Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    BROWSER (Client-Side)                    │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           React Application (React 18)              │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │         Router & Navigation                     │ │   │
│  │  │  (React Router - 6 Pages + Layout)              │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  │                      ↓                                │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │      Component Layer (UI Components)            │ │   │
│  │  │  ┌──────────────────────────────────────────┐  │ │   │
│  │  │  │ Layout + FlashcardComponent              │  │ │   │
│  │  │  │ + shadcn/ui Library Components           │  │ │   │
│  │  │  └──────────────────────────────────────────┘  │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  │                      ↓                                │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │      Business Logic Layer (data.ts)            │ │   │
│  │  │  • generateFlashcards()                         │ │   │
│  │  │  • generateAISummary()                          │ │   │
│  │  │  • generateKeywords()                           │ │   │
│  │  │  • predictCategory()                            │ │   │
│  │  │  • Storage functions                            │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  │                      ↓                                │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │      Persistence Layer                          │ │   │
│  │  │  (Browser localStorage API)                     │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  │                                                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Detailed Component Architecture

### 2.1 Page Layer (6 Pages)

```
┌─────────────────────────────────────────────────────────┐
│                      Pages Layer                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Dashboard   │  │  AddNote     │  │  EditNote    │  │
│  │  (View All)  │  │  (Create)    │  │  (Update)    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ NoteDetail   │  │  Search      │  │  Settings    │  │
│  │  (View)      │  │  (Find)      │  │  (Config)    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  All pages use data.ts functions for operations         │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Component Hierarchy

```
App
├── Layout
│   └── Navigation
│       ├── Dashboard
│       ├── AddNote
│       │   └── Form + FlashcardPreview
│       ├── EditNote
│       │   └── Form + FlashcardPreview
│       ├── NoteDetail
│       │   └── FlashcardComponent
│       ├── Search
│       │   └── SearchResults + FlashcardComponent
│       └── Settings

FlashcardComponent
├── CardDisplay
├── ControlButtons
├── ProgressBar
├── StatsGrid
└── CompletionScreen
```

---

## 3. Data Flow Architecture

### 3.1 Create Note Flow

```
User Input (AddNote.tsx)
    ↓
┌─────────────────────────────────────┐
│ Validate Input                      │
│ - Title (required)                  │
│ - Content (required, min 50 chars)  │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Processing Pipeline (data.ts)       │
│ 1. generateKeywords()               │
│ 2. generateAISummary()              │
│ 3. predictCategory()                │
│ 4. generateFlashcards()             │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Create Note Object                  │
│ {                                   │
│   id, title, content,               │
│   summary, keywords,                │
│   category, flashcards,             │
│   createdDate, isFavorited,          │
│   isArchived, similarNoteIds        │
│ }                                   │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Save to localStorage                │
│ saveNote() function                 │
└─────────────────────────────────────┘
    ↓
Redirect to Dashboard
```

### 3.2 Flashcard Generation Flow

```
Note Content
    ↓
┌──────────────────────────────┐
│ Extract Sentences            │
│ Split by [.!?]+              │
│ Filter: >20 chars, 4+ words  │
└──────────────────────────────┘
    ↓
    ├─────────────────────┬─────────────────────┬──────────────────────┐
    ↓                     ↓                     ↓                      ↓
MAIN TOPIC            PURPOSE               CONCLUSION            KEYWORDS
    ↓                     ↓                     ↓
Match Title Words    Purpose Indicators    Conclusion Keywords
+ Keywords           (explain, show,       (conclude, summary,
+ Quality Score      demonstrate...)       result...)
    ↓                     ↓                     ↓
Best Sentence        Best Sentence        Best Sentence
    ↓                     ↓                     ↓
    └─────────────────────┼─────────────────────┘
                          ↓
                    Refine Answers
                    - Remove filler
                    - Truncate smartly
                    - Clean spacing
                          ↓
                    3 Flashcards
```

### 3.3 Search & Filter Flow

```
User Search Query (Search.tsx)
    ↓
┌──────────────────────────────────────┐
│ getAllNotes() from localStorage       │
└──────────────────────────────────────┘
    ↓
┌──────────────────────────────────────┐
│ Filter by:                           │
│ - Text (title, content, keywords)    │
│ - Category                           │
│ - Favorite status                    │
│ - Archive status                     │
└──────────────────────────────────────┘
    ↓
Display Filtered Results
```

---

## 4. Business Logic Layer - data.ts Architecture

### 4.1 Core Functions Map

```
data.ts (620+ lines)
│
├─ Data Models
│  ├─ Flashcard interface
│  ├─ Note interface
│  └─ Constants (14 categories, colors)
│
├─ Generation Functions (Algorithms)
│  ├─ generateAISummary()
│  │  └─ Sentence scoring & selection
│  ├─ generateKeywords()
│  │  └─ Frequency analysis & multi-word phrases
│  ├─ predictCategory()
│  │  └─ Weighted keyword matching (14 categories)
│  └─ generateFlashcards()
│     ├─ Main Topic extraction
│     ├─ Purpose identification
│     ├─ Conclusion finding
│     └─ Answer refinement
│
└─ Storage Functions (CRUD)
   ├─ getAllNotes() - Read all
   ├─ saveNote() - Create
   ├─ updateNote() - Update
   ├─ getNoteById() - Read one
   ├─ deleteNote() - Delete
   ├─ toggleFavorite() - Update flag
   ├─ archiveNote() - Archive
   ├─ restoreNote() - Unarchive
   └─ exportNotes() - Export JSON/CSV
```

### 4.2 Algorithm: Summary Generation

```
Input: Note Content (1000+ words)
    ↓
┌─────────────────────────────────────┐
│ Split into sentences                │
│ Filter: length > 10 chars           │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Score Each Sentence:                │
│ + Position (opening/closing +5)     │
│ + Importance keywords (+3 each)     │
│ + Proper nouns/numbers (+1)         │
│ - Minor detail keywords (-2 each)   │
│ - Repetition penalty (-4)           │
│ + Length bonus (8-25 words +2)      │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Sort by score (descending)          │
│ Select top sentences                │
│ Target: 35% of original length      │
│ Max: 5 sentences                    │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Reconstruct in Original Order       │
│ Clean spacing & capitalization      │
└─────────────────────────────────────┘
    ↓
Output: Summary (250-400 words)
```

### 4.3 Algorithm: Keyword Extraction

```
Input: Note Content
    ↓
┌─────────────────────────────────────┐
│ Extract words (4+ chars)            │
│ Remove stopwords (50+ common words) │
│ Count frequency                     │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Extract multi-word phrases          │
│ Pattern: [word1] [word2]            │
│ Both words must not be stopwords    │
│ Min frequency: 1 (if relevant)      │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Score & Weight:                     │
│ Single words:                       │
│   freq × (1.2 to 1.8 by length)     │
│ Multi-word phrases:                 │
│   freq × 2.5 (higher specificity)   │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Sort by score                       │
│ Select top 5 keywords               │
└─────────────────────────────────────┘
    ↓
Output: 5 Keywords/Phrases
```

### 4.4 Algorithm: Category Prediction

```
Input: Content + Keywords
    ↓
┌─────────────────────────────────────┐
│ 14 Category Keyword Lists           │
│ (100+ keywords per category)        │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ For each category:                  │
│ Score = Σ(keyword matches)          │
│ Weight = word length + frequency    │
│ Bonus: 1.5x if 3+ keywords match    │
└─────────────────────────────────────┘
    ↓
Select category with highest score
    ↓
Output: Best Category (14 possible)
```

### 4.5 Algorithm: Flashcard Generation (Main Topic)

```
Input: Content + Title
    ↓
┌──────────────────────────────────────┐
│ Priority 1: Title-Related Sentences  │
│ Extract title words (>3 chars)       │
│ Find first 5 sentences mentioning    │
│ at least 1 title word (or 50% match) │
└──────────────────────────────────────┘
    ↓
┌──────────────────────────────────────┐
│ Priority 2: Keyword-Rich Sentences   │
│ Find sentences with top keywords     │
│ Add to candidates (if <2 found)      │
└──────────────────────────────────────┘
    ↓
┌──────────────────────────────────────┐
│ Priority 3: Opening Sentences        │
│ Fallback to sentence 1 & 2           │
└──────────────────────────────────────┘
    ↓
┌──────────────────────────────────────┐
│ Quality Score Each Candidate:        │
│ + Optimal word count (10-30): +3    │
│ + Low filler words: +1              │
│ + Avoids vague pronouns: +1         │
│ Total score: 0-5 points             │
└──────────────────────────────────────┘
    ↓
┌──────────────────────────────────────┐
│ Select highest scoring sentence      │
│ Refine & Truncate (300 chars max)    │
└──────────────────────────────────────┘
    ↓
Output: Main Topic Flashcard
```

---

## 5. Storage Architecture

### 5.1 localStorage Structure

```
Browser localStorage
│
└─ smartnote_notes (JSON array)
   │
   └─ Note Objects
      │
      ├─ id: string (timestamp)
      ├─ title: string
      ├─ content: string (full text)
      ├─ summary: string (AI-generated)
      ├─ keywords: string[] (5 items)
      ├─ category: string (one of 14)
      ├─ createdDate: string (YYYY-MM-DD)
      ├─ updatedDate?: string
      ├─ similarNoteIds: string[] (same category)
      ├─ isFavorited: boolean
      ├─ isArchived: boolean
      │
      └─ flashcards?: Flashcard[]
         │
         ├─ id: string
         ├─ question: string
         └─ answer: string
```

### 5.2 Data Persistence Flow

```
User Action
    ↓
Component State Update (React setState)
    ↓
Call data.ts function
    ↓
┌─────────────────────────────────────┐
│ Get all notes from localStorage     │
│ getAllNotes()                       │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Modify array (add/update/delete)    │
│ saveNote() / updateNote() / etc      │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ JSON.stringify() → localStorage     │
│ STORAGE_KEY = 'smartnote_notes'     │
└─────────────────────────────────────┘
    ↓
Component receives updated data
    ↓
UI Re-renders (React)
```

---

## 6. Component Details

### 6.1 FlashcardComponent Architecture

```
FlashcardComponent
│
├─ State Management
│  ├─ currentIndex: number (0 to flashcards.length-1)
│  ├─ isFlipped: boolean
│  ├─ correctCount: number
│  ├─ incorrectCount: number
│  ├─ isAnimating: boolean
│  └─ isCompleted: boolean
│
├─ Event Handlers
│  ├─ onFlip() - Flip card with animation
│  ├─ onCorrect() - Mark answer correct
│  ├─ onIncorrect() - Mark answer incorrect
│  ├─ onNext() - Move to next card
│  ├─ onPrevious() - Move to previous card
│  └─ onKeyDown() - Handle Space, Arrow keys
│
├─ Display Areas
│  ├─ CardDisplay
│  │  ├─ Front (Question)
│  │  └─ Back (Answer, with 3D flip)
│  ├─ ProgressBar (0-100%)
│  ├─ StatsGrid
│  │  ├─ Current: X/Y
│  │  ├─ Correct: N
│  │  ├─ Incorrect: N
│  │  └─ Accuracy: N%
│  ├─ ControlButtons
│  │  ├─ Got It! (green)
│  │  └─ Need Review (red)
│  └─ CompletionScreen (when finished)
│     ├─ Trophy Icon
│     ├─ Results Summary
│     ├─ Accuracy Circle
│     ├─ Performance Message
│     └─ Retake/Back Buttons
│
└─ Styling
   ├─ 3D Flip Animation (CSS transforms)
   ├─ Tailwind CSS classes
   ├─ Responsive design
   └─ Color-coded buttons
```

### 6.2 Page Components

```
Dashboard.tsx
├─ Note Grid Display
├─ Filters (Category, Favorite, Archive)
├─ Sort Options
├─ Add Note Button
└─ Search Integration

AddNote.tsx / EditNote.tsx
├─ Form Inputs (Title, Content)
├─ Category Selection (14 options)
├─ Auto-generated Fields Display
│  ├─ Keywords
│  ├─ Summary
│  ├─ Flashcards Preview
│  └─ Category
└─ Save/Cancel Buttons

NoteDetail.tsx
├─ Note Display
├─ Summary Section
├─ Keywords Display
├─ FlashcardComponent (Study Mode)
├─ Edit/Delete/Archive Buttons
└─ Similar Notes (by category)

Search.tsx
├─ Search Input
├─ Filter Options
├─ Results Grid
├─ Pagination (if many results)
└─ Click to view details

Settings.tsx
├─ Display Preferences
├─ Export Options (JSON/CSV)
├─ Clear All Data
└─ About Section
```

---

## 7. Data Type Definitions

### 7.1 TypeScript Interfaces

```typescript
interface Flashcard {
  id: string;              // Unique ID
  question: string;        // Study question
  answer: string;          // Expected answer
}

interface Note {
  id: string;              // Timestamp-based
  title: string;           // Note title
  content: string;         // Full content
  summary: string;         // AI-generated summary (35% of content)
  keywords: string[];      // Top 5 keywords/phrases
  category: string;        // One of 14 categories
  createdDate: string;     // YYYY-MM-DD format
  updatedDate?: string;    // Optional update date
  similarNoteIds: string[];// Related notes (same category)
  isFavorited: boolean;    // Star status
  isArchived: boolean;     // Soft delete
  flashcards?: Flashcard[];// 3 study flashcards
}
```

---

## 8. Processing Pipeline Summary

```
User Creates Note
    ↓
┌──────────────────────────────────────────┐
│ STEP 1: INPUT VALIDATION                 │
│ ✓ Title required                         │
│ ✓ Content ≥ 50 characters                │
└──────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────┐
│ STEP 2: AI PROCESSING (~100ms)           │
│ ├─ generateKeywords() → 5 keywords       │
│ ├─ generateAISummary() → 35% summary     │
│ ├─ predictCategory() → 14 categories     │
│ └─ generateFlashcards() → 3 flashcards   │
└──────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────┐
│ STEP 3: NOTE CREATION                    │
│ Create Note object with all fields       │
│ Add metadata (id, dates, flags)          │
└──────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────┐
│ STEP 4: PERSISTENCE                      │
│ Save to localStorage (JSON)              │
│ Update note array                        │
└──────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────┐
│ STEP 5: UI UPDATE                        │
│ React re-renders Dashboard               │
│ User sees new note in grid               │
└──────────────────────────────────────────┘
    ↓
Ready to Study!
```

---

## 9. Technology Stack Mapping

```
┌─────────────────────────────────────────────────────────┐
│                  TECHNOLOGY LAYER                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Framework Layer                                        │
│  ├─ React 18 (UI rendering)                            │
│  ├─ React Router (Navigation)                          │
│  └─ TypeScript (Type safety)                           │
│                                                          │
│  Build Layer                                            │
│  ├─ Vite (Build tool, HMR)                            │
│  ├─ esbuild (Fast transpiling)                         │
│  └─ PostCSS (CSS processing)                           │
│                                                          │
│  Styling Layer                                          │
│  ├─ Tailwind CSS (Utility classes)                     │
│  ├─ CSS Transforms (Animations)                        │
│  └─ shadcn/ui (Component library)                      │
│                                                          │
│  Icons & Assets                                         │
│  ├─ Lucide React (SVG icons)                           │
│  └─ Tailwind Icons                                     │
│                                                          │
│  Storage Layer                                          │
│  └─ Browser localStorage (No backend)                  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 10. Key Architectural Decisions

| Decision | Reasoning |
|----------|-----------|
| **No Backend** | Faster development, works offline, full privacy |
| **localStorage** | Simple persistence, no DB setup needed |
| **Client-side processing** | All algorithms run in browser, instant results |
| **React Hooks** | Simpler state management for this app size |
| **TypeScript** | Type safety reduces bugs |
| **Tailwind CSS** | Rapid UI development, consistent styling |
| **Component-based** | Reusable, maintainable code |
| **14 Categories** | Balanced between coverage and specificity |
| **3 Flashcards** | Focused learning (Main Topic, Purpose, Conclusion) |
| **35% Summary** | Comprehensive but concise overview |

---

## 11. Scalability & Performance

### Current Limitations
- **localStorage limit**: ~5-10MB per domain
- **Processing**: All on main thread (blocking during heavy computation)
- **Scale**: Works well for 100-1000 notes

### Future Improvements for Scale
```
Phase 2 - Backend Addition
├─ Add Node.js/Express backend
├─ Move to MongoDB/PostgreSQL
├─ Implement cloud sync
└─ Support 100,000+ notes

Phase 3 - Performance
├─ Web Workers (offload processing)
├─ IndexedDB (larger storage)
├─ Service Workers (offline sync)
└─ Lazy loading components
```

---

## 12. Security & Privacy

```
Data Security
│
├─ Local Storage
│  ├─ ✓ No transmission over network
│  ├─ ✓ No third-party servers
│  ├─ ✓ Browser same-origin policy
│  └─ ✓ User controls backup/export
│
└─ Code Security
   ├─ ✓ TypeScript type checking
   ├─ ✓ No eval() or dangerous operations
   ├─ ✓ XSS protection via React
   └─ ✓ Input sanitization (basic)
```

---

## 13. System Deployment

```
Development → Build → Deploy
│              │         │
├─ npm run dev ├─ npm build ├─ Deploy to:
│  (Vite HMR)  │  (Optimize)│  ├─ Vercel
│              │            │  ├─ Netlify
│              │            │  ├─ GitHub Pages
│              │            │  └─ Any static host
└──────────────┴────────────┴──────────────
```

---

## 14. Error Handling & Recovery

```
Error Scenarios
│
├─ Invalid Input
│  └─ Show validation error, don't save
│
├─ Storage Full
│  └─ Notify user, suggest archive/delete
│
├─ Processing Error
│  └─ Fallback to defaults, log error
│
├─ Corrupted Data
│  └─ Cleanup old defaults, recreate
│
└─ Browser Compatibility
   └─ localStorage available check, graceful degradation
```

---

## 15. Architecture Diagram Summary

```
┌─────────────────────────────────────────────────────────┐
│              Smart Note AI Architecture                 │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │            USER INTERFACE LAYER                 │   │
│  │  6 Pages + FlashcardComponent + shadcn/ui       │   │
│  └─────────────────────────────────────────────────┘   │
│                        ↓                                 │
│  ┌─────────────────────────────────────────────────┐   │
│  │        STATE MANAGEMENT LAYER                   │   │
│  │  React Hooks (useState, useEffect)              │   │
│  └─────────────────────────────────────────────────┘   │
│                        ↓                                 │
│  ┌─────────────────────────────────────────────────┐   │
│  │     BUSINESS LOGIC LAYER (data.ts)              │   │
│  │  • AI Algorithms                                │   │
│  │  • Data Processing                              │   │
│  │  • CRUD Operations                              │   │
│  └─────────────────────────────────────────────────┘   │
│                        ↓                                 │
│  ┌─────────────────────────────────────────────────┐   │
│  │      PERSISTENCE LAYER                          │   │
│  │  Browser localStorage (JSON-based)              │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

This is the complete system architecture of your Smart Note AI Web App!
