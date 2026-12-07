"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "../../../components/CurrentUser";
import {
  createList,
  deleteList,
  getListsByCurator,
  searchMoviesForList,
  updateList,
  type ListItem,
  type MovieSearchResult,
  type RecommendationList
} from "../../../services/lists";
import { tmdbImage } from "../../../services/tmdbImages";

const emptyForm = { title: "", description: "", items: [] as ListItem[] };

export default function ManageListsPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const router = useRouter();
  const [lists, setLists] = useState<RecommendationList[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MovieSearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!userLoading && (!user || user.role !== "CURATOR")) {
      router.replace("/login?next=" + encodeURIComponent("/lists/manage"));
    }
  }, [userLoading, user, router]);

  useEffect(() => {
    if (user?.role === "CURATOR") {
      getListsByCurator().then(setLists).catch(() => setError("Could not load your lists."));
    }
  }, [user]);

  useEffect(() => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    const controller = new AbortController();
    setSearching(true);
    const timeout = setTimeout(() => {
      searchMoviesForList(query, controller.signal)
        .then(setSearchResults)
        .finally(() => setSearching(false));
    }, 300);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  function startEdit(list: RecommendationList) {
    setEditingId(list._id);
    setForm({ title: list.title, description: list.description, items: list.items });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setQuery("");
    setSearchResults([]);
  }

  function addMovie(movie: MovieSearchResult) {
    if (form.items.some((item) => item.movie === movie.id)) return;
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { movie: movie.id, note: "", order: prev.items.length }]
    }));
    setQuery("");
    setSearchResults([]);
  }

  function updateNote(index: number, note: string) {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, note } : item))
    }));
  }

  function removeItem(index: number) {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  }

  async function handleSubmit() {
    setError("");
    try {
      if (editingId) {
        const updated = await updateList(editingId, form);
        setLists((prev) => prev.map((list) => (list._id === editingId ? updated : list)));
      } else {
        const created = await createList(form);
        setLists((prev) => [created, ...prev]);
      }
      cancelEdit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the list.");
    }
  }

  async function handleDelete(lid: string) {
    try {
      await deleteList(lid);
      setLists((prev) => prev.filter((list) => list._id !== lid));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the list.");
    }
  }

  if (userLoading || !user || user.role !== "CURATOR") return null;

  return (
    <section>
      <h1>Manage Lists</h1>
      {error && <p role="alert" className="error">{error}</p>}

      <div className="profile-panel">
        <h2>{editingId ? "Edit list" : "New list"}</h2>
        <input
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <h3>Movies</h3>
        <ul>
          {form.items.map((item, index) => (
            <li key={item.movie}>
              {item.movie}
              <input
                placeholder="Note"
                value={item.note}
                onChange={(e) => updateNote(index, e.target.value)}
              />
              <button type="button" className="danger" onClick={() => removeItem(index)}>Remove</button>
            </li>
          ))}
        </ul>

        <label>
          Search for a movie to add
          <input
            placeholder="Search by title"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {searching && <p>Searching…</p>}
        {searchResults.length > 0 && (
          <ul>
            {searchResults.slice(0, 5).map((movie) => {
              const poster = tmdbImage(movie.posterPath, "w92");
              return (
                <li key={movie.id}>
                  <button type="button" className="text-button" onClick={() => addMovie(movie)}>
                    {poster && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={poster} alt="" width={30} height={45} />
                    )}
                    {movie.title} {movie.releaseDate ? `(${movie.releaseDate.slice(0, 4)})` : ""}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div>
          <button type="button" className="primary" onClick={handleSubmit}>
            {editingId ? "Save changes" : "Create list"}
          </button>
          {editingId && (
            <button type="button" className="text-button" onClick={cancelEdit}>Cancel</button>
          )}
        </div>
      </div>

      <h2>Your Lists</h2>
      <ul>
        {lists.map((list) => (
          <li key={list._id}>
            <Link href={`/lists/${list._id}`}>{list.title}</Link>
            <button type="button" className="text-button" onClick={() => startEdit(list)}>Edit</button>
            <button type="button" className="danger" onClick={() => handleDelete(list._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
