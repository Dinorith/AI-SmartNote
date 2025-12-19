import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { ArrowLeft, Calendar, Tag, Edit, Trash2, Download, Sparkles, Star, Archive, ArchiveRestore } from "lucide-react";
import { getNoteById, archiveNote, restoreNote, deleteNote, getAllNotes, categoryColors, toggleFavorite } from "../lib/data";
import { FlashcardComponent } from "../components/FlashcardComponent";

export function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [note, setNote] = useState(getNoteById(id!));
  
  // Update note when ID changes (when navigating between similar notes)
  useEffect(() => {
    if (id) {
      const updatedNote = getNoteById(id);
      if (updatedNote) {
        setNote(updatedNote);
      }
    }
  }, [id]);

  if (!note) {
    return (
      <div className="text-center py-12">
        <h2 className="font-bold mb-4" style={{ fontSize: "24px" }}>Note not found</h2>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 text-white rounded-lg hover:opacity-90"
          style={{ backgroundColor: "#1E88E5" }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const allNotes = getAllNotes();
  const similarNotes = allNotes.filter(n => note.similarNoteIds.includes(n.id));

  const handleEdit = () => {
    navigate(`/edit-note/${note.id}`);
  };

  const handleArchive = () => {
    if (confirm("Archive this note? You can restore it later.")) {
      archiveNote(note.id);
      navigate("/");
    }
  };

  const handleRestore = () => {
    if (confirm("Restore this archived note?")) {
      restoreNote(note.id);
      setNote(getNoteById(note.id)!);
    }
  };

  const handleDelete = () => {
    if (confirm("Permanently delete this note? This action cannot be undone.")) {
      deleteNote(note.id);
      navigate("/");
    }
  };

  const handleToggleFavorite = () => {
    const updated = toggleFavorite(note.id);
    if (updated) {
      setNote(updated);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(note, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${note.title.replace(/\s+/g, "-").toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back</span>
      </button>

      {/* Main Note Card */}
      <div className="bg-white rounded-lg shadow p-8 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="font-bold mb-2" style={{ fontSize: "24px" }}>{note.title}</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span style={{ fontSize: "14px" }}>
                  {new Date(note.createdDate).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
              <span className={`px-3 py-1 rounded-full ${categoryColors[note.category]}`} style={{ fontSize: "13px" }}>
                {note.category}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleToggleFavorite}
              className={`p-2 rounded-lg transition-colors ${note.isFavorited ? 'bg-yellow-100 text-yellow-600' : 'text-gray-600 hover:bg-gray-100'}`}
              title={note.isFavorited ? "Remove from favorites" : "Add to favorites"}
            >
              <Star className="w-5 h-5" fill={note.isFavorited ? "currentColor" : "none"} />
            </button>
            <button
              onClick={handleEdit}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Edit note"
            >
              <Edit className="w-5 h-5" />
            </button>
            <button
              onClick={handleExport}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Export note"
            >
              <Download className="w-5 h-5" />
            </button>
            {note.isArchived ? (
              <>
                <button
                  onClick={handleRestore}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  title="Restore archived note"
                >
                  <ArchiveRestore className="w-5 h-5" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Permanently delete note"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button
                onClick={handleArchive}
                className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                title="Archive note"
              >
                <Archive className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Note Content */}
        <div className="mb-6">
          <h2 className="font-bold mb-3" style={{ fontSize: "18px" }}>Content</h2>
          <p className="text-gray-700 leading-relaxed" style={{ fontSize: "16px" }}>
            {note.content}
          </p>
        </div>

        {/* AI Summary */}
        <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: "#E3F2FD" }}>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5" style={{ color: "#1E88E5" }} />
            <h3 className="font-bold" style={{ fontSize: "16px" }}>AI-Generated Summary</h3>
          </div>
          <p className="text-gray-800" style={{ fontSize: "16px" }}>
            {note.summary}
          </p>
        </div>

        {/* Keywords */}
        <div>
          <h3 className="font-bold mb-3" style={{ fontSize: "16px" }}>Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {note.keywords.map((keyword, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full"
                style={{ fontSize: "13px" }}
              >
                <Tag className="w-3.5 h-3.5" />
                {keyword}
              </span>
            ))}
          </div>
        </div>

        {/* Flashcards */}
        {note.flashcards && note.flashcards.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <FlashcardComponent flashcards={note.flashcards} />
          </div>
        )}
      </div>

      {/* Similar Notes */}
      {similarNotes.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-bold mb-4" style={{ fontSize: "20px" }}>Similar Notes</h2>
          
          <div className="overflow-x-auto -mx-6 px-6">
            <div className="flex gap-4 pb-2">
              {similarNotes.map((simNote) => (
                <Link
                  key={simNote.id}
                  to={`/note/${simNote.id}`}
                  className="flex-shrink-0 w-80 bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors border border-gray-200 cursor-pointer block"
                  style={{ textDecoration: 'none' }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold flex-1 line-clamp-1" style={{ fontSize: "16px", color: 'inherit' }}>
                      {simNote.title}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs ml-2 flex-shrink-0 ${categoryColors[simNote.category]}`}>
                      {simNote.category}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-3 line-clamp-2" style={{ fontSize: "14px" }}>
                    {simNote.summary}
                  </p>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {simNote.keywords.slice(0, 3).map((keyword, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-white text-gray-600 rounded-full text-xs border border-gray-200"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
