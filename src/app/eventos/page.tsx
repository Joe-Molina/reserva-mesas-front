"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { EventosAPI } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useUIStore } from "@/store/ui-store";
import { useForm } from "react-hook-form";
import { Plus, Trash2, Calendar, LayoutGrid, ArrowRight } from "lucide-react";
import Link from "next/link";

interface CreateEventoForm {
  nombre: string;
  descripcion?: string;
  fechaEvento: string;
  cantMesas: number;
  cantSillasPorMesa: number;
}

export default function EventosPage() {
  const queryClient = useQueryClient();
  const { isAddEventoModalOpen, setAddEventoModalOpen } = useUIStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateEventoForm>({
    defaultValues: {
      cantMesas: 10,
      cantSillasPorMesa: 6
    }
  });

  const { data: eventos, isLoading } = useQuery({
    queryKey: ["eventos"],
    queryFn: EventosAPI.getAll,
  });

  const createMutation = useMutation({
    mutationFn: EventosAPI.createWithLayout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventos"] });
      setAddEventoModalOpen(false);
      reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: EventosAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventos"] });
    },
  });

  const onSubmit = (data: CreateEventoForm) => {
    // API expects values to be numbers
    createMutation.mutate({
      ...data,
      cantMesas: Number(data.cantMesas),
      cantSillasPorMesa: Number(data.cantSillasPorMesa),
      fechaEvento: new Date(data.fechaEvento).toISOString()
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar este evento?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Eventos</h1>
          <p className="text-muted-foreground mt-2">Crea y gestiona tus eventos de reserva.</p>
        </div>
        <Button onClick={() => setAddEventoModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          Nuevo Evento
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          Cargando eventos...
        </div>
      ) : eventos && eventos.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {eventos.map((evento) => (
            <Card key={evento.id} className="relative group overflow-hidden flex flex-col justify-between">
              <div>
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div className="space-y-1">
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <Calendar size={18} className="text-muted-foreground" />
                      {evento.nombre}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {new Date(evento.fechaEvento).toLocaleDateString("es-ES", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(evento.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 h-8 w-8 p-0"
                  >
                    <Trash2 size={16} />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {evento.descripcion && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{evento.descripcion}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs font-semibold px-2 py-1 rounded bg-muted w-fit">
                    <LayoutGrid size={12} />
                    {evento.estado}
                  </div>
                </CardContent>
              </div>
              <div className="p-6 pt-0 mt-auto">
                <Link href={`/eventos/${evento.id}`}>
                  <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                    Gestionar Mesas
                    <ArrowRight size={14} />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-border rounded-xl text-muted-foreground">
          No hay eventos registrados.
        </div>
      )}

      <Modal
        isOpen={isAddEventoModalOpen}
        onClose={() => setAddEventoModalOpen(false)}
        title="Crear Nuevo Evento (Con Distribución)"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Nombre del Evento</label>
            <Input
              type="text"
              placeholder="Ej. Cena de Gala"
              {...register("nombre", { required: "El nombre es obligatorio" })}
            />
            {errors.nombre && <p className="text-xs text-red-600">{errors.nombre.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Descripción</label>
            <Input
              type="text"
              placeholder="Descripción del evento..."
              {...register("descripcion")}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Fecha y Hora</label>
            <Input
              type="datetime-local"
              {...register("fechaEvento", { required: "La fecha es obligatoria" })}
            />
            {errors.fechaEvento && <p className="text-xs text-red-600">{errors.fechaEvento.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Cant. Mesas</label>
              <Input
                type="number"
                min="1"
                max="100"
                {...register("cantMesas", { required: true, min: 1 })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sillas por Mesa</label>
              <Input
                type="number"
                min="1"
                max="20"
                {...register("cantSillasPorMesa", { required: true, min: 1 })}
              />
            </div>
          </div>

          <div className="flex gap-4 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => setAddEventoModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Generando..." : "Crear Evento"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
