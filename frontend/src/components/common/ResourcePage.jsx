import { useEffect, useMemo, useState } from "react";
import { FaEdit, FaPlus, FaSearch } from "react-icons/fa";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import Input from "../ui/Input";
import Loader from "../ui/Loader";
import Modal from "../ui/Modal";
import PageHeader from "../../layouts/PageHeader";
import "./ResourcePage.css";

const statusTone = (value) =>
  ({
    active: "success",
    issued: "primary",
    returned: "success",
    paid: "success",
    pending: "warning",
    overdue: "danger",
    cancelled: "danger",
    inactive: "danger",
  }[String(value).toLowerCase()] || "primary");

const getRowId = (row) =>
  row.id ??
  row.book_id ??
  row.member_id ??
  row.transaction_id ??
  row.reservation_id ??
  row.fine_id;

function ResourcePage({
  title,
  description,
  eyebrow = "Management",
  rows: initialRows,
  load,
  columns,
  create,
  update,
  fields = [],
  actionLabel,
  renderActions,
}) {
  const [rows, setRows] = useState(initialRows || []);
  const [loading, setLoading] = useState(!initialRows);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [editingRow, setEditingRow] = useState(null);

  const refresh = async () => {
    try {
      setLoading(true);
      setError("");
      setRows(await load());
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load this data right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialRows) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((row) =>
        Object.values(row).some((value) =>
          String(value ?? "").toLowerCase().includes(search.toLowerCase())
        )
      ),
    [rows, search]
  );

  const openAddModal = () => {
    setEditingRow(null);
    setForm({});
    setModalOpen(true);
  };

  const openEditModal = (row) => {
    const initial = {};
    fields.forEach((field) => {
      initial[field.name] = row[field.name] ?? "";
    });
    setEditingRow(row);
    setForm(initial);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingRow(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      if (editingRow) {
        await update(getRowId(editingRow), form);
      } else {
        await create(form);
      }
      setModalOpen(false);
      setEditingRow(null);
      setForm({});
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save the record.");
    } finally {
      setSaving(false);
    }
  };

  const showActionsColumn = Boolean(update) || Boolean(renderActions);

  return (
    <section className="resource-page">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          create && (
            <Button onClick={openAddModal}>
              <FaPlus /> {actionLabel || `Add ${title.slice(0, -1)}`}
            </Button>
          )
        }
      />

      {error && (
        <div className="resource-page__error" role="alert">
          {error}
        </div>
      )}

      <Card className="resource-page__card">
        <div className="resource-page__toolbar">
          <div>
            <h2>{title}</h2>
            <p>
              {filtered.length} record{filtered.length === 1 ? "" : "s"}
            </p>
          </div>
          <label className="resource-page__search">
            <FaSearch />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}`}
            />
          </label>
        </div>

        {loading ? (
          <Loader text={`Loading ${title.toLowerCase()}…`} />
        ) : filtered.length ? (
          <div className="resource-page__table-wrap">
            <table className="resource-page__table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                  {showActionsColumn && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, index) => (
                  <tr key={getRowId(row) ?? index}>
                    {columns.map((column) => {
                      const value = row[column.key];
                      return (
                        <td key={column.key}>
                          {column.render
                            ? column.render(value, row)
                            : column.key === "status" || column.key === "paid_status"
                            ? <Badge text={value || "Unknown"} variant={statusTone(value)} />
                            : value ?? "—"}
                        </td>
                      );
                    })}
                    {showActionsColumn && (
                      <td className="resource-page__actions">
                        {update && (
                          <button
                            className="resource-page__icon-btn"
                            title="Edit"
                            type="button"
                            onClick={() => openEditModal(row)}
                          >
                            <FaEdit />
                          </button>
                        )}
                        {renderActions && renderActions(row, refresh)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title={`No ${title.toLowerCase()} found`}
            message="Try changing your search or add a new record."
          />
        )}
      </Card>

      {(create || update) && (
        <Modal
          isOpen={modalOpen}
          onClose={closeModal}
          title={editingRow ? `Edit ${title.slice(0, -1)}` : actionLabel || `Add ${title.slice(0, -1)}`}
        >
          <form className="resource-page__form" onSubmit={submit}>
            {fields.map((field) =>
              field.type === "select" ? (
                <div className="input-group" key={field.name}>
                  {field.label && <label className="input-label">{field.label}</label>}
                  <select
                    className="input-field"
                    required={field.required}
                    value={form[field.name] || ""}
                    onChange={(event) =>
                      setForm({ ...form, [field.name]: event.target.value })
                    }
                  >
                    <option value="" disabled>
                      {field.placeholder || `Select ${field.label?.toLowerCase()}`}
                    </option>
                    {(field.options || []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <Input
                  key={field.name}
                  {...field}
                  value={form[field.name] || ""}
                  onChange={(event) =>
                    setForm({ ...form, [field.name]: event.target.value })
                  }
                />
              )
            )}
            <div className="resource-page__form-actions">
              <Button variant="outline" type="button" onClick={closeModal} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : editingRow ? "Update record" : "Save record"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default ResourcePage;