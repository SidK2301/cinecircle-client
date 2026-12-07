"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "../../../components/CurrentUser";
import {
  createList,
  deleteList,
  getListsByCurator,
  updateList,
  type ListItem,
  type RecommendationList
} from "../../../services/lists";

const emptyForm = { title: "", description: "", items: [] as ListItem[] };

export default function ManageListsPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const router = useRouter();
  const [lists, setLists] = useState<RecommendationList[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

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

  function startEdit(list: RecommendationList) {
    setEditingId(list._id);
    setForm({ title: list.title, description: list.description, items: list.items });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function addItem() {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { movie: "", note: "", order: prev.items.length }]
    }));
  }

  function updateItem(index: number, field: "movie" | "note", value: string) {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, [field]: value } : item))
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
        {form.items.map((item, index) => (
          <div key={index}>
            <input
              placeholder="TMDB movie ID"
              value={item.movie}
              onChange={(e) => updateItem(index, "movie", e.target.value)}
            />
            <input
              placeholder="Note"
              value={item.note}
              onChange={(e) => updateItem(index, "note", e.target.value)}
            />
            <button type="button" className="danger" onClick={() => removeItem(index)}>Remove</button>
          </div>
        ))}
        <button type="button" className="text-button" onClick={addItem}>Add movie</button>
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
