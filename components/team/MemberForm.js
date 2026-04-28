"use client";

import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { todayISO } from "@/lib/utils";

const ROLES = ["Admin", "Manager", "Engineer", "Operator", "Worker", "Safety"];
const STATUSES = ["Active", "On Leave", "Inactive"];

export function MemberForm({ open, onClose, onSubmit, initial, projectId }) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      role: "Worker",
      email: "",
      phone: "",
      hourlyRate: 0,
      status: "Active",
      certifications: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "certifications",
  });

  useEffect(() => {
    if (open) reset(initial || undefined);
  }, [open, initial, reset]);

  const submit = (values) => {
    onSubmit({
      ...values,
      projectId: initial?.projectId || projectId,
      hourlyRate: Number(values.hourlyRate) || 0,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit team member" : "Add team member"}
      description="Crew assignment, role, and certifications."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>
            {initial ? "Save" : "Add member"}
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(submit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Input
          label="Full name"
          {...register("name", { required: "Required" })}
          error={errors.name?.message}
        />
        <Select label="Role" {...register("role")}>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </Select>
        <Input
          type="email"
          label="Email"
          placeholder="name@company.com"
          {...register("email")}
        />
        <Input label="Phone" placeholder="+1 555 555 0100" {...register("phone")} />
        <Input
          type="number"
          label="Hourly rate (USD)"
          step="0.01"
          min={0}
          {...register("hourlyRate", { valueAsNumber: true })}
        />
        <Select label="Status" {...register("status")}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>

        <div className="sm:col-span-2 mt-2">
          <div className="flex items-center justify-between">
            <p className="label-base mb-0">Certifications</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={Plus}
              onClick={() => append({ name: "", expiresOn: todayISO() })}
            >
              Add cert
            </Button>
          </div>
          {fields.length === 0 ? (
            <p className="mt-1 text-xs text-ink-mute">
              None yet. Add OSHA, PMP, PE, equipment licenses, etc.
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {fields.map((f, i) => (
                <div key={f.id} className="grid grid-cols-1 gap-2 rounded-xl border border-line p-2 sm:grid-cols-[1fr_180px_auto]">
                  <Input
                    placeholder="Cert name (OSHA 30)"
                    {...register(`certifications.${i}.name`)}
                  />
                  <Input type="date" {...register(`certifications.${i}.expiresOn`)} />
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="rounded-lg border border-line bg-surface p-2 text-ink-mute hover:bg-danger-50 hover:text-danger-600"
                    aria-label="Remove certification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default MemberForm;
