import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { animate, motion } from "motion/react";
import {
  BedDouble,
  CalendarCheck,
  CircleDollarSign,
  Percent,
  LogIn,
  LogOut,
  Users,
  ArrowRight,
  Plus,
  Wrench,
  DoorOpen,
} from "lucide-react";
import { getRooms } from "../../services/roomService";
import { getBookings } from "../../services/bookingService";
import { getCustomers } from "../../services/customerService";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";
import useAuth from "../../hooks/useAuth";
import { statusTone } from "../../utils/statusTone";

const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;
const plain = (v) => Math.round(v).toLocaleString("en-IN");

const pretty = (value) => {
  const text = value.toLowerCase().replace("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

function Counter({ value, format = plain }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [value]);

  return <>{format(display)}</>;
}

function StatCard({ icon: Icon, label, value, format, index, loading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { delay: index * 0.06 } }}
      whileHover={{ y: -3 }}
      className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon size={22} />
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        {loading ? (
          <Skeleton className="mt-1 h-7 w-20" />
        ) : (
          <p className="text-2xl font-bold">
            <Counter value={value} format={format} />
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staffData, setStaffData] = useState(true);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [r, b, c] = await Promise.allSettled([getRooms(), getBookings(), getCustomers()]);

      if (r.status === "fulfilled") {
        setRooms(r.value.data);
      } else {
        setError(true);
      }

      if (b.status === "fulfilled" && c.status === "fulfilled") {
        setBookings(b.value.data);
        setCustomers(c.value.data);
      } else {
        setStaffData(false);
      }
      setLoading(false);
    };
    load();
  }, []);

  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user.fullName?.split(" ")[0];

  // Room figures
  const countByStatus = (status) => rooms.filter((r) => r.status === status).length;
  const roomStatuses = [
    { key: "AVAILABLE", color: "bg-emerald-500" },
    { key: "OCCUPIED", color: "bg-red-500" },
    { key: "MAINTENANCE", color: "bg-amber-500" },
  ];

  // Booking figures (staff and admin only)
  const activeBookings = bookings.filter((b) => b.status !== "CANCELLED");
  const occupiedToday = new Set(
    activeBookings
      .filter((b) => b.checkInDate <= today && b.checkOutDate > today)
      .map((b) => b.room.id)
  ).size;
  const occupancy = rooms.length ? Math.round((occupiedToday / rooms.length) * 100) : 0;
  const revenue = activeBookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);
  const confirmed = bookings.filter((b) => b.status === "CONFIRMED").length;
  const arriving = bookings.filter((b) => b.status === "CONFIRMED" && b.checkInDate === today).length;
  const leaving = activeBookings.filter((b) => b.checkOutDate === today).length;

  // Revenue for the last 6 months, grouped by check-in month
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const total = activeBookings
      .filter((b) => b.checkInDate.startsWith(key))
      .reduce((sum, b) => sum + Number(b.totalAmount), 0);
    return { label: d.toLocaleString("en-IN", { month: "short" }), total };
  });
  const maxMonth = Math.max(...months.map((m) => m.total), 1);

  const recent = [...bookings].sort((a, b) => b.id - a.id).slice(0, 5);

  const cards = staffData
    ? [
        { icon: Percent, label: "Occupancy today", value: occupancy, format: (v) => `${Math.round(v)}%` },
        { icon: CircleDollarSign, label: "Total revenue", value: revenue, format: (v) => money(Math.round(v)) },
        { icon: CalendarCheck, label: "Confirmed bookings", value: confirmed },
        { icon: Users, label: "Customers", value: customers.length },
        { icon: LogIn, label: "Arriving today", value: arriving },
        { icon: LogOut, label: "Leaving today", value: leaving },
      ]
    : [
        { icon: BedDouble, label: "Total rooms", value: rooms.length },
        { icon: DoorOpen, label: "Available rooms", value: countByStatus("AVAILABLE") },
        { icon: Wrench, label: "Under maintenance", value: countByStatus("MAINTENANCE") },
      ];

  if (error) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="font-semibold">Could not load the dashboard</p>
        <p className="mt-2 text-sm text-slate-500">
          The server may be starting up (this can take up to a minute). Please refresh in a moment.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-sm text-slate-500">Here is what's happening at your hotel today.</p>
        </div>
        {staffData && (
          <Link
            to="/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
          >
            <Plus size={16} />
            New booking
          </Link>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, i) => (
          <StatCard key={card.label} index={i} loading={loading} {...card} />
        ))}
      </div>

      {/* Chart and room status */}
      <div className="grid gap-6 lg:grid-cols-3">
        {staffData && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="font-semibold">Revenue, last 6 months</h2>
            <p className="text-sm text-slate-500">Based on check-in dates, cancelled bookings excluded</p>

            <div className="mt-6 flex h-44 items-end gap-3">
              {months.map((m) => (
                <div key={m.label} className="flex h-full flex-1 items-end" title={money(m.total)}>
                  <motion.div
                    className="w-full rounded-t-lg bg-brand-500"
                    initial={{ height: 0 }}
                    animate={{ height: `${(m.total / maxMonth) * 100}%` }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    style={{ minHeight: m.total > 0 ? 4 : 0 }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-3">
              {months.map((m) => (
                <div key={m.label} className="flex-1 text-center text-xs text-slate-500">
                  <p>{m.label}</p>
                  <p className="font-medium text-slate-700">{m.total > 0 ? money(m.total) : "-"}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${staffData ? "" : "lg:col-span-3"}`}>
          <h2 className="font-semibold">Room status</h2>
          <p className="text-sm text-slate-500">{rooms.length} rooms in total</p>

          <div className="mt-6 space-y-5">
            {roomStatuses.map(({ key, color }) => {
              const count = countByStatus(key);
              const percent = rooms.length ? (count / rooms.length) * 100 : 0;
              return (
                <div key={key}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium">{pretty(key)}</span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      className={`h-full rounded-full ${color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {!staffData && !loading && (
            <p className="mt-6 text-sm text-slate-500">
              Bookings and customers are visible to hotel staff only.
            </p>
          )}
        </div>
      </div>

      {/* Recent bookings */}
      {staffData && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent bookings</h2>
            <Link
              to="/bookings"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {!loading && recent.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">No bookings yet.</p>
          )}

          <ul className="divide-y divide-slate-100">
            {recent.map((b, i) => (
              <motion.li
                key={b.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0, transition: { delay: 0.2 + i * 0.06 } }}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">
                    {b.customer.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{b.customer.fullName}</p>
                    <p className="text-xs text-slate-500">
                      Room {b.room.roomNumber} · {formatDate(b.checkInDate)} → {formatDate(b.checkOutDate)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold">{money(b.totalAmount)}</span>
                  <Badge tone={statusTone[b.status]}>{pretty(b.status)}</Badge>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}