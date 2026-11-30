import { motion } from "motion/react";
import { Hotel, CheckCircle2 } from "lucide-react";

const features = [
  "Manage rooms and availability",
  "Track customers and their stays",
  "Smart booking with date-clash check",
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: animated brand panel (hidden on small screens) */}
      <div className="relative hidden overflow-hidden bg-linear-to-br from-brand-600 to-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <motion.div
          className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10"
          animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-white/10"
          animate={{ y: [0, -30, 0], x: [0, -20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <Hotel size={22} />
          </div>
          <span className="text-xl font-bold">HotelHub</span>
        </div>

        <div className="relative">
          <motion.h2
            className="text-4xl font-bold leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Run your hotel
            <br />
            smarter, not harder.
          </motion.h2>

          <ul className="mt-8 space-y-4">
            {features.map((text, i) => (
              <motion.li
                key={text}
                className="flex items-center gap-3 text-brand-100"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
              >
                <CheckCircle2 size={20} className="text-white" />
                {text}
              </motion.li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-brand-200">© HotelHub</p>
      </div>

      {/* Right: the form */}
      <div className="flex items-center justify-center bg-slate-50 px-6 py-12">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Hotel size={20} />
            </div>
            <span className="text-lg font-bold">
              Hotel<span className="text-brand-600">Hub</span>
            </span>
          </div>

          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}