import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Sparkles, Tag as TagIcon } from "lucide-react";
import { generateAISummary, generateKeywords, predictCategory, categoryColors, categories, getNoteById, updateNote, getAllNotes, generateFlashcards } from "../lib/data";

export function EditNote() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [note, setNote] = useState(getNoteById(id!));
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [predictedTags, setPredictedTags] = useState<string[]>([]);
  const [predictedCategory, setPredictedCategory] = useState("");
  const [manualCategory, setManualCategory] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (id) {
      const currentNote = getNoteById(id);
      if (currentNote) {
        setNote(currentNote);
        setTitle(currentNote.title);
        setContent(currentNote.content);
        setAiSummary(currentNote.summary);
        setPredictedTags(currentNote.keywords);
        setPredictedCategory(currentNote.category);
        setManualCategory("");
      } else {
        navigate("/");
      }
    }
  }, [id, navigate]);

  useEffect(() => {
    if (content.length > 50) {
      setAiSummary(generateAISummary(content));
      const tags = generateKeywords(content);
      setPredictedTags(tags);
      setPredictedCategory(predictCategory(content, tags));
    }
  }, [content]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      alert("Please fill in both title and content");
      return;
    }

    if (!note) {
      alert("Note not found");
      return;
    }

    setIsSaving(true);
    try {
      const finalCategory = manualCategory || predictedCategory || "Other";
      const flashcards = generateFlashcards(content, title);
      
      const result = updateNote(note.id, {
        title,
        content,
        summary: aiSummary,
        keywords: predictedTags,
        category: finalCategory,
        flashcards: flashcards.length > 0 ? flashcards : undefined
      });
      
      if (result) {
        navigate(`/note/${note.id}`);
      } else {
        alert("Failed to update note");
        setIsSaving(false);
      }
    } catch (error) {
      alert("Failed to update note. Please try again.");
      console.error("Update error:", error);
      setIsSaving(false);
    }
  };

  if (!note) return null;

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
        <h1 className="font-bold mb-2" style={{ fontSize: "24px" }}>Edit Note</h1>
        <p className="text-gray-600">Update your note details and AI will regenerate insights</p>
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
              placeholder="Update your note content..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 resize-none"
              style={{ fontSize: "16px" }}
              rows={12}
              required
            />
            <p className="text-sm text-gray-500 mt-2">
              {content.length} characters
            </p>
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium text-gray-700">Override Category (Optional)</label>
            <select
              value={manualCategory}
              onChange={(e) => setManualCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              style={{ fontSize: "16px" }}
            >
              <option value="">Use predicted category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 px-6 py-3 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              style={{ backgroundColor: "#4CAF50", fontSize: "16px" }}
            >
              {isSaving ? "Saving..." : "Update Note"}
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
                <h3 className="font-medium text-gray-700 mb-2">Updated Summary</h3>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-gray-800" style={{ fontSize: "16px" }}>
                    {aiSummary}
                  </p>
                </div>
              </div>

              {/* Predicted Tags */}
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Updated Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {predictedTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-full border border-green-200"
                      style={{ fontSize: "13px" }}
                    >
                      <TagIcon className="w-3.5 h-3.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Predicted Category */}
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Updated Category</h3>
                <span className={`inline-block px-4 py-2 rounded-full ${categoryColors[predictedCategory]}`}>
                  {predictedCategory}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Write at least 50 characters to generate AI insights</p>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
