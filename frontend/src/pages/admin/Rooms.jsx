import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BedSingle, BedDouble, Crown, Plus, Search, Pencil, Trash2 } from "lucide-react";
import { getRooms, addRoom, updateRoom, deleteRoom } from "../../services/roomService";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Field from "../../components/ui/Field";
import Skeleton from "../../components/ui/Skeleton";
import useToast from "../../hooks/useToast";
import useAuth from "../../hooks/useAuth";
import { inputClass } from "../../utils/styles";
import { statusTone } from "../../utils/statusTone";

const TYPES = ["SINGLE", "DOUBLE", "SUITE"];
const STATUSES = ["AVAILABLE", "OCCUPIED", "MAINTENANCE"];
const typeIcon = { SINGLE: BedSingle, DOUBLE: BedDouble, SUITE: Crown };
const emptyForm = { roomNumber: "", type: "SINGLE", pricePerNight: "", status: "AVAILABLE" };

const pretty = (value) => value.charAt(0) + value.slice(1).toLowerCase();
const searchClass =
  "w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

export default function Rooms() {
  const toast = useToast();
  const { user } = useAuth();
  const canManage = user.role === "ADMIN" || user.role === "STAFF";

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadRooms = async () => {
    try {
      const res = await getRooms();
      setRooms(res.data);
    } catch {
      toast.error("Could not load rooms. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (room) => {
    setEditing(room);
    setForm({
      roomNumber: room.roomNumber,
      type: room.type,
      pricePerNight: String(room.pricePerNight),
      status: room.status,
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openDelete = (room) => {
    setDeleteTarget(room);
    setDeleteOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);

    const payload = {
      roomNumber: form.roomNumber.trim(),
      type: form.type,
      pricePerNight: Number(form.pricePerNight),
      status: form.status,
    };

    try {
      if (editing) {
        await updateRoom(editing.id, payload);
        toast.success("Room updated");
      } else {
        await addRoom(payload);
        toast.success("Room added");
      }
      setModalOpen(false);
      loadRooms();
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 400 && data) {
        setFieldErrors(data);
      } else if (status === 409) {
        setFieldErrors({ roomNumber: "This room number already exists" });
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
      await deleteRoom(deleteTarget.id);
      toast.success(`Room ${deleteTarget.roomNumber} deleted`);
      setDeleteOpen(false);
      loadRooms();
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not delete this room");
    } finally {
      setDeleting(false);
    }
  };

  const visibleRooms = rooms.filter(
    (r) =>
      r.roomNumber.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!typeFilter || r.type === typeFilter) &&
      (!statusFilter || r.status === statusFilter)
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Rooms</h1>
          <p className="text-sm text-slate-500">{rooms.length} rooms in total</p>
        </div>
        {canManage && (
          <Button icon={Plus} onClick={openAdd}>
            Add room
          </Button>
        )}
      </div>

      {/* Search and filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className={searchClass}
            placeholder="Search room number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className={`${inputClass} sm:w-44`}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>{pretty(t)}</option>
          ))}
        </select>

        <select
          className={`${inputClass} sm:w-44`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{pretty(s)}</option>
          ))}
        </select>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-11 w-11" />
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && visibleRooms.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <BedDouble size={36} className="mx-auto text-slate-300" />
          <p className="mt-3 font-medium">No rooms found</p>
          <p className="text-sm text-slate-500">
            {rooms.length === 0 ? "Add your first room to get started." : "Try a different search or filter."}
          </p>
        </div>
      )}

      {/* Room cards */}
      {!loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {visibleRooms.map((room, index) => {
              const Icon = typeIcon[room.type] || BedDouble;
              return (
                <motion.div
                  key={room.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.25, delay: Math.min(index * 0.04, 0.3) },
                  }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Icon size={22} />
                    </div>
                    <Badge tone={statusTone[room.status]}>{pretty(room.status)}</Badge>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold">Room {room.roomNumber}</h3>
                  <p className="text-sm text-slate-500">{pretty(room.type)} room</p>

                  <p className="mt-3 text-xl font-bold text-brand-700">
                    ₹{Number(room.pricePerNight).toLocaleString("en-IN")}
                    <span className="text-sm font-normal text-slate-500"> / night</span>
                  </p>

                  {canManage && (
                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                      <Button variant="secondary" size="sm" icon={Pencil} onClick={() => openEdit(room)}>
                        Edit
                      </Button>
                      <button
                        onClick={() => openDelete(room)}
                        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit room ${editing.roomNumber}` : "Add room"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Room number" error={fieldErrors.roomNumber}>
            <input
              className={inputClass}
              placeholder="e.g. 101"
              value={form.roomNumber}
              onChange={(e) => setField("roomNumber", e.target.value)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type" error={fieldErrors.type}>
              <select
                className={inputClass}
                value={form.type}
                onChange={(e) => setField("type", e.target.value)}
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>{pretty(t)}</option>
                ))}
              </select>
            </Field>

            <Field label="Status" error={fieldErrors.status}>
              <select
                className={inputClass}
                value={form.status}
                onChange={(e) => setField("status", e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{pretty(s)}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Price per night (₹)" error={fieldErrors.pricePerNight}>
            <input
              className={inputClass}
              type="number"
              placeholder="2500"
              value={form.pricePerNight}
              onChange={(e) => setField("pricePerNight", e.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save changes" : "Add room"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete room">
        <p className="text-sm text-slate-600">
          Are you sure you want to delete <b>Room {deleteTarget?.roomNumber}</b>? This cannot be undone.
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