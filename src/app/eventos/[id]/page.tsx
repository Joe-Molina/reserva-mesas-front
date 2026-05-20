"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { EventosAPI, SociosAPI, MesasAPI, SillasAPI, Mesa, Socio } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, Check, AlertCircle, Plus, Trash2, Edit2 } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

export default function EventoDetallePage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const eventId = Number(params.id);

  const [selectedMesa, setSelectedMesa] = useState<Mesa | null>(null);
  const [newSillaName, setNewSillaName] = useState("");

  const { data: evento, isLoading: loadingEvento } = useQuery({
    queryKey: ["evento", eventId],
    queryFn: () => EventosAPI.getById(eventId),
    enabled: !!eventId,
  });

  const { data: socios } = useQuery({
    queryKey: ["socios"],
    queryFn: SociosAPI.getAll,
  });

  // Re-fetch current selected mesa details when updating
  const { data: mesaDetalle } = useQuery({
    queryKey: ["mesa", selectedMesa?.id],
    queryFn: () => MesasAPI.getById(selectedMesa!.id),
    enabled: !!selectedMesa?.id,
  });

  const {data: sillas} = useQuery({
    queryKey: ["silla"],
    queryFn: () => SillasAPI.getAll(),
  });

  const updateMesaMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Mesa> }) => MesasAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evento", eventId] });
      queryClient.invalidateQueries({ queryKey: ["mesa", selectedMesa?.id] });
      // update selectedMesa state
      if (selectedMesa) {
        setSelectedMesa((prev) => prev ? { ...prev, ...mesaDetalle } : null);
      }
    },
  });

  const addSillaMutation = useMutation({
    mutationFn: SillasAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evento", eventId] });
      queryClient.invalidateQueries({ queryKey: ["mesa", selectedMesa?.id] });
      setNewSillaName("");
    },
  });

  const deleteSillaMutation = useMutation({
    mutationFn: ({ reservacionId, name }: { reservacionId: number; name: string }) =>
      SillasAPI.delete(reservacionId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evento", eventId] });
      queryClient.invalidateQueries({ queryKey: ["mesa", selectedMesa?.id] });
    },
  });

  const updateSillaMutation = useMutation({
    mutationFn: ({ reservacionId, name, newName }: { reservacionId: number; name: string; newName: string }) =>
      SillasAPI.update(reservacionId, name, newName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evento", eventId] });
      queryClient.invalidateQueries({ queryKey: ["mesa", selectedMesa?.id] });
    },
  });

  const handleEditSilla = (name: string) => {
    if (!selectedMesa) return;
    const newName = prompt("Modificar nombre de la silla:", name);
    if (newName && newName.trim() && newName !== name) {
      updateSillaMutation.mutate({
        reservacionId: selectedMesa.id,
        name,
        newName: newName.trim(),
      });
    }
  };

  if (loadingEvento) {
    return <div className="p-8 text-center text-muted-foreground">Cargando detalles del evento...</div>;
  }

  if (!evento) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-red-600">Evento no encontrado.</p>
        <Button onClick={() => router.push("/eventos")}>Volver a Eventos</Button>
      </div>
    );
  }

  const handleSocioChange = (socioIdVal: string) => {
    if (!selectedMesa) return;
    const socioId = socioIdVal === "" ? null : Number(socioIdVal);
    updateMesaMutation.mutate({
      id: selectedMesa.id,
      data: { socioId },
    });
  };

  const handleEstadoChange = (estado: string) => {
    if (!selectedMesa) return;
    updateMesaMutation.mutate({
      id: selectedMesa.id,
      data: { estado },
    });
  };

  const handleAddSilla = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMesa || !newSillaName.trim()) return;
    addSillaMutation.mutate({
      reservacionId: selectedMesa.id,
      name: newSillaName.trim(),
    });
  };

  const handleDeleteSilla = (name: string) => {
    if (!selectedMesa) return;
    if (confirm(`¿Eliminar la silla "${name}"?`)) {
      deleteSillaMutation.mutate({ reservacionId: selectedMesa.id, name });
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Link href="/eventos">
          <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-full">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{evento.nombre}</h1>
          <p className="text-muted-foreground mt-2">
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
      </div>

      <div className="border border-border rounded-xl p-6 bg-muted/30">
        <h2 className="font-semibold text-lg mb-2">Detalles del Evento</h2>
        <p className="text-sm text-muted-foreground">{evento.descripcion || "Sin descripción."}</p>
        <div className="mt-4 text-xs font-semibold text-muted-foreground">
          Estado: <span className="text-foreground">{evento.estado}</span>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          Distribución de Mesas
          <span className="text-xs bg-muted px-2.5 py-0.5 rounded-full text-muted-foreground font-normal">
            {evento.mesas?.length || 0} mesas
          </span>
        </h2>

        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {evento.mesas?.map((mesa) => {
            const isConfirmed = mesa.estado === "CONFIRMADA";
            const socio = socios?.find((socio) => socio.id === mesa.socioId);
            const sillasMesa = sillas?.filter((silla) => silla.reservacionId === mesa.id);
            console.log(socio?.nombre);

            return (
              <Card
                key={mesa.id}
                onClick={() => setSelectedMesa(mesa)}
                className="cursor-pointer hover:border-foreground transition-all group relative border-border"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-muted-foreground">Mesa #{mesa.numMesa}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${
                        isConfirmed
                          ? "bg-black text-white dark:bg-white dark:text-black"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isConfirmed ? <Check size={10} /> : <AlertCircle size={10} />}
                      {mesa.estado}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-semibold truncate">
                      {socio?.nombre || "Sin Cliente Asignado"}
                    </p>
                    <p className="text-xs text-muted-foreground">{sillasMesa?.length} Sillas asignadas</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Modal
        isOpen={!!selectedMesa}
        onClose={() => setSelectedMesa(null)}
        title={`Gestionar Mesa #${selectedMesa?.numMesa}`}
      >
        <div className="space-y-6">
          {/* Asignación de Cliente */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Cliente Asignado</label>
            <select
              value={mesaDetalle?.socioId || ""}
              onChange={(e) => handleSocioChange(e.target.value)}
              className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
            >
              <option value="">-- Sin Cliente Asignado --</option>
              {socios?.map((socio) => (
                <option key={socio.id} value={socio.id}>
                  {socio.nombre} ({socio.cedula})
                </option>
              ))}
            </select>
          </div>

          {/* Estado de la Mesa */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Estado de la Reserva</label>
            <div className="flex gap-4">
              <Button
                variant={mesaDetalle?.estado === "POR CONFIRMAR" ? "primary" : "outline"}
                className="flex-1"
                onClick={() => handleEstadoChange("POR CONFIRMAR")}
              >
                Por Confirmar
              </Button>
              <Button
                variant={mesaDetalle?.estado === "CONFIRMADA" ? "primary" : "outline"}
                className="flex-1"
                onClick={() => handleEstadoChange("CONFIRMADA")}
              >
                Confirmar
              </Button>
            </div>
          </div>

          {/* Gestión de Sillas */}
          <div className="space-y-4 pt-4 border-t border-border">
            <h3 className="text-sm font-semibold">Sillas de la Mesa</h3>
            <form onSubmit={handleAddSilla} className="flex gap-2">
              <Input
                placeholder="Nombre/Nº Silla (ej. 5, A-1)"
                value={newSillaName}
                onChange={(e) => setNewSillaName(e.target.value)}
              />
              <Button type="submit" size="sm" className="flex items-center gap-1">
                <Plus size={16} />
                Agregar
              </Button>
            </form>

            <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
              {mesaDetalle?.sillas && mesaDetalle.sillas.length > 0 ? (
                mesaDetalle.sillas.map((silla) => (
                  <div
                    key={silla.name}
                    className="flex items-center justify-between p-2 rounded-lg bg-muted/50 text-sm font-medium"
                  >
                    <span>Silla {silla.name}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditSilla(silla.name)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                      >
                        <Edit2 size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSilla(silla.name)}
                        className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">No hay sillas en esta mesa.</p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-border">
            <Button onClick={() => setSelectedMesa(null)}>Cerrar</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
