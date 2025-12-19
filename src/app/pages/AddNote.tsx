import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Sparkles, Tag as TagIcon } from "lucide-react";
import { generateAISummary, generateKeywords, predictCategory, categoryColors, saveNote, getAllNotes, categories, generateFlashcards } from "../lib/data";

export function AddNote() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [predictedTags, setPredictedTags] = useState<string[]>([]);
  const [predictedCategory, setPredictedCategory] = useState("");
  const [manualCategory, setManualCategory] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (content.length > 50) {
      setAiSummary(generateAISummary(content));
      const tags = generateKeywords(content);
      setPredictedTags(tags);
      setPredictedCategory(predictCategory(content, tags));
    } else {
      setAiSummary("");
      setPredictedTags([]);
      setPredictedCategory("");
    }
  }, [content]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert("Please fill in the title");
      return;
    }

    if (!content.trim()) {
      alert("Please write your note content");
      return;
    }

    setIsSaving(true);
    try {
      const finalCategory = manualCategory || predictedCategory || "Other";
      const flashcards = generateFlashcards(content, title);
      
      const newNote = saveNote({
        title,
        content: content,
        summary: aiSummary,
        keywords: predictedTags,
        category: finalCategory,
        createdDate: new Date().toISOString().split('T')[0],
        flashcards: flashcards.length > 0 ? flashcards : undefined
      });
      console.log("Note saved successfully:", newNote);
      navigate("/");
    } catch (error) {
      alert("Failed to save note. Please try again.");
      console.error("Save error:", error);
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back</span>
      </button>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-bold mb-2" style={{ fontSize: "24px" }}>Create New Note</h1>
            <p className="text-gray-600">AI will automatically generate summary, tags, and categorize your note</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-bold mb-4" style={{ fontSize: "20px" }}>Note Details</h2>
          
          <div className="mb-4">
            <label className="block mb-2 font-medium text-gray-700">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter note title..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              style={{ fontSize: "16px" }}
              required
            />
          </div>

          <div className="mb-6">
            <label className="block mb-2 font-medium text-gray-700">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing your note... (AI will generate insights after 50 characters)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 resize-none"
              style={{ fontSize: "16px" }}
              rows={12}
            />
            <p className="text-sm text-gray-500 mt-2">
              {content.length} characters
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 px-6 py-3 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              style={{ backgroundColor: "#4CAF50", fontSize: "16px" }}
            >
              {isSaving ? "Saving..." : "Save Note"}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={isSaving}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
              style={{ fontSize: "16px" }}
            >
              Cancel
            </button>
          </div>
        </div>

        {/* AI Preview Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5" style={{ color: "#1E88E5" }} />
            <h2 className="font-bold" style={{ fontSize: "20px" }}>AI Preview</h2>
          </div>

          {content.length > 50 ? (
            <div className="space-y-6">
              {/* AI Summary */}
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Generated Summary</h3>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-gray-800" style={{ fontSize: "16px" }}>
                    {aiSummary}
                  </p>
                </div>
              </div>

              {/* Predicted Tags */}
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Predicted Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {predictedTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-full border border-green-200"
                      style={{ fontSize: "13px" }}
                    >
                      <TagIcon className="w-3.5 h-3.5" />
                      {tag.charAt(0).toUpperCase() + tag.slice(1)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Predicted Category */}
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Category</h3>
                <div className="space-y-2">
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-sm text-gray-600 mb-1">Predicted:</p>
                    <span className={`inline-block px-3 py-1 rounded-full ${categoryColors[predictedCategory]}`} style={{ fontSize: "13px" }}>
                      {predictedCategory || "Analyzing..."}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Override with manual selection:</label>
                    <select
                      value={manualCategory}
                      onChange={(e) => setManualCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                      style={{ fontSize: "13px" }}
                    >
                      <option value="">Use predicted category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Similar Notes Preview */}
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Potentially Similar Notes</h3>
                <div className="space-y-2">
                  {getAllNotes()
                    .filter(note => !note.isArchived && note.category === predictedCategory && predictedCategory)
                    .slice(0, 3)
                    .map(note => (
                      <div key={note.id} className="p-3 bg-gray-50 rounded-lg text-sm">
                        <p className="font-medium text-gray-800">{note.title}</p>
                        <p className="text-gray-600 text-xs mt-1">
                          {note.keywords.slice(0, 3).join(", ")}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Write at least 50 characters to see AI insights</p>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
