"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SociosAPI, Socio } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useUIStore } from "@/store/ui-store";
import { useForm } from "react-hook-form";
import { Plus, Trash2, Hash, Phone, User } from "lucide-react";
import { useState } from "react";

export default function SociosPage() {
  const queryClient = useQueryClient();
  const { isAddSocioModalOpen, setAddSocioModalOpen } = useUIStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Partial<Socio>>();

  const { data: socios, isLoading } = useQuery({
    queryKey: ["socios"],
    queryFn: SociosAPI.getAll,
  });

  const createMutation = useMutation({
    mutationFn: SociosAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["socios"] });
      setAddSocioModalOpen(false);
      reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: SociosAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["socios"] });
    },
  });

  const onSubmit = (data: Partial<Socio>) => {
    createMutation.mutate(data);
  };

  const handleDelete = (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar este cliente?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground mt-2">Administra los clientes del club.</p>
        </div>
        <Button onClick={() => setAddSocioModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          Nuevo Cliente
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          Cargando clientes...
        </div>
      ) : socios && socios.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {socios.map((socio) => (
            <Card key={socio.id} className="relative group overflow-hidden">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <User size={16} className="text-muted-foreground" />
                      {socio.nombre}
                    </h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <Hash size={14} />
                      Cédula: {socio.cedula}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <Phone size={14} />
                      {socio.telefono}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(socio.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 h-8 w-8 p-0"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-border rounded-xl text-muted-foreground">
          No hay clientes registrados.
        </div>
      )}

      <Modal
        isOpen={isAddSocioModalOpen}
        onClose={() => setAddSocioModalOpen(false)}
        title="Agregar Nuevo Cliente"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Nombre</label>
            <Input
              type="text"
              placeholder="Juan Pérez"
              {...register("nombre", { required: "El nombre es obligatorio" })}
            />
            {errors.nombre && <p className="text-xs text-red-600">{errors.nombre.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Cédula</label>
            <Input
              type="text"
              placeholder="V-12345678"
              {...register("cedula", { required: "La cédula es obligatoria" })}
            />
            {errors.cedula && <p className="text-xs text-red-600">{errors.cedula.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Teléfono</label>
            <Input
              type="text"
              placeholder="123456789"
              {...register("telefono", { required: "El teléfono es obligatorio" })}
            />
            {errors.telefono && <p className="text-xs text-red-600">{errors.telefono.message}</p>}
          </div>

          <div className="flex gap-4 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => setAddSocioModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Guardando..." : "Guardar Cliente"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
