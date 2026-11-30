import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Modal from "../components/ui/Modal";
import Field from "../components/ui/Field";
import Skeleton from "../components/ui/Skeleton";
import useToast from "../hooks/useToast";
import { inputClass } from "../utils/styles";
import { statusTone } from "../utils/statusTone";

export default function UiTest() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const fakeSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpen(false);
      toast.success("Saved successfully");
    }, 1200);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">UI kit test</h1>

      <section className="space-y-3">
        <h2 className="font-semibold">Buttons</h2>
        <div className="flex flex-wrap gap-3">
          <Button icon={Plus} onClick={() => setOpen(true)}>Open modal</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger" icon={Trash2}>Delete</Button>
          <Button variant="ghost">Ghost</Button>
          <Button loading>Loading</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Badges</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(statusTone).map(([status, tone]) => (
            <Badge key={status} tone={tone}>{status}</Badge>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Toasts</h2>
        <div className="flex gap-3">
          <Button onClick={() => toast.success("Room added")}>Success toast</Button>
          <Button variant="danger" onClick={() => toast.error("Something went wrong")}>
            Error toast
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Skeleton loading</h2>
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title="Sample form">
        <div className="space-y-4">
          <Field label="Room number">
            <input className={inputClass} placeholder="e.g. 101" />
          </Field>
          <Field label="Price per night" error="Price must be greater than 0">
            <input className={inputClass} type="number" placeholder="2500" />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button loading={loading} onClick={fakeSave}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}