"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { todayISO } from "@/lib/utils";

const STATUSES = ["Scheduled", "In Progress", "Awaiting Parts", "Completed"];

export function MaintenanceForm({ open, onClose, onSubmit, initial, equipmentList }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      equipmentId: equipmentList?.[0]?.id || "",
      issueType: "",
      reportedDate: todayISO(),
      daysToFix: 1,
      estimatedCost: 0,
      status: "Scheduled",
      technician: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) reset(initial || undefined);
  }, [open, initial, reset]);

  const submit = (values) => {
    onSubmit({
      ...values,
      daysToFix: Number(values.daysToFix) || 0,
      estimatedCost: Number(values.estimatedCost) || 0,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit maintenance" : "Log maintenance"}
      description="Capture downtime, fix cost and status for an equipment issue."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>
            {initial ? "Save" : "Add record"}
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(submit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <Select label="Equipment" {...register("equipmentId", { required: "Required" })} error={errors.equipmentId?.message}>
            {equipmentList.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} — {e.serial}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="Issue / maintenance type"
          placeholder="Hydraulic leak"
          {...register("issueType", { required: "Required" })}
          error={errors.issueType?.message}
        />
        <Select label="Status" {...register("status")}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Input
          type="date"
          label="Reported date"
          {...register("reportedDate")}
        />
        <Input
          type="number"
          label="Days to fix"
          min={0}
          {...register("daysToFix", { valueAsNumber: true })}
        />
        <Input
          type="number"
          label="Estimated cost (USD)"
          step="0.01"
          min={0}
          {...register("estimatedCost", { valueAsNumber: true })}
        />
        <Input label="Technician / vendor" {...register("technician")} />
        <div className="sm:col-span-2">
          <Textarea label="Notes" {...register("notes")} />
        </div>
      </form>
    </Modal>
  );
}

export default MaintenanceForm;
