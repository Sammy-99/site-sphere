"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { todayISO } from "@/lib/utils";

const STATUSES = ["In Use", "Idle", "Maintenance", "Out of Order"];
const TYPES = [
  "Crane",
  "Excavator",
  "Bulldozer",
  "Forklift",
  "Generator",
  "Pump",
  "Lift",
  "Welder",
  "Other",
];

export function EquipmentForm({ open, onClose, onSubmit, initial, projectId }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      type: "Crane",
      serial: "",
      purchaseDate: todayISO(),
      status: "In Use",
      location: "",
      operator: "",
      hoursLogged: 0,
    },
  });

  useEffect(() => {
    if (open) reset(initial || undefined);
  }, [open, initial, reset]);

  const submit = (values) => {
    onSubmit({
      ...values,
      projectId: initial?.projectId || projectId,
      hoursLogged: Number(values.hoursLogged) || 0,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit equipment" : "Add equipment"}
      description="Track machinery linked to this project."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>
            {initial ? "Save" : "Add"}
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(submit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Input
          label="Name / model"
          placeholder="Tower Crane TC-7032"
          {...register("name", { required: "Required" })}
          error={errors.name?.message}
        />
        <Select label="Type" {...register("type")}>
          {TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
        <Input label="Serial #" placeholder="TC7032-901" {...register("serial")} />
        <Select label="Status" {...register("status")}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Input label="Location" placeholder="Tower A, Roof" {...register("location")} />
        <Input label="Operator" placeholder="Marcus Diaz" {...register("operator")} />
        <Input
          type="number"
          label="Hours logged"
          min={0}
          {...register("hoursLogged", { valueAsNumber: true })}
        />
        <Input
          type="date"
          label="Purchase / acquired"
          {...register("purchaseDate")}
        />
      </form>
    </Modal>
  );
}

export default EquipmentForm;
