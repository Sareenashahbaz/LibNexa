import { useEffect, useState } from "react";
import { FaEdit, FaTrash, FaUndo, FaPlus } from "react-icons/fa";
import Table from "../../components/ui/Table";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useFeedback } from "../../context/FeedbackContext";
import SearchBar from "../../components/ui/SearchBar";
import Badge from "../../components/ui/Badge";
import Loader from "../../components/ui/Loader";
import bookService from "../../services/bookService";
import "./Books.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://libnexa-production.up.railway.app";

const emptyForm = {
  isbn: "",
  title: "",
  author: "",
  category: "",
  publisher: "",
  publication_year: "",
  total_copies: 1,
  available_copies: 1,
  shelf_location: "",
  cover_image: null,
};

function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const { notify } = useFeedback();

  const loadBooks = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await bookService.getAll();
      setBooks(data);
    } catch (err) {
      console.error("Load books error:", err);
      setError("Couldn't load books. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Debounced search-as-you-type
  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (!search.trim()) {
        loadBooks();
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await bookService.search(search, "all");
        setBooks(data);
      } catch (err) {
        console.error("Search books error:", err);
        setError("Search failed. Please try again.");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timeout);

  }, [search]);

  const openAddModal = () => {
    setEditingBook(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);

    setForm({
      isbn: book.isbn || "",
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      publisher: book.publisher || "",
      publication_year: book.publication_year || "",
      total_copies: book.total_copies ?? 1,
      available_copies: book.available_copies ?? book.total_copies ?? 1,
      shelf_location: book.shelf_location || "",
      cover_image: null,
    });

    setFormErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0] || null;

    setForm((prev) => ({
      ...prev,
      cover_image: file,
    }));

    if (file) {
      setFormErrors((prev) => ({
        ...prev,
        cover_image: "",
      }));
    }
  };

  const validate = () => {
    const errs = {};

    if (!form.title.trim()) {
      errs.title = "Title is required";
    }

    if (!form.author.trim()) {
      errs.author = "Author is required";
    }

    if (!form.isbn.trim()) {
      errs.isbn = "ISBN is required";
    }

    if (!form.total_copies || Number(form.total_copies) < 1) {
      errs.total_copies = "Must be at least 1";
    }

    if (form.available_copies === "" || form.available_copies === null || form.available_copies === undefined || Number(form.available_copies) < 0) {
      errs.available_copies = "Cannot be negative";
    } else if (Number(form.available_copies) > Number(form.total_copies)) {
      errs.available_copies = "Available copies cannot be greater than total copies";
    }

    setFormErrors(errs);

    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        total_copies: Number(form.total_copies),
        available_copies: Number(form.available_copies),
        publication_year: form.publication_year
          ? Number(form.publication_year)
          : null,
      };

      if (editingBook) {
        await bookService.update(editingBook.book_id, payload);
      } else {
        await bookService.create(payload);
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingBook(null);

      await loadBooks();
    } catch (err) {
      console.error("Save book error:", err);

      const message =
        err?.response?.data?.message ||
        "Something went wrong. Please try again.";

      setFormErrors({
        submit: message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book) => {
    setConfirmation({ type: "delete", book });
  };

  const confirmDelete = async () => {
    const book = confirmation?.book;
    if (!book) return;

    try {
      await bookService.remove(book.book_id);
      await loadBooks();
      notify(`"${book.title}" was removed from active circulation.`);
      setConfirmation(null);
    } catch (err) {
      console.error("Delete book error:", err);
      notify(err?.response?.data?.message || "Couldn't remove this book.", "error");
    }
  };

  const handleRestore = async (book) => {
    try {
      await bookService.restore(book.book_id);
      await loadBooks();
      notify(`"${book.title}" was restored.`);
    } catch (err) {
      console.error("Restore book error:", err);

      notify(err?.response?.data?.message || "Couldn't restore this book.", "error");
    }
  };

  const getCoverUrl = (coverImage) => {
    if (!coverImage) {
      return null;
    }

    if (
      coverImage.startsWith("http://") ||
      coverImage.startsWith("https://")
    ) {
      return coverImage;
    }

    return `${API_BASE_URL}${coverImage}`;
  };

  const columns = [
    {
      header: "Book",
      accessor: "title",
      render: (row) => {
        const coverUrl = getCoverUrl(row.cover_image);

        return (
          <div className="books__book-cell">
            {coverUrl ? (
              <img
                src={coverUrl}
                alt={`${row.title} cover`}
                className="books__cover-image"
              />
            ) : (
              <div className="books__cover-placeholder">
                No Cover
              </div>
            )}

            <div className="books__book-info">
              <strong>{row.title}</strong>
              <span>{row.author}</span>
            </div>
          </div>
        );
      },
    },

    {
      header: "Category",
      accessor: "category",
    },

    {
      header: "ISBN",
      accessor: "isbn",
    },

    {
      header: "Copies",
      accessor: "available_copies",
      render: (row) =>
        `${row.available_copies} / ${row.total_copies}`,
    },

    {
      header: "Status",
      accessor: "status",
      render: (row) => (
        <Badge
          text={row.status}
          variant={
            row.status === "Active"
              ? "success"
              : "secondary"
          }
        />
      ),
    },

    {
      header: "Actions",
      accessor: "actions",
      render: (row) => (
        <div className="books__actions">
          <button
            className="books__icon-btn"
            title="Edit"
            onClick={() => openEditModal(row)}
          >
            <FaEdit />
          </button>

          {row.status === "Active" ? (
            <button
              className="books__icon-btn books__icon-btn--danger"
              title="Delete"
              onClick={() => handleDelete(row)}
            >
              <FaTrash />
            </button>
          ) : (
            <button
              className="books__icon-btn books__icon-btn--success"
              title="Restore"
              onClick={() => handleRestore(row)}
            >
              <FaUndo />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className="books">
      <div className="books__toolbar">
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, author, or category..."
        />

        <Button
          variant="primary"
          onClick={openAddModal}
        >
          <FaPlus /> Add Book
        </Button>
      </div>

      {error && (
        <div
          className="books__error"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <Loader text="Loading books..." />
      ) : (
        <Table
          columns={columns}
          data={books}
          loading={loading}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        size="large"
        title={
          editingBook
            ? "Edit Book"
            : "Add Book"
        }
      >
        <form
          className="books__form"
          onSubmit={handleSubmit}
        >
          <Input
            label="Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            error={formErrors.title}
            required
          />

          <Input
            label="Author"
            name="author"
            value={form.author}
            onChange={handleChange}
            error={formErrors.author}
            required
          />

          <Input
            label="ISBN"
            name="isbn"
            value={form.isbn}
            onChange={handleChange}
            error={formErrors.isbn}
            disabled={!!editingBook}
            required
          />

          <Input
            label="Category"
            name="category"
            value={form.category}
            onChange={handleChange}
          />

          <Input
            label="Publisher"
            name="publisher"
            value={form.publisher}
            onChange={handleChange}
          />

          <Input
            label="Publication Year"
            name="publication_year"
            type="number"
            value={form.publication_year}
            onChange={handleChange}
          />

          <Input
            label="Total Copies"
            name="total_copies"
            type="number"
            min="1"
            value={form.total_copies}
            onChange={handleChange}
            error={formErrors.total_copies}
            required
          />

          <Input
            label="Available Copies"
            name="available_copies"
            type="number"
            min="0"
            max={form.total_copies}
            value={form.available_copies}
            onChange={handleChange}
            error={formErrors.available_copies}
            required
          />

          <Input
            label="Shelf Location"
            name="shelf_location"
            value={form.shelf_location}
            onChange={handleChange}
          />

          {/* Book Cover Upload */}
          <div className="books__cover-upload">
            <label
              className="books__cover-label"
              htmlFor="cover_image"
            >
              Book Cover
            </label>

            <input
              id="cover_image"
              type="file"
              name="cover_image"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleCoverChange}
              disabled={saving}
            />

            {form.cover_image && (
              <div className="books__cover-preview">
                <img
                  src={URL.createObjectURL(
                    form.cover_image
                  )}
                  alt="Selected book cover"
                />

                <span>
                  {form.cover_image.name}
                </span>
              </div>
            )}

            {editingBook &&
              !form.cover_image &&
              editingBook.cover_image && (
                <div className="books__cover-preview">
                  <img
                    src={getCoverUrl(
                      editingBook.cover_image
                    )}
                    alt={`${editingBook.title} cover`}
                  />

                  <span>
                    Current book cover
                  </span>
                </div>
              )}

            {formErrors.cover_image && (
              <small className="error-text">
                {formErrors.cover_image}
              </small>
            )}
          </div>

          {formErrors.submit && (
            <small className="error-text">
              {formErrors.submit}
            </small>
          )}

          <div className="books__form-actions">
            <Button
              variant="outline"
              type="button"
              onClick={closeModal}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              variant="primary"
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingBook
                ? "Update Book"
                : "Save Book"}
            </Button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onClose={() => !saving && setConfirmation(null)}
        onConfirm={confirmDelete}
        title="Remove book"
        message={`Remove "${confirmation?.book?.title}" from active circulation?`}
        details={<p>The book record will be kept, but members will no longer be able to request it.</p>}
        confirmLabel="Remove book"
        variant="danger"
      />
    </section>
  );
}

export default Books;