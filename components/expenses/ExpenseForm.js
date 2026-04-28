"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { todayISO } from "@/lib/utils";

const CATEGORIES = ["Site", "Team", "Others"];
const PAYMENT = ["Bank Transfer", "Card", "Cash", "Check"];

export function ExpenseForm({ open, onClose, onSubmit, initial, projectId }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      category: "Site",
      description: "",
      vendor: "",
      amount: 0,
      date: todayISO(),
      paymentMethod: "Bank Transfer",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) reset(initial || undefined);
  }, [open, initial, reset]);

  const submit = (values) => {
    onSubmit({
      ...values,
      projectId: initial?.projectId || projectId,
      amount: Number(values.amount) || 0,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit expense" : "Log expense"}
      description="Track money flowing out on the active project."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>
            {initial ? "Save" : "Add expense"}
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(submit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Select label="Category" {...register("category")}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Input type="date" label="Date" {...register("date")} />
        <div className="sm:col-span-2">
          <Input
            label="Description"
            placeholder="Concrete pour - level 6"
            {...register("description", { required: "Required" })}
            error={errors.description?.message}
          />
        </div>
        <Input label="Vendor" placeholder="Acme Supply" {...register("vendor")} />
        <Input
          type="number"
          label="Amount (USD)"
          step="0.01"
          min={0}
          {...register("amount", { valueAsNumber: true, required: "Required" })}
          error={errors.amount?.message}
        />
        <Select label="Payment method" {...register("paymentMethod")}>
          {PAYMENT.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <div className="sm:col-span-2">
          <Textarea
            label="Notes"
            placeholder="Approved by PM, attached PO #…"
            {...register("notes")}
          />
        </div>
      </form>
    </Modal>
  );
}

export default ExpenseForm;
