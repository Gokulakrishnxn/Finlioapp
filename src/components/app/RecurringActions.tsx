"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteSchedule, runJobsNow, setScheduleActive } from "@/app/app/invoices/recurring/actions";
import { Dialog, Spinner } from "./form";
import { Icon } from "./icons";
import { toast } from "./toast";
import { btn } from "./ui";

export function RunNowButton() {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={btn("secondary")}
      onClick={() =>
        start(async () => {
          const res = await runJobsNow();
          if (!res.ok) return toast(res.error, "error");
          const n = res.data!.invoices_created;
          toast(n ? `${n} ${n === 1 ? "invoice" : "invoices"} created` : "Nothing due today");
        })
      }
    >
      {pending ? <Spinner /> : <Icon name="zap" size={15} />}
      Run due schedules
    </button>
  );
}

export function ScheduleControls({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pending}
        className={btn("secondary")}
        onClick={() =>
          start(async () => {
            const res = await setScheduleActive(id, !active);
            toast(res.ok ? (active ? "Schedule paused" : "Schedule resumed") : res.error, res.ok ? "ok" : "error");
          })
        }
      >
        <Icon name={active ? "pause" : "play"} size={15} />
        {active ? "Pause" : "Resume"}
      </button>
      <button type="button" aria-label="Delete schedule" className={btn("ghost")} onClick={() => setConfirm(true)}>
        <Icon name="trash" size={16} />
      </button>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Delete this schedule?" description="No more invoices will be created from it. Invoices it already created stay as they are.">
        <div className="flex justify-end gap-2">
          <button type="button" className={btn("ghost")} onClick={() => setConfirm(false)}>
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            className={btn("danger")}
            onClick={() =>
              start(async () => {
                const res = await deleteSchedule(id);
                if (!res.ok) return toast(res.error, "error");
                toast("Schedule deleted");
                router.push("/app/invoices/recurring");
              })
            }
          >
            {pending && <Spinner />}
            Delete schedule
          </button>
        </div>
      </Dialog>
    </>
  );
}
