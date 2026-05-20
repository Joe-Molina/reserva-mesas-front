# Documentación de la API - Sistema de Reserva de Mesas

Esta API proporciona endpoints para la gestión de **Socios**, **Eventos**, **Mesas** y **Sillas** utilizando Node.js, Express, TypeScript y Prisma.

---

## 📋 Resumen de Modelos de Datos

### 👤 Socio
Representa a los miembros o clientes del club/sistema.
- `id` (Int, Autoincremental, PK)
- `nombre` (String)
- `correo` (String, Único)
- `telefono` (String, Opcional)
- `creadoEn` (DateTime)

### 📅 Evento
Actividad para la cual se reserva espacio físico de mesas y sillas.
- `id` (Int, Autoincremental, PK)
- `nombre` (String)
- `descripcion` (String, Opcional)
- `fechaEvento` (DateTime, Formato ISO 8601)
- `estado` (String, por defecto `"ACTIVO"`)

### 🪑 Mesa
Superficie de reserva asignada a un evento y opcionalmente a un socio.
- `id` (Int, Autoincremental, PK)
- `socioId` (Int, Opcional)
- `eventoId` (Int, FK -> Evento)
- `numMesa` (Int, Opcional)
- `estado` (String, por defecto `"POR CONFIRMAR"`)
- `creadoEn` (DateTime)

### 🎟️ Silla
Espacio individual de asiento asociado a una mesa (reservación).
- `reservacionId` (Int, FK -> Mesa, PK Compuesta)
- `name` (String, PK Compuesta)

---

## 🛣️ Catálogo de Endpoints

### 1. Socios (`/api/socios`)

#### `GET /api/socios`
Obtiene todos los socios registrados.
- **Respuesta (200 OK)**:
```json
[
  {
    "id": 1,
    "nombre": "Juan Pérez",
    "correo": "juan.perez@email.com",
    "telefono": "123456789",
    "creadoEn": "2026-05-19T14:15:00.000Z"
  }
]
```

#### `GET /api/socios/:id`
Obtiene un socio por su ID único.
- **Respuesta (200 OK)**:
```json
{
  "id": 1,
  "nombre": "Juan Pérez",
  "correo": "juan.perez@email.com",
  "telefono": "123456789",
  "creadoEn": "2026-05-19T14:15:00.000Z",
  "mesas": []
}
```
- **Respuesta (404 Not Found)**:
```json
{ "error": "Socio no encontrado" }
```

#### `POST /api/socios`
Crea un nuevo socio.
- **Body**:
```json
{
  "nombre": "Juan Pérez",
  "correo": "juan.perez@email.com",
  "telefono": "123456789"
}
```
- **Respuesta (201 Created)**:
```json
{
  "id": 1,
  "nombre": "Juan Pérez",
  "correo": "juan.perez@email.com",
  "telefono": "123456789",
  "creadoEn": "2026-05-19T14:15:00.000Z"
}
```

#### `PUT /api/socios/:id`
Actualiza la información de un socio.
- **Body**:
```json
{
  "nombre": "Juan Pérez Modificado",
  "telefono": "987654321"
}
```
- **Respuesta (200 OK)**:
```json
{
  "id": 1,
  "nombre": "Juan Pérez Modificado",
  "correo": "juan.perez@email.com",
  "telefono": "987654321",
  "creadoEn": "2026-05-19T14:15:00.000Z"
}
```

#### `DELETE /api/socios/:id`
Elimina un socio del sistema.
- **Respuesta (204 No Content)**: (Cuerpo vacío)

---

### 2. Eventos (`/api/eventos`)

#### `GET /api/eventos`
Lista todos los eventos.
- **Respuesta (200 OK)**:
```json
[
  {
    "id": 1,
    "nombre": "Cena de Gala Anual",
    "descripcion": "Cena de recaudación de fondos",
    "fechaEvento": "2026-06-15T20:00:00.000Z",
    "estado": "ACTIVO"
  }
]
```

#### `GET /api/eventos/:id`
Obtiene un evento con sus mesas y sillas asociadas.
- **Respuesta (200 OK)**:
```json
{
  "id": 1,
  "nombre": "Cena de Gala Anual",
  "descripcion": "Cena de recaudación de fondos",
  "fechaEvento": "2026-06-15T20:00:00.000Z",
  "estado": "ACTIVO",
  "mesas": [
    {
      "id": 12,
      "socioId": null,
      "eventoId": 1,
      "numMesa": 1,
      "estado": "POR CONFIRMAR",
      "sillas": [
        { "reservacionId": 12, "name": "1" },
        { "reservacionId": 12, "name": "2" }
      ]
    }
  ]
}
```

#### `POST /api/eventos`
Crea un evento plano (sin mesas/sillas).
- **Body**:
```json
{
  "nombre": "Aniversario Club",
  "descripcion": "Celebración de aniversario",
  "fechaEvento": "2026-07-20T18:00:00.000Z"
}
```
- **Respuesta (201 Created)**: (Objeto de evento creado)

#### `POST /api/eventos/with-layout` (Creación Masiva)
Crea un evento y genera de forma automática y atómica un lote de mesas y sillas asociadas a dicho evento.
- **Body**:
```json
{
  "nombre": "Boda Real",
  "descripcion": "Celebración de boda",
  "fechaEvento": "2026-08-10T15:00:00.000Z",
  "cantMesas": 40,
  "cantSillasPorMesa": 10
}
```
- **Lógica**: Crea el evento, luego genera 40 registros de mesas asignadas al evento, y por cada mesa genera 10 sillas vacías (con nombre de `"1"` a `"10"`). Las mesas inician en estado `"POR CONFIRMAR"` y no tienen socio asignado.
- **Respuesta (201 Created)**: Retorna el Evento completo con todas las mesas y sillas anidadas creadas en la transacción.

#### `PUT /api/eventos/:id`
Actualiza la información básica del evento.
- **Body**: (Campos a modificar del evento)
- **Respuesta (200 OK)**: (Evento modificado)

#### `DELETE /api/eventos/:id`
Elimina un evento.
- **Respuesta (204 No Content)**: (Cuerpo vacío)

---

### 3. Mesas (`/api/mesas`)

#### `GET /api/mesas`
Obtiene el listado de todas las mesas.
- **Respuesta (200 OK)**:
```json
[
  {
    "id": 1,
    "socioId": null,
    "eventoId": 2,
    "numMesa": 5,
    "estado": "POR CONFIRMAR",
    "creadoEn": "2026-05-19T14:30:00.000Z"
  }
]
```

#### `GET /api/mesas/:id`
Obtiene el detalle de una mesa por su ID.
- **Respuesta (200 OK)**: (Objeto de mesa incluyendo información del socio, del evento y listado de sus sillas)

#### `POST /api/mesas`
Crea una mesa de manera individual.
- **Body**:
```json
{
  "eventoId": 1,
  "socioId": 3,
  "numMesa": 12,
  "estado": "CONFIRMADA"
}
```
- **Respuesta (201 Created)**: (Objeto de mesa creada)

#### `PUT /api/mesas/:id`
Actualiza o edita una mesa (por ejemplo, para cambiar el socio asignado o su estado de confirmación).
- **Body**:
```json
{
  "socioId": 5,
  "estado": "CONFIRMADA"
}
```
- **Respuesta (200 OK)**: (Mesa actualizada)

#### `DELETE /api/mesas/:id`
Elimina una mesa.
- **Respuesta (204 No Content)**: (Cuerpo vacío)

---

### 4. Sillas (`/api/sillas`)

#### `GET /api/sillas`
Obtiene todas las sillas del sistema.
- **Respuesta (200 OK)**:
```json
[
  {
    "reservacionId": 12,
    "name": "1",
    "mesa": {
      "id": 12,
      "numMesa": 1,
      "eventoId": 1
    }
  }
]
```

#### `GET /api/sillas/:reservacionId/:name`
Obtiene una silla específica identificada por la clave compuesta `reservacionId` (ID de Mesa) y `name` (nombre/número de silla).
- **Respuesta (200 OK)**:
```json
{
  "reservacionId": 12,
  "name": "1",
  "mesa": {
    "id": 12,
    "numMesa": 1,
    "eventoId": 1
  }
}
```

#### `POST /api/sillas`
Crea o asigna una silla manualmente.
- **Body**:
```json
{
  "reservacionId": 12,
  "name": "A-1"
}
```
- **Respuesta (201 Created)**: (Silla creada)

#### `DELETE /api/sillas/:reservacionId/:name`
Elimina una silla específica identificada por su clave compuesta.
- **Respuesta (204 No Content)**: (Cuerpo vacío)
