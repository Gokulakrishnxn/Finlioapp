"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Spinner } from "./form";
import { Icon } from "./icons";
import { toast } from "./toast";
import { btn } from "./ui";
import { deleteCustomer, setCustomerArchived } from "@/app/app/customers/actions";

export default function CustomerActions({ id, archived, hasDocs }: { id: string; archived: boolean; hasDocs: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pending}
        className={btn("secondary")}
        onClick={() =>
          start(async () => {
            const res = await setCustomerArchived(id, !archived);
            toast(res.ok ? (archived ? "Customer restored" : "Customer archived") : res.error, res.ok ? "ok" : "error");
          })
        }
      >
        {pending ? <Spinner /> : <Icon name={archived ? "recurring" : "download"} size={16} />}
        {archived ? "Restore" : "Archive"}
      </button>
      {!hasDocs && (
        <button
          type="button"
          disabled={pending}
          className={btn("danger")}
          onClick={() => {
            if (!confirm("Delete this customer? This can't be undone.")) return;
            start(async () => {
              const res = await deleteCustomer(id);
              if (!res.ok) return toast(res.error, "error");
              toast("Customer deleted");
              router.push("/app/customers");
            });
          }}
        >
          <Icon name="trash" size={16} /> Delete
        </button>
      )}
    </>
  );
}
