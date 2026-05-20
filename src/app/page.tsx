"use client";

import { useQuery } from "@tanstack/react-query";
import { EventosAPI, SociosAPI, MesasAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Users, Calendar, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function Dashboard() {
  const { data: eventos } = useQuery({ queryKey: ["eventos"], queryFn: EventosAPI.getAll });
  const { data: socios } = useQuery({ queryKey: ["socios"], queryFn: SociosAPI.getAll });
  const { data: mesas } = useQuery({ queryKey: ["mesas"], queryFn: MesasAPI.getAll });

  const stats = [
    { label: "Total Eventos", value: eventos?.length || 0, icon: Calendar, link: "/eventos" },
    { label: "Total Clientes", value: socios?.length || 0, icon: Users, link: "/socios" },
    { label: "Mesas Registradas", value: mesas?.length || 0, icon: LayoutGrid, link: "/eventos" },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Resumen del sistema de reserva de mesas.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="mt-4">
                  <Link href={stat.link}>
                    <Button variant="outline" size="sm" className="w-full">
                      Ver {stat.label.split(" ")[1] || "más"}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
