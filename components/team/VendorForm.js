"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

const CATEGORIES = ["Materials", "Equipment", "Maintenance", "Fuel", "Services", "Other"];

export function VendorForm({ open, onClose, onSubmit, initial, projectId }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      category: "Materials",
      contact: "",
      email: "",
      phone: "",
      rating: 4,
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
      rating: Number(values.rating) || 0,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit vendor" : "Add vendor"}
      description="Track suppliers, sub-contractors and service providers."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>
            {initial ? "Save" : "Add vendor"}
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(submit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Input
          label="Vendor name"
          {...register("name", { required: "Required" })}
          error={errors.name?.message}
        />
        <Select label="Category" {...register("category")}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Input label="Contact person" {...register("contact")} />
        <Input
          type="number"
          label="Rating (0-5)"
          step="0.1"
          min={0}
          max={5}
          {...register("rating", { valueAsNumber: true })}
        />
        <Input type="email" label="Email" {...register("email")} />
        <Input label="Phone" {...register("phone")} />
        <div className="sm:col-span-2">
          <Textarea label="Notes" {...register("notes")} />
        </div>
      </form>
    </Modal>
  );
}

export default VendorForm;
