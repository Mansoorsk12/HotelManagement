import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Search, Pencil, Trash2, Users, ShieldAlert } from "lucide-react";
import {
  getCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer,
} from "../../services/customerService";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Field from "../../components/ui/Field";
import Skeleton from "../../components/ui/Skeleton";
import useToast from "../../hooks/useToast";
import { inputClass } from "../../utils/styles";

const emptyForm = { fullName: "", email: "", phone: "", address: "" };

const searchClass =
  "w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

export default function Customers() {
  const toast = useToast();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCustomers = async () => {
    try {
      const res = await getCustomers();
      setCustomers(res.data);
    } catch (err) {
      if (err.response?.status === 403) {
        setForbidden(true);
      } else {
        toast.error("Could not load customers. Is the backend running?");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (customer) => {
    setEditing(customer);
    setForm({
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address || "",
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openDelete = (customer) => {
    setDeleteTarget(customer);
    setDeleteOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };

    try {
      if (editing) {
        await updateCustomer(editing.id, payload);
        toast.success("Customer updated");
      } else {
        await addCustomer(payload);
        toast.success("Customer added");
      }
      setModalOpen(false);
      loadCustomers();
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 400 && data) {
        setFieldErrors(data);
      } else if (status === 409) {
        setFieldErrors({ email: "A customer with this email already exists" });
      } else {
        toast.error(data?.error || "Something went wrong");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCustomer(deleteTarget.id);
      toast.success(`${deleteTarget.fullName} deleted`);
      setDeleteOpen(false);
      loadCustomers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not delete this customer");
    } finally {
      setDeleting(false);
    }
  };

  const term = search.trim().toLowerCase();
  const visibleCustomers = customers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      c.phone.includes(term)
  );

  if (forbidden) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <ShieldAlert size={40} className="mx-auto text-amber-500" />
        <h1 className="mt-4 text-xl font-bold">No access</h1>
        <p className="mt-2 text-sm text-slate-500">
          Only hotel staff and admins can view customers.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-sm text-slate-500">{customers.length} customers in total</p>
        </div>
        <Button icon={Plus} onClick={openAdd}>
          Add customer
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          className={searchClass}
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Phone</th>
                <th className="px-5 py-3 font-semibold">Address</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading &&
                [1, 2, 3, 4, 5].map((n) => (
                  <tr key={n}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-44" />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-5 py-4"><Skeleton className="h-4 w-28" /></td>
                    <td className="px-5 py-4"><Skeleton className="ml-auto h-8 w-20" /></td>
                  </tr>
                ))}

              {!loading && (
                <AnimatePresence initial={false}>
                  {visibleCustomers.map((c, index) => (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, delay: Math.min(index * 0.03, 0.3) },
                      }}
                      exit={{ opacity: 0 }}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">
                            {c.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">{c.fullName}</p>
                            <p className="text-xs text-slate-500">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{c.phone}</td>
                      <td className="px-5 py-4 text-slate-600">{c.address || "-"}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openEdit(c)}
                            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-brand-50 hover:text-brand-600"
                            aria-label="Edit customer"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => openDelete(c)}
                            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete customer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {!loading && visibleCustomers.length === 0 && (
          <div className="py-16 text-center">
            <Users size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium">No customers found</p>
            <p className="text-sm text-slate-500">
              {customers.length === 0
                ? "Add your first customer to get started."
                : "Try a different search."}
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit customer" : "Add customer"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Full name" error={fieldErrors.fullName}>
            <input
              className={inputClass}
              placeholder="e.g. Ravi Kumar"
              value={form.fullName}
              onChange={(e) => setField("fullName", e.target.value)}
            />
          </Field>

          <Field label="Email" error={fieldErrors.email}>
            <input
              className={inputClass}
              placeholder="ravi@example.com"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
            />
          </Field>

          <Field label="Phone (10 digits)" error={fieldErrors.phone}>
            <input
              className={inputClass}
              placeholder="9876543210"
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value)}
            />
          </Field>

          <Field label="Address (optional)" error={fieldErrors.address}>
            <input
              className={inputClass}
              placeholder="Hyderabad"
              value={form.address}
              onChange={(e) => setField("address", e.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save changes" : "Add customer"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete customer">
        <p className="text-sm text-slate-600">
          Are you sure you want to delete <b>{deleteTarget?.fullName}</b>? This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}