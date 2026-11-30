import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus,
  Search,
  Ban,
  CalendarCheck,
  CircleDollarSign,
  ListChecks,
  ShieldAlert,
  Moon,
} from "lucide-react";
import { getBookings, createBooking, cancelBooking } from "../../services/bookingService";
import { getCustomers } from "../../services/customerService";
import { getRooms } from "../../services/roomService";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Field from "../../components/ui/Field";
import Skeleton from "../../components/ui/Skeleton";
import useToast from "../../hooks/useToast";
import { inputClass } from "../../utils/styles";
import { statusTone } from "../../utils/statusTone";

const STATUSES = ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"];
const emptyForm = { customerId: "", roomId: "", checkInDate: "", checkOutDate: "" };

const pretty = (value) => {
  const text = value.toLowerCase().replace("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;
const nightsBetween = (from, to) => Math.round((new Date(to) - new Date(from)) / 86400000);

const searchClass =
  "w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

export default function Bookings() {
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  const loadAll = async () => {
    try {
      const [b, c, r] = await Promise.all([getBookings(), getCustomers(), getRooms()]);
      setBookings(b.data);
      setCustomers(c.data);
      setRooms(r.data);
    } catch (err) {
      if (err.response?.status === 403) {
        setForbidden(true);
      } else {
        toast.error("Could not load bookings. Is the backend running?");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setFormError("");
  };

  const openNew = () => {
    setForm(emptyForm);
    setFieldErrors({});
    setFormError("");
    setModalOpen(true);
  };

  const selectedRoom = rooms.find((r) => r.id === Number(form.roomId));
  const nights =
    form.checkInDate && form.checkOutDate
      ? nightsBetween(form.checkInDate, form.checkOutDate)
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError("");
    setSaving(true);

    try {
      await createBooking({
        customerId: Number(form.customerId),
        roomId: Number(form.roomId),
        checkInDate: form.checkInDate,
        checkOutDate: form.checkOutDate,
      });
      toast.success("Booking confirmed");
      setModalOpen(false);
      loadAll();
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (data?.error) {
        setFormError(data.error);
      } else if (status === 400 && data) {
        setFieldErrors(data);
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setSaving(false);
    }
  };

  const openCancel = (booking) => {
    setCancelTarget(booking);
    setCancelOpen(true);
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      toast.success(`Booking #${cancelTarget.id} cancelled`);
      setCancelOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not cancel this booking");
    } finally {
      setCancelling(false);
    }
  };

  const term = search.trim().toLowerCase();
  const visibleBookings = [...bookings]
    .sort((a, b) => b.id - a.id)
    .filter(
      (b) =>
        (!statusFilter || b.status === statusFilter) &&
        (b.customer.fullName.toLowerCase().includes(term) ||
          b.room.roomNumber.toLowerCase().includes(term))
    );

  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const revenue = bookings
    .filter((b) => b.status !== "CANCELLED")
    .reduce((sum, b) => sum + Number(b.totalAmount), 0);

  const stats = [
    { label: "Total bookings", value: bookings.length, icon: ListChecks },
    { label: "Confirmed", value: confirmedCount, icon: CalendarCheck },
    { label: "Revenue", value: money(revenue), icon: CircleDollarSign },
  ];

  if (forbidden) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <ShieldAlert size={40} className="mx-auto text-amber-500" />
        <h1 className="mt-4 text-xl font-bold">No access</h1>
        <p className="mt-2 text-sm text-slate-500">
          Only hotel staff and admins can view bookings.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Bookings</h1>
          <p className="text-sm text-slate-500">Reserve rooms and manage stays</p>
        </div>
        <Button icon={Plus} onClick={openNew}>
          New booking
        </Button>
      </div>

      {/* Stat cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { delay: i * 0.07 } }}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Icon size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              {loading ? (
                <Skeleton className="mt-1 h-6 w-16" />
              ) : (
                <p className="text-2xl font-bold">{value}</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Search and filter */}
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className={searchClass}
            placeholder="Search by guest or room number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className={`${inputClass} sm:w-48`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{pretty(s)}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Booking</th>
                <th className="px-5 py-3 font-semibold">Guest</th>
                <th className="px-5 py-3 font-semibold">Room</th>
                <th className="px-5 py-3 font-semibold">Stay</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading &&
                [1, 2, 3, 4].map((n) => (
                  <tr key={n}>
                    {[1, 2, 3, 4, 5, 6, 7].map((c) => (
                      <td key={c} className="px-5 py-4">
                        <Skeleton className="h-4 w-20" />
                      </td>
                    ))}
                  </tr>
                ))}

              {!loading && (
                <AnimatePresence initial={false}>
                  {visibleBookings.map((b, index) => (
                    <motion.tr
                      key={b.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, delay: Math.min(index * 0.03, 0.3) },
                      }}
                      exit={{ opacity: 0 }}
                      className={`transition-colors hover:bg-slate-50 ${
                        b.status === "CANCELLED" ? "opacity-60" : ""
                      }`}
                    >
                      <td className="px-5 py-4 font-medium text-slate-500">#{b.id}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                            {b.customer.fullName.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium">{b.customer.fullName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium">Room {b.room.roomNumber}</p>
                        <p className="text-xs text-slate-500">{pretty(b.room.type)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p>
                          {formatDate(b.checkInDate)} → {formatDate(b.checkOutDate)}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <Moon size={12} />
                          {nightsBetween(b.checkInDate, b.checkOutDate)} night(s)
                        </p>
                      </td>
                      <td className="px-5 py-4 font-semibold">{money(b.totalAmount)}</td>
                      <td className="px-5 py-4">
                        <Badge tone={statusTone[b.status]}>{pretty(b.status)}</Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {b.status === "CONFIRMED" && (
                          <button
                            onClick={() => openCancel(b)}
                            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                          >
                            <Ban size={14} />
                            Cancel
                          </button>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {!loading && visibleBookings.length === 0 && (
          <div className="py-16 text-center">
            <CalendarCheck size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium">No bookings found</p>
            <p className="text-sm text-slate-500">
              {bookings.length === 0
                ? "Create your first booking to get started."
                : "Try a different search or filter."}
            </p>
          </div>
        )}
      </div>

      {/* New booking modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New booking">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Customer" error={fieldErrors.customerId}>
            <select
              className={inputClass}
              value={form.customerId}
              onChange={(e) => setField("customerId", e.target.value)}
              required
            >
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName}</option>
              ))}
            </select>
          </Field>

          <Field label="Room" error={fieldErrors.roomId}>
            <select
              className={inputClass}
              value={form.roomId}
              onChange={(e) => setField("roomId", e.target.value)}
              required
            >
              <option value="">Select room</option>
              {rooms
                .filter((r) => r.status !== "MAINTENANCE")
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} ({pretty(r.type)}) - {money(r.pricePerNight)}/night
                  </option>
                ))}
            </select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Check-in" error={fieldErrors.checkInDate}>
              <input
                type="date"
                className={inputClass}
                min={today}
                value={form.checkInDate}
                onChange={(e) => setField("checkInDate", e.target.value)}
                required
              />
            </Field>
            <Field label="Check-out" error={fieldErrors.checkOutDate}>
              <input
                type="date"
                className={inputClass}
                min={form.checkInDate || today}
                value={form.checkOutDate}
                onChange={(e) => setField("checkOutDate", e.target.value)}
                required
              />
            </Field>
          </div>

          <AnimatePresence>
            {selectedRoom && nights > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm">
                  <span className="text-brand-800">
                    {nights} night(s) × {money(selectedRoom.pricePerNight)}
                  </span>
                  <span className="text-lg font-bold text-brand-700">
                    {money(nights * selectedRoom.pricePerNight)}
                  </span>
                </div>
              </motion.div>
            )}

            {nights !== null && nights <= 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-700"
              >
                Check-out must be after check-in.
              </motion.p>
            )}

            {formError && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600"
              >
                {formError}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Confirm booking
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel confirmation modal */}
      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel booking">
        <p className="text-sm text-slate-600">
          Cancel booking <b>#{cancelTarget?.id}</b> for <b>{cancelTarget?.customer.fullName}</b> (Room{" "}
          {cancelTarget?.room.roomNumber})? The room's dates become free again.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setCancelOpen(false)}>
            Keep booking
          </Button>
          <Button variant="danger" loading={cancelling} onClick={handleCancel}>
            Cancel booking
          </Button>
        </div>
      </Modal>
    </div>
  );
}