import { useState } from "react";
import { Link } from "react-router";
import { getAllNotes, categories, categoryColors } from "../lib/data";
import { Search as SearchIcon, Calendar, Tag, ChevronRight, Filter } from "lucide-react";

export function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showFilters, setShowFilters] = useState(true);

  // Get active notes only (not archived)
  const allNotes = getAllNotes().filter(n => !n.isArchived);
  
  // Get all unique tags
  const allTags = Array.from(
    new Set(allNotes.flatMap(note => note.keywords))
  ).sort();

  const filteredResults = allNotes.filter((note) => {
    const matchesSearch = searchQuery === "" || 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "" || note.category === selectedCategory;
    const matchesTag = selectedTag === "" || note.keywords.includes(selectedTag);
    
    const noteDate = new Date(note.createdDate);
    const matchesDateFrom = dateFrom === "" || noteDate >= new Date(dateFrom);
    const matchesDateTo = dateTo === "" || noteDate <= new Date(dateTo);
    
    return matchesSearch && matchesCategory && matchesTag && matchesDateFrom && matchesDateTo;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setSelectedTag("");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-bold mb-2" style={{ fontSize: "24px" }}>Search & Filter Notes</h1>
        <p className="text-gray-600">Find notes by keywords, category, tags, or date</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, content, summary, or keywords..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              style={{ fontSize: "16px" }}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Filter className="w-5 h-5" />
            <span>{showFilters ? "Hide" : "Show"} Filters</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Tag Filter */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">Tag</label>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              >
                <option value="">All Tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">From Date</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">To Date</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              />
            </div>
          </div>

          <button
            onClick={clearFilters}
            className="mt-4 px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Results */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="font-bold" style={{ fontSize: "20px" }}>
            {filteredResults.length} {filteredResults.length === 1 ? 'Result' : 'Results'}
          </h2>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredResults.map((note) => (
            <div key={note.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-3 mb-2">
                    <h3 className="font-bold flex-1" style={{ fontSize: "18px" }}>
                      {note.title}
                    </h3>
                    <span className={`px-3 py-1 rounded-full flex-shrink-0 ${categoryColors[note.category]}`} style={{ fontSize: "13px" }}>
                      {note.category}
                    </span>
                  </div>

                  <p className="text-gray-600 mb-3 line-clamp-2" style={{ fontSize: "16px" }}>
                    {note.summary}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {note.keywords.map((keyword, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded-full"
                        style={{ fontSize: "12px" }}
                      >
                        <Tag className="w-3 h-3" />
                        {keyword}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-gray-500" style={{ fontSize: "14px" }}>
                    <Calendar className="w-4 h-4" />
                    <span>
                      {new Date(note.createdDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/note/${note.id}`}
                  className="flex items-center gap-1 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity flex-shrink-0"
                  style={{ backgroundColor: "#1E88E5" }}
                >
                  <span>View Note</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}

          {filteredResults.length === 0 && (
            <div className="p-12 text-center">
              <SearchIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500 mb-4">No notes found matching your criteria</p>
              <button
                onClick={clearFilters}
                className="px-6 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#1E88E5" }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
