import { useEffect, useMemo, useState, useCallback } from "react";
import { FaEdit, FaPlus, FaSearch } from "react-icons/fa";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import Input from "../ui/Input";
import SearchableSelect from "../ui/SearchableSelect";
import Loader from "../ui/Loader";
import Modal from "../ui/Modal";
import "./ResourcePage.css";

const statusTone = (value) =>
  ({
    active: "success",
    issued: "primary",
    returned: "success",
    paid: "success",
    pending: "warning",
    approved: "success",
    rejected: "danger",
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
  rows: initialRows,
  load,
  columns,
  create,
  update,
  fields = [],
  actionLabel,
  renderActions,
  toolbarAction,
  modalSize = "large",
  className = "",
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
    if (!initialRows) {
      const timer = window.setTimeout(() => refresh(), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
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
      initial[field.name] = field.type === "file" ? "" : row[field.name] ?? "";
    });
    setEditingRow(row);
    setForm(initial);
    setModalOpen(true);
  };

  const closeModal = useCallback(() => {
    if (saving) return;
    setModalOpen(false);
    setEditingRow(null);
  }, [saving]);

  const submit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      const payload = { ...form };
      fields.filter((field) => field.type === "searchable").forEach((field) => {
        const key = field.name || field.valueKey;
        if (key) {
          payload[key] = form[key]?.[field.valueKey] || "";
        }
      });
      if (editingRow) {
        await update(getRowId(editingRow), payload);
      } else {
        await create(payload);
      }
      setModalOpen(false);
      setEditingRow(null);
      setForm({});
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to process the request.");
    } finally {
      setSaving(false);
    }
  };

  const showActionsColumn = Boolean(update) || Boolean(renderActions);

  return (
    <section className={`resource-page ${className}`.trim()}>

      {error && (
        <div className="resource-page__error" role="alert">
          {error}
        </div>
      )}

      <Card className="resource-page__card">
        <div className={`resource-page__toolbar ${toolbarAction ? "resource-page__toolbar--with-action" : ""}`}>
          <div className="resource-page__toolbar-summary">
            <h2>{title}</h2>
            <p>
              {filtered.length} record{filtered.length === 1 ? "" : "s"}
            </p>
          </div>
          {toolbarAction}
          <label className="resource-page__search">
            <FaSearch />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}`}
            />
          </label>
          {create && <Button onClick={openAddModal}><FaPlus /> {actionLabel || `Add ${title.slice(0, -1)}`}</Button>}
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
          size={modalSize}
          title={editingRow ? `Edit ${title.slice(0, -1)}` : actionLabel || `Add ${title.slice(0, -1)}`}
        >
          <form className={`resource-page__form ${modalSize === "compact" || modalSize === "small" ? "resource-page__form--single" : ""}`.trim()} onSubmit={submit}>
            {fields.map((field, index) => {
              const fieldKey = field.name || field.valueKey || `field-${index}`;
              if (field.editOnly && !editingRow) return null;
              if (field.type === "file") {
                return (
                  <div className="input-group" key={fieldKey}>
                    {field.label && <label className="input-label" htmlFor={fieldKey}>{field.label}</label>}
                    {form[fieldKey] instanceof File ? (
                      <img className="resource-page__image-preview" src={URL.createObjectURL(form[fieldKey])} alt="Selected official member photo preview" />
                    ) : field.preview && editingRow?.[field.preview] ? (
                      <img className="resource-page__image-preview" src={field.getPreviewUrl(editingRow[field.preview])} alt="Current official member record" />
                    ) : null}
                    <input
                      id={fieldKey}
                      className="input-field"
                      type="file"
                      accept={field.accept || "image/jpeg,image/png,image/webp"}
                      onChange={(event) => setForm((prev) => ({ ...prev, [fieldKey]: event.target.files?.[0] || null }))}
                    />
                    {form[fieldKey]?.name && <small>{form[fieldKey].name}</small>}
                  </div>
                );
              }
              return field.type === "searchable" ? (
                <SearchableSelect
                  key={fieldKey}
                  label={field.label}
                  value={form[fieldKey]}
                  onChange={(option) => setForm((prev) => ({ ...prev, [fieldKey]: option }))}
                  search={field.search}
                  getOptionLabel={field.getOptionLabel}
                  placeholder={field.placeholder}
                  required={field.required}
                />
              ) : field.type === "select" ? (
                <div className="input-group" key={fieldKey}>
                  {field.label && <label className="input-label">{field.label}</label>}
                  <select
                    className="input-field"
                    required={field.required}
                    value={form[fieldKey] || ""}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, [fieldKey]: event.target.value }))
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
                  key={fieldKey}
                  {...field}
                  value={form[fieldKey] || ""}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, [fieldKey]: event.target.value }))
                  }
                />
              );
            })}
            <div className="resource-page__form-actions">
              <Button variant="outline" type="button" onClick={closeModal} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Processing…" : editingRow ? "Update record" : actionLabel || "Save record"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default ResourcePage;
