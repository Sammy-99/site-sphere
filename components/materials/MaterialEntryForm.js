"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { todayISO } from "@/lib/utils";
import { schemaFor, getMaterialType } from "@/lib/schemas";

export function MaterialEntryForm({ open, onClose, onSubmit, initial, materialId, projectId }) {
  const schema = schemaFor(materialId);
  const matType = getMaterialType(materialId);

  const defaults = {
    date: todayISO(),
    quantity: 0,
    unitCost: 0,
    supplier: "",
    vendor: "",
    vehicle: "",
    grade: "",
    diameter: "",
    site: "",
    notes: "",
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: defaults });

  useEffect(() => {
    if (open) reset(initial || defaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial, materialId]);

  const submit = (values) => {
    onSubmit({
      ...values,
      materialId,
      projectId: initial?.projectId || projectId,
      quantity: Number(values.quantity) || 0,
      unitCost: Number(values.unitCost) || 0,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? `Edit ${matType?.label || "material"} entry` : `Log ${matType?.label || "material"} usage`}
      description={`Daily log entry — fields tailored to ${matType?.label}.`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>
            {initial ? "Save" : "Add entry"}
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(submit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {schema.columns.map((col) => {
          const common = {
            key: col.key,
            label: col.label + (col.required ? " *" : ""),
            ...(col.type === "date" ? { type: "date" } : col.type === "number" ? { type: "number", step: "0.01", min: 0 } : {}),
          };
          if (col.key === "notes") {
            return (
              <div key={col.key} className="sm:col-span-2">
                <Textarea label={col.label} {...register(col.key)} />
              </div>
            );
          }
          return (
            <Input
              key={col.key}
              {...common}
              {...register(col.key, col.required ? { required: "Required" } : {})}
              error={errors[col.key]?.message}
            />
          );
        })}
      </form>
    </Modal>
  );
}

export default MaterialEntryForm;
