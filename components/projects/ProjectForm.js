"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { todayISO } from "@/lib/utils";
import { format, addDays } from "date-fns";

const STATUSES = ["Planning", "Active", "On Hold", "Completed"];

export function ProjectForm({ open, onClose, onSubmit, initial }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      code: "",
      client: "",
      location: "",
      status: "Planning",
      manager: "",
      budget: 100000,
      progress: 0,
      startDate: todayISO(),
      endDate: format(addDays(new Date(), 180), "yyyy-MM-dd"),
      description: "",
    },
  });

  useEffect(() => {
    if (open) reset(initial || undefined);
  }, [open, initial, reset]);

  const submit = (values) => {
    onSubmit({
      ...values,
      budget: Number(values.budget) || 0,
      progress: Number(values.progress) || 0,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit project" : "Create project"}
      description="Track scope, dates, and budget for this job site."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>
            {initial ? "Save changes" : "Create project"}
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(submit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Input
          label="Project name"
          placeholder="Riverview Towers"
          {...register("name", { required: "Required" })}
          error={errors.name?.message}
        />
        <Input
          label="Project code"
          placeholder="RVT-2026"
          {...register("code", { required: "Required" })}
          error={errors.code?.message}
        />
        <Input label="Client" placeholder="Metro Realty" {...register("client")} />
        <Input label="Location" placeholder="City, State" {...register("location")} />
        <Input label="Manager" placeholder="Project manager name" {...register("manager")} />
        <Select label="Status" {...register("status")}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Input
          type="number"
          label="Budget (USD)"
          min={0}
          {...register("budget", { valueAsNumber: true })}
        />
        <Input
          type="number"
          label="Progress (%)"
          min={0}
          max={100}
          {...register("progress", { valueAsNumber: true })}
        />
        <Input type="date" label="Start date" {...register("startDate")} />
        <Input type="date" label="End date" {...register("endDate")} />
        <div className="sm:col-span-2">
          <Textarea
            label="Description"
            placeholder="Scope notes, key milestones…"
            {...register("description")}
          />
        </div>
      </form>
    </Modal>
  );
}

export default ProjectForm;
