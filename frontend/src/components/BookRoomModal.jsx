import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Modal from "./ui/Modal";
import Field from "./ui/Field";
import Button from "./ui/Button";
import useToast from "../hooks/useToast";
import { bookMyRoom } from "../services/myService";
import { inputClass } from "../utils/styles";
import { money, nightsBetween, pretty, todayString } from "../utils/format";

export default function BookRoomModal({ open, onClose, room, defaultDates, defaultPhone, onBooked }) {
  const toast = useToast();
  const [form, setForm] = useState({ checkInDate: "", checkOutDate: "", phone: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        checkInDate: defaultDates?.checkIn || "",
        checkOutDate: defaultDates?.checkOut || "",
        phone: defaultPhone || "",
      });
      setFieldErrors({});
      setFormError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setFormError("");
  };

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
      await bookMyRoom({ roomId: room.id, ...form });
      toast.success(`Room ${room.roomNumber} booked`);
      onBooked();
      onClose();
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (data?.error) {
        setFormError(data.error);
      } else if (status === 400 && data) {
        setFieldErrors(data);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={room ? `Book Room ${room.roomNumber}` : "Book room"}>
      {room && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm">
            <p className="font-semibold">
              Room {room.roomNumber} · {pretty(room.type)}
            </p>
            <p className="text-slate-500">{money(room.pricePerNight)} per night</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Check-in" error={fieldErrors.checkInDate}>
              <input
                type="date"
                className={inputClass}
                min={todayString()}
                value={form.checkInDate}
                onChange={(e) => setField("checkInDate", e.target.value)}
                required
              />
            </Field>
            <Field label="Check-out" error={fieldErrors.checkOutDate}>
              <input
                type="date"
                className={inputClass}
                min={form.checkInDate || todayString()}
                value={form.checkOutDate}
                onChange={(e) => setField("checkOutDate", e.target.value)}
                required
              />
            </Field>
          </div>

          <Field label="Phone (10 digits)" error={fieldErrors.phone}>
            <input
              className={inputClass}
              placeholder="9876543210"
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value)}
              required
            />
          </Field>

          <AnimatePresence>
            {nights > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm">
                  <span className="text-brand-800">
                    {nights} night(s) × {money(room.pricePerNight)}
                  </span>
                  <span className="text-lg font-bold text-brand-700">
                    {money(nights * room.pricePerNight)}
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
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Confirm booking
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}