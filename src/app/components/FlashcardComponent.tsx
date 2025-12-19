import { useState, useEffect } from "react";
import { Flashcard } from "../lib/data";
import { RotateCw, ChevronLeft, ChevronRight, RotateCcw, Check, X, Trophy, RotateCw as RefreshCw } from "lucide-react";

interface FlashcardComponentProps {
  flashcards: Flashcard[];
}

export function FlashcardComponent({ flashcards }: FlashcardComponentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  if (!flashcards || flashcards.length === 0) {
    return null;
  }

  const current = flashcards[currentIndex];
  const progress = Math.round(((currentIndex + 1) / flashcards.length) * 100);
  const total = correctCount + incorrectCount;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        setIsFlipped(false);
        setIsAnimating(false);
      }, 300);
    } else {
      // Last card reached - show completion screen
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentIndex(currentIndex - 1);
        setIsFlipped(false);
        setIsAnimating(false);
      }, 300);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleCorrect = () => {
    setCorrectCount(correctCount + 1);
    handleNext();
  };

  const handleIncorrect = () => {
    setIncorrectCount(incorrectCount + 1);
    handleNext();
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setCorrectCount(0);
    setIncorrectCount(0);
    setIsCompleted(false);
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isCompleted) {
        if (e.code === "ArrowRight") handleNext();
        if (e.code === "ArrowLeft") handlePrev();
        if (e.code === "Space") {
          e.preventDefault();
          handleFlip();
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentIndex, isFlipped, flashcards.length, isCompleted]);

  return (
    <div className="mt-8 pt-8 border-t border-gray-200">
      {/* COMPLETION SCREEN */}
      {isCompleted ? (
        <div className="max-w-2xl mx-auto">
          {/* Celebration header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full mb-4 animate-pulse">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <h2 className="font-bold text-3xl mb-2" style={{ color: "#1E88E5" }}>
              🎉 Study Session Complete!
            </h2>
            <p className="text-gray-600 text-lg">Great job reviewing all the flashcards!</p>
          </div>

          {/* Results summary */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 text-center border-2 border-blue-200">
              <p className="text-sm text-gray-600 mb-2">Total Cards</p>
              <p className="font-bold text-3xl" style={{ color: "#1E88E5" }}>
                {flashcards.length}
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 text-center border-2 border-green-200">
              <p className="text-sm text-gray-600 mb-2">✓ Correct</p>
              <p className="font-bold text-3xl text-green-600">{correctCount}</p>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 text-center border-2 border-red-200">
              <p className="text-sm text-gray-600 mb-2">✗ Incorrect</p>
              <p className="font-bold text-3xl text-red-600">{incorrectCount}</p>
            </div>
          </div>

          {/* Accuracy score */}
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-8 mb-8 text-center border-2 border-purple-200">
            <p className="text-sm text-gray-600 mb-3">Accuracy Score</p>
            <div className="flex items-center justify-center gap-3">
              <div className="relative w-20 h-20">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle cx="40" cy="40" r="36" fill="none" stroke="#e5e7eb" strokeWidth="4" />
                  <circle
                    cx="40"
                    cy="40"
                    r="36"
                    fill="none"
                    stroke={accuracy >= 70 ? "#10b981" : accuracy >= 50 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="4"
                    strokeDasharray={`${accuracy * 2.26} 226`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-bold text-2xl" style={{ color: "#1E88E5" }}>
                    {accuracy}%
                  </span>
                </div>
              </div>
              <div className="text-left">
                <p className="font-semibold text-lg">
                  {accuracy >= 80 ? "🌟 Excellent!" : accuracy >= 60 ? "👍 Good job!" : "💪 Keep practicing!"}
                </p>
                <p className="text-sm text-gray-600">
                  {accuracy >= 80
                    ? "You've mastered this content!"
                    : accuracy >= 60
                    ? "You're on the right track!"
                    : "Review the material and try again!"}
                </p>
              </div>
            </div>
          </div>

          {/* Next steps */}
          <div className="bg-blue-50 rounded-lg p-6 mb-8 border-l-4 border-blue-500">
            <h3 className="font-semibold text-blue-900 mb-2">📚 What's Next?</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              {incorrectCount > 0 && (
                <li>✓ Review the {incorrectCount} card(s) you got wrong</li>
              )}
              <li>✓ Study related notes to strengthen your understanding</li>
              <li>✓ Retake this quiz to improve your score</li>
            </ul>
          </div>

          {/* Action buttons */}
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold"
            >
              <RefreshCw className="w-5 h-5" />
              Retake Quiz
            </button>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
            >
              ← Back to Note
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <RotateCw className="w-5 h-5" style={{ color: "#FF6B6B" }} />
              <h2 className="font-bold" style={{ fontSize: "20px" }}>Study Flashcards</h2>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600 mb-1">Progress</p>
              <p className="font-bold text-lg" style={{ color: "#1E88E5" }}>
                {currentIndex + 1}/{flashcards.length}
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600 mb-1">✓ Correct</p>
              <p className="font-bold text-lg text-green-600">{correctCount}</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600 mb-1">✗ Incorrect</p>
              <p className="font-bold text-lg text-red-600">{incorrectCount}</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Flashcard */}
          <div
            onClick={handleFlip}
            className="relative h-80 cursor-pointer mb-8 group"
            style={{
              perspective: "1000px",
            }}
          >
            <div
              className={`relative w-full h-full rounded-xl shadow-2xl p-8 flex flex-col justify-center items-center transition-all duration-500 overflow-hidden ${
                isFlipped
                  ? "bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200 border-2 border-emerald-400"
                  : "bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 border-2 border-blue-400"
              } ${isAnimating ? "opacity-50" : "opacity-100"}`}
              style={{
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                boxShadow: isFlipped
                  ? "0 20px 40px rgba(16, 185, 129, 0.2)"
                  : "0 20px 40px rgba(30, 136, 229, 0.2)",
              }}
            >
              {/* Text content */}
              <div
                className="text-center max-w-full w-full flex flex-col items-center"
                style={{
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                <p className={`text-xs font-bold mb-4 tracking-widest uppercase letter-spacing ${
                  isFlipped
                    ? "text-emerald-600"
                    : "text-blue-600"
                }`}>
                  {isFlipped ? "📌 ANSWER" : "❓ QUESTION"}
                </p>
                <p
                  className={`font-semibold leading-relaxed break-words overflow-y-auto max-h-56 px-4 ${
                    isFlipped
                      ? "text-emerald-900"
                      : "text-blue-900"
                  }`}
                  style={{ fontSize: "16px", lineHeight: "1.7", wordWrap: "break-word", wordBreak: "break-word" }}
                >
                  {isFlipped ? current.answer : current.question}
                </p>
              </div>

              {/* Hint at bottom */}
              <div
                className={`absolute bottom-4 text-xs font-medium ${
                  isFlipped
                    ? "text-emerald-600"
                    : "text-blue-600"
                }`}
                style={{
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {isFlipped ? "Press SPACE or click to go back" : "Press SPACE or click to reveal answer"}
              </div>
            </div>
          </div>

          {/* Action buttons for study mode */}
          {isFlipped && (
            <div className="flex gap-3 mb-6 justify-center">
              <button
                onClick={handleIncorrect}
                className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
              >
                <X className="w-5 h-5" />
                Need Review
              </button>
              <button
                onClick={handleCorrect}
                className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
              >
                <Check className="w-5 h-5" />
                Got It!
              </button>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>

            {/* Progress indicators - scrollable on mobile */}
            <div className="flex gap-2 overflow-x-auto max-w-xs">
              {flashcards.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setIsFlipped(false);
                  }}
                  className={`flex-shrink-0 h-3 rounded-full transition-all ${
                    idx === currentIndex
                      ? "bg-blue-500 w-8"
                      : "bg-gray-300 w-3 hover:bg-gray-400"
                  }`}
                  title={`Card ${idx + 1}`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={currentIndex === flashcards.length - 1 && !isFlipped}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {currentIndex === flashcards.length - 1 ? "Finish" : "Next"}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Keyboard hints */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 text-center">
              💡 <strong>Keyboard shortcuts:</strong> Space = Flip | ← → = Navigate
            </p>
          </div>
        </>
      )}
    </div>
  );
}
