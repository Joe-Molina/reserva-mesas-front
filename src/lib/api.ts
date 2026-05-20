import axios from "axios";

// Using the Next.js rewrite which proxies /api to localhost:3000/api
export const api = axios.create({
  baseURL: "/api",
});

// TYPES

export interface Socio {
  id: number;
  cedula: string;
  nombre: string;
  telefono: string;
}

export interface Silla {
  reservacionId: number;
  name: string;
  mesa?: Mesa;
}

export interface Mesa {
  id: number;
  socioId: number | null;
  eventoId: number;
  numMesa: number;
  estado: "POR CONFIRMAR" | "CONFIRMADA" | string;
  creadoEn: string;
  sillas?: Silla[];
  socio?: Socio;
}

export interface Evento {
  id: number;
  nombre: string;
  descripcion?: string;
  fechaEvento: string;
  estado: string;
  mesas?: Mesa[];
}

// API METHODS

export const SociosAPI = {
  getAll: () => api.get<Socio[]>("/socios").then((res) => res.data),
  getById: (id: number) => api.get<Socio>(`/socios/${id}`).then((res) => res.data),
  create: (data: Partial<Socio>) => api.post<Socio>("/socios", data).then((res) => res.data),
  update: (id: number, data: Partial<Socio>) => api.put<Socio>(`/socios/${id}`, data).then((res) => res.data),
  delete: (id: number) => api.delete(`/socios/${id}`).then((res) => res.data),
};

export const EventosAPI = {
  getAll: () => api.get<Evento[]>("/eventos").then((res) => res.data),
  getById: (id: number) => api.get<Evento>(`/eventos/${id}`).then((res) => res.data),
  create: (data: Partial<Evento>) => api.post<Evento>("/eventos", data).then((res) => res.data),
  createWithLayout: (data: { nombre: string; descripcion?: string; fechaEvento: string; cantMesas: number; cantSillasPorMesa: number }) => 
    api.post<Evento>("/eventos/with-layout", data).then((res) => res.data),
  update: (id: number, data: Partial<Evento>) => api.put<Evento>(`/eventos/${id}`, data).then((res) => res.data),
  delete: (id: number) => api.delete(`/eventos/${id}`).then((res) => res.data),
};

export const MesasAPI = {
  getAll: () => api.get<Mesa[]>("/mesas").then((res) => res.data),
  getById: (id: number) => api.get<Mesa>(`/mesas/${id}`).then((res) => res.data),
  create: (data: Partial<Mesa>) => api.post<Mesa>("/mesas", data).then((res) => res.data),
  update: (id: number, data: Partial<Mesa>) => api.put<Mesa>(`/mesas/${id}`, data).then((res) => res.data),
  delete: (id: number) => api.delete(`/mesas/${id}`).then((res) => res.data),
};

export const SillasAPI = {
  getAll: () => api.get<Silla[]>("/sillas").then((res) => res.data),
  getById: (reservacionId: number, name: string) => api.get<Silla>(`/sillas/${reservacionId}/${name}`).then((res) => res.data),
  create: (data: Partial<Silla>) => api.post<Silla>("/sillas", data).then((res) => res.data),
  update: (reservacionId: number, name: string, newName: string) => api.put<Silla>(`/sillas/${reservacionId}/${name}`, { newName }).then((res) => res.data),
  delete: (reservacionId: number, name: string) => api.delete(`/sillas/${reservacionId}/${name}`).then((res) => res.data),
};
