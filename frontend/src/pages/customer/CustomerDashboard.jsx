import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  LogIn,
  LogOut,
  Search,
  Star,
  History,
  BedDouble,
  BedSingle,
  Crown,
  CalendarDays,
  Loader2,
} from "lucide-react";
import { getMyBookings, getAvailableRooms } from "../../services/myService";
import { getRooms } from "../../services/roomService";
import BookRoomModal from "../../components/BookRoomModal";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import { inputClass } from "../../utils/styles";
import {
  money,
  pretty,
  formatDate,
  nightsBetween,
  todayString,
  displayStatus,
} from "../../utils/format";

const typeIcon = { SINGLE: BedSingle, DOUBLE: BedDouble, SUITE: Crown };
const typeRank = { SUITE: 3, DOUBLE: 2, SINGLE: 1 };

function RoomMiniCard({ room, onBook, index = 0 }) {
  const Icon = typeIcon[room.type] || BedDouble;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index * 0.05, 0.3) } }}
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Icon size={22} />
        </div>
        <Badge tone="green">Available</Badge>
      </div>
      <h3 className="mt-4 text-lg font-semibold">Room {room.roomNumber}</h3>
      <p className="text-sm text-slate-500">{pretty(room.type)} room</p>
      <p className="mt-3 text-xl font-bold text-brand-700">
        {money(room.pricePerNight)}
        <span className="text-sm font-normal text-slate-500"> / night</span>
      </p>
      <Button className="mt-4 w-full" size="sm" onClick={() => onBook(room)}>
        Book this room
      </Button>
    </motion.div>
  );
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const today = todayString();

  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [dates, setDates] = useState({ checkIn: "", checkOut: "" });
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [bookingRoom, setBookingRoom] = useState(null);

  const loadData = async () => {
    try {
      const [b, r] = await Promise.all([getMyBookings(), getRooms()]);
      setBookings(b.data);
      setRooms(r.data);
    } catch {
      toast.error("Could not load your page. The server may be waking up, please refresh in a minute.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const search = async () => {
    setSearchError("");
    if (!dates.checkIn || !dates.checkOut) {
      setSearchError("Please choose both dates.");
      return;
    }
    if (nightsBetween(dates.checkIn, dates.checkOut) <= 0) {
      setSearchError("Check-out must be after check-in.");
      return;
    }
    setSearching(true);
    try {
      const res = await getAvailableRooms(dates.checkIn, dates.checkOut);
      setResults(res.data);
    } catch (err) {
      setSearchError(err.response?.data?.error || "Could not check availability.");
    } finally {
      setSearching(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    search();
  };

  const handleBooked = () => {
    loadData();
    if (results !== null) search();
  };

  // Stay: current stay first, otherwise the next one
  const active = bookings.filter((b) => b.status !== "CANCELLED");
  const current = active.find((b) => b.checkInDate <= today && b.checkOutDate > today);
  const upcoming = active
    .filter((b) => b.checkInDate > today)
    .sort((a, b) => a.checkInDate.localeCompare(b.checkInDate))[0];
  const stay = current || upcoming;

  const past = bookings
    .filter((b) => b.checkOutDate <= today || b.status === "CANCELLED")
    .slice(0, 5);

  const topPicks = [...rooms]
    .filter((r) => r.status !== "MAINTENANCE")
    .sort(
      (a, b) =>
        typeRank[b.type] - typeRank[a.type] || Number(b.pricePerNight) - Number(a.pricePerNight)
    )
    .slice(0, 3);

  const defaultPhone = bookings[0]?.customer?.phone || "";
  const firstName = user.fullName?.split(" ")[0];

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold">Welcome, {firstName} 👋</h1>
        <p className="text-sm text-slate-500">Find a room and manage your stays.</p>
      </div>

      {/* Your stay */}
      <section>
        <h2 className="mb-3 font-semibold">{current ? "Your stay right now" : "Your next stay"}</h2>
        {loading ? (
          <Skeleton className="h-32 w-full rounded-2xl" />
        ) : stay ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-4 rounded-2xl bg-linear-to-br from-brand-600 to-brand-800 p-6 text-white shadow-sm sm:grid-cols-3"
          >
            <div className="flex items-center gap-3">
              <LogIn size={22} className="text-brand-200" />
              <div>
                <p className="text-xs uppercase tracking-wide text-brand-200">Check-in</p>
                <p className="font-semibold">{formatDate(stay.checkInDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LogOut size={22} className="text-brand-200" />
              <div>
                <p className="text-xs uppercase tracking-wide text-brand-200">Check-out</p>
                <p className="font-semibold">{formatDate(stay.checkOutDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CalendarDays size={22} className="text-brand-200" />
              <div>
                <p className="text-xs uppercase tracking-wide text-brand-200">
                  Room {stay.room.roomNumber} · {pretty(stay.room.type)}
                </p>
                <p className="font-semibold">
                  {current
                    ? `Ends in ${nightsBetween(today, stay.checkOutDate)} day(s)`
                    : `Starts in ${nightsBetween(today, stay.checkInDate)} day(s)`}
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            You have no upcoming stay. Check availability below to book a room.
          </div>
        )}
      </section>

      {/* Availability */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold">Check availability</h2>
        <p className="text-sm text-slate-500">Pick your dates to see the rooms that are free.</p>

        <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Check-in</span>
            <input
              type="date"
              className={inputClass}
              min={today}
              value={dates.checkIn}
              onChange={(e) => setDates({ ...dates, checkIn: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Check-out</span>
            <input
              type="date"
              className={inputClass}
              min={dates.checkIn || today}
              value={dates.checkOut}
              onChange={(e) => setDates({ ...dates, checkOut: e.target.value })}
            />
          </label>
          <Button type="submit" icon={searching ? Loader2 : Search} disabled={searching}>
            {searching ? "Searching..." : "Search rooms"}
          </Button>
        </form>

        {searchError && <p className="mt-3 text-sm text-red-600">{searchError}</p>}

        {results !== null && (
          <div className="mt-6">
            <p className="mb-3 text-sm text-slate-500">
              {results.length} room(s) available for {nightsBetween(dates.checkIn, dates.checkOut)} night(s)
            </p>
            {results.length === 0 ? (
              <p className="rounded-xl bg-slate-50 py-8 text-center text-sm text-slate-500">
                No rooms are free on these dates. Try different dates.
              </p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((room, i) => (
                  <RoomMiniCard key={room.id} room={room} index={i} onBook={setBookingRoom} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Top picks */}
      <section>
        <h2 className="flex items-center gap-2 font-semibold">
          <Star size={18} className="text-amber-500" /> Top picks
        </h2>
        <p className="mb-3 text-sm text-slate-500">Our premium rooms, ranked by room type and price.</p>
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : topPicks.length === 0 ? (
          <p className="text-sm text-slate-500">No rooms to show yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {topPicks.map((room, i) => (
              <RoomMiniCard key={room.id} room={room} index={i} onBook={setBookingRoom} />
            ))}
          </div>
        )}
      </section>

      {/* Previous bookings */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-semibold">
            <History size={18} /> Previous bookings
          </h2>
          <Link to="/my-bookings" className="text-sm font-medium text-brand-600 hover:underline">
            View all
          </Link>
        </div>

        {!loading && past.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">No previous bookings yet.</p>
        )}

        <ul className="divide-y divide-slate-100">
          {past.map((b) => {
            const status = displayStatus(b, today);
            return (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium">
                    Room {b.room.roomNumber} · {pretty(b.room.type)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(b.checkInDate)} → {formatDate(b.checkOutDate)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold">{money(b.totalAmount)}</span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <BookRoomModal
        open={!!bookingRoom}
        onClose={() => setBookingRoom(null)}
        room={bookingRoom}
        defaultDates={dates}
        defaultPhone={defaultPhone}
        onBooked={handleBooked}
      />
    </div>
  );
}