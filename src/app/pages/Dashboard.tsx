import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router";
import { getAllNotes, categories, categoryColors, exportNotes } from "../lib/data";
import { Calendar, Tag, Download } from "lucide-react";

export function Dashboard() {
  const location = useLocation();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [notes, setNotes] = useState(getAllNotes());
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'title'>('date-desc');
  const [showArchived, setShowArchived] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Refresh notes when component mounts, route changes, or window gains focus
  useEffect(() => {
    // Initial load
    setNotes(getAllNotes());

    // Listen for storage changes (when notes are added from another tab)
    const handleStorageChange = () => {
      setNotes(getAllNotes());
    };

    // Listen for window focus (user returns to tab)
    const handleWindowFocus = () => {
      setNotes(getAllNotes());
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleWindowFocus);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [location]); // Re-run when route changes

  const filteredNotes = notes
    .filter(note => note.isArchived === showArchived)
    .filter((note) => {
      if (showFavoritesOnly && !note.isFavorited) return false;
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(note.category);
      const matchesSearch = searchQuery === "" || 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') {
        const dateA = new Date(a.updatedDate || a.createdDate).getTime();
        const dateB = new Date(b.updatedDate || b.createdDate).getTime();
        return dateB - dateA;
      }
      if (sortBy === 'date-asc') {
        const dateA = new Date(a.updatedDate || a.createdDate).getTime();
        const dateB = new Date(b.updatedDate || b.createdDate).getTime();
        return dateA - dateB;
      }
      return a.title.localeCompare(b.title);
    });

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  return (
    <div className="flex gap-6">
      {/* Sidebar Filter */}
      <aside className="w-64 flex-shrink-0">
        <div className="bg-white rounded-lg shadow p-6 sticky top-24">
          <h2 className="font-bold mb-4" style={{ fontSize: "20px" }}>Filters</h2>
          
          <div className="mb-6">
            <label className="block mb-2 font-medium text-gray-700">Search</label>
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="mb-6">
            <label className="block mb-2 font-medium text-gray-700">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              style={{ fontSize: "14px" }}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>

          <div className="mb-6 space-y-2">
            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
              <input
                type="checkbox"
                checked={showFavoritesOnly}
                onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                className="w-4 h-4 rounded"
                style={{ accentColor: "#1E88E5" }}
              />
              <span className="text-sm">Favorites Only</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="w-4 h-4 rounded"
                style={{ accentColor: "#1E88E5" }}
              />
              <span className="text-sm">Show Archived</span>
            </label>
          </div>

          <div>
            <label className="block mb-3 font-medium text-gray-700">Categories</label>
            <div className="space-y-2">
              {categories.map((category) => (
                <label key={category} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="w-4 h-4 rounded"
                    style={{ accentColor: "#1E88E5" }}
                  />
                  <span className="text-sm">{category}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedCategories([]);
              setSearchQuery("");
              setShowFavoritesOnly(false);
              setSortBy('date-desc');
            }}
            className="w-full mt-4 px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="font-bold mb-2" style={{ fontSize: "24px" }}>
              {showArchived ? "Archived Notes" : "My Notes"}
            </h1>
            <p className="text-gray-600">
              {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'} found
            </p>
          </div>
          {filteredNotes.length > 0 && !showArchived && (
            <button
              onClick={() => exportNotes('json')}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              title="Export notes as JSON"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          )}
        </div>

        {/* Note Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <Link
              key={note.id}
              to={`/note/${note.id}`}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer relative"
            >
              {note.isFavorited && (
                <div className="absolute top-3 right-3 text-yellow-500">★</div>
              )}
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold flex-1 pr-6" style={{ fontSize: "18px" }}>

                  {note.title}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs ${categoryColors[note.category]}`}>
                  {note.category}
                </span>
              </div>

              <p className="text-gray-600 mb-4 line-clamp-4" style={{ fontSize: "15px" }}>
                {note.summary}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {note.keywords.slice(0, 3).map((keyword, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full"
                    style={{ fontSize: "12px" }}
                  >
                    <Tag className="w-3 h-3" />
                    {keyword}
                  </span>
                ))}
                {note.keywords.length > 3 && (
                  <span className="px-2 py-1 text-gray-500" style={{ fontSize: "12px" }}>
                    +{note.keywords.length - 3} more
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-gray-500" style={{ fontSize: "14px" }}>
                <Calendar className="w-4 h-4" />
                <span>{new Date(note.createdDate).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'short', 
                  day: 'numeric' 
                })}</span>
              </div>
            </Link>
          ))}
        </div>

        {filteredNotes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No notes found</p>
            <Link
              to="/add-note"
              className="inline-block px-6 py-3 text-white rounded-lg hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#4CAF50" }}
            >
              Create your first note
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
