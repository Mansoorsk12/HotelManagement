import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { CalendarCheck, Moon } from "lucide-react";
import { getMyBookings } from "../../services/myService";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";
import useToast from "../../hooks/useToast";
import {
  money,
  pretty,
  formatDate,
  nightsBetween,
  todayString,
  displayStatus,
} from "../../utils/format";

function BookingCard({ booking, today, index }) {
  const status = displayStatus(booking, today);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index * 0.04, 0.3) } }}
      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${
        booking.status === "CANCELLED" ? "opacity-60" : ""
      }`}
    >
      <div>
        <p className="font-semibold">
          Room {booking.room.roomNumber} · {pretty(booking.room.type)}
        </p>
        <p className="text-sm text-slate-500">
          {formatDate(booking.checkInDate)} → {formatDate(booking.checkOutDate)}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <Moon size={12} /> {nightsBetween(booking.checkInDate, booking.checkOutDate)} night(s)
        </p>
      </div>
      <div className="flex items-center gap-4">
        <span className="font-semibold">{money(booking.totalAmount)}</span>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>
    </motion.div>
  );
}

export default function MyBookings() {
  const toast = useToast();
  const today = todayString();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMyBookings();
        setBookings(res.data);
      } catch {
        toast.error("Could not load your bookings. Please try again in a moment.");
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const upcoming = bookings.filter((b) => b.status !== "CANCELLED" && b.checkOutDate > today);
  const past = bookings.filter((b) => b.status === "CANCELLED" || b.checkOutDate <= today);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">My bookings</h1>
        <p className="text-sm text-slate-500">Your upcoming and past stays</p>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-24 rounded-2xl" />
          ))}
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <CalendarCheck size={36} className="mx-auto text-slate-300" />
          <p className="mt-3 font-medium">No bookings yet</p>
          <Link to="/dashboard" className="text-sm font-medium text-brand-600 hover:underline">
            Find a room
          </Link>
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">Upcoming</h2>
          {upcoming.map((b, i) => (
            <BookingCard key={b.id} booking={b} today={today} index={i} />
          ))}
        </section>
      )}

      {past.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">Past and cancelled</h2>
          {past.map((b, i) => (
            <BookingCard key={b.id} booking={b} today={today} index={i} />
          ))}
        </section>
      )}
    </div>
  );
}