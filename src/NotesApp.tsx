import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";

export function NotesApp() {
  const notes = useQuery(api.notes.list) || [];
  const createNote = useMutation(api.notes.create);
  const updateNote = useMutation(api.notes.update);
  const deleteNote = useMutation(api.notes.remove);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [editingId, setEditingId] = useState<Id<"notes"> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error("Please fill in both title and content");
      return;
    }

    setIsSubmitting(true);

    try {
      const tagsArray = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag !== "");

      if (editingId) {
        await updateNote({
          id: editingId,
          title: title.trim(),
          content: content.trim(),
          tags: tagsArray,
        });
        toast.success("Note updated successfully!");
        setEditingId(null);
      } else {
        await createNote({
          title: title.trim(),
          content: content.trim(),
          tags: tagsArray,
        });
        toast.success("Note saved successfully!");
      }

      setTitle("");
      setContent("");
      setTags("");
    } catch (error) {
      toast.error("Failed to save note. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (note: any) => {
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags ? note.tags.join(", ") : "");
    setEditingId(note._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: Id<"notes">) => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      try {
        await deleteNote({ id });
        toast.success("Note deleted successfully!");

        if (editingId === id) {
          setTitle("");
          setContent("");
          setTags("");
          setEditingId(null);
        }
      } catch (error) {
        toast.error("Failed to delete note. Please try again.");
      }
    }
  };

  const handleCancel = () => {
    setTitle("");
    setContent("");
    setTags("");
    setEditingId(null);
  };

  return (
    <div className="space-y-8">
      {/* Note Input Form */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          {editingId ? "Edit Note" : "Create New Note"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 font-medium"
              style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}
            />
          </div>

          <div>
            <textarea
              placeholder="Write your note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 resize-vertical"
              style={{
                fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                color: '#333333',
                backgroundColor: '#FFFFFF'
              }}
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="Tags (separated by commas)..."
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800"
              style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}
            />

            {/* Existing Tags Suggestions */}
            {notes.length > 0 && (
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-2">Suggested tags from your notes:</p>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set(notes.flatMap(n => n.tags || []))).sort().map((tag: string) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        const currentTags = tags.split(",").map(t => t.trim()).filter(t => t !== "");
                        if (!currentTags.includes(tag)) {
                          setTags(tags ? `${tags.trim().endsWith(",") ? tags.trim() : tags.trim() + ","} ${tag}` : tag);
                        }
                      }}
                      className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded hover:bg-blue-100 transition-colors border border-blue-100"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 text-white font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: '#1E90FF',
                borderRadius: '6px'
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.backgroundColor = '#1C7ED6';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.backgroundColor = '#1E90FF';
                }
              }}
            >
              {isSubmitting ? "Saving..." : editingId ? "Update Note" : "Save Note"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-md hover:bg-gray-300 transition-colors"
                style={{ borderRadius: '6px' }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Notes List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Your Notes ({notes.length})</h2>

        {notes.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">No notes yet. Create your first note above!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {notes.map((note) => (
              <div
                key={note._id}
                className="border border-gray-200 rounded-lg p-6 transition-shadow hover:shadow-md"
                style={{ backgroundColor: '#F9F9F9' }}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-800 flex-1 mr-4">
                    {note.title}
                  </h3>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleEdit(note)}
                      className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(note._id)}
                      className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {note.content}
                </p>

                {note.tags && note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {note.tags.map((tag: string, index: number) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full border border-gray-200"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 text-sm text-gray-500">
                  {new Date(note._creationTime).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
