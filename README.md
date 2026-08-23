# ServiExpress - Sistema de Reservas

Este es el proyecto backend y frontend para el sistema de reservas de ServiExpress, desarrollado cumpliendo con los requisitos del Instructivo de Programacion Orientada a Objetos.

**Rubro elegido:** Soporte tecnico / servicio tecnico de equipos. La plataforma permite que clientes agenden reservas de **mantenimiento** o **reparacion** para sus equipos, calculando la duracion estimada del servicio segun el tipo de trabajo.

## Tecnologias Utilizadas
- Node.js y Express.js (Backend)
- MongoDB Atlas y Mongoose (Base de datos NoSQL)
- HTML, CSS, JavaScript (Frontend)

## Diagrama de Componentes

```mermaid
graph LR
    A[Navegador / Cliente<br>index.html + app.js] -->|HTTP REST JSON| B[API Express<br>server.js + routes/reservaRoutes]
    B --> C[Controlador<br>ReservaController]
    C --> D[Servicio - Logica de Negocio<br>ReservaService]
    D --> E[Dominio POO<br>Reserva, ReservaMantenimiento,<br>ReservaReparacion, Cliente]
    D --> F[Repositorio - Acceso a Datos<br>ReservaRepository + ReservaModel]
    F --> G[(Base de Datos<br>MongoDB Atlas)]

    style E fill:#e8f5e9
    style G fill:#fff3e0
```

Representacion textual del flujo:

```
Navegador  -->  API REST (routes)  -->  Controlador  -->  Servicio (POO)  -->  Repositorio  -->  MongoDB
   |                                   |                    |
   |<------------ JSON ----------------+--------------------+
              (duracionEstimada calculada por polimorfismo)
```

## Arquitectura en N Capas

| Capa | Contenido | Carpeta |
|------|-----------|---------|
| Presentacion | Frontend, consumidor de la API | `index.html`, `app.js`, `style.css` |
| Aplicacion / API | Rutas, controlador y validacion de entrada | `routes/`, `controllers/` |
| Logica de negocio | Clases del dominio y reglas POO | `domain/`, `services/` |
| Acceso a datos | Repositorio y esquema Mongoose | `repositories/` |
| Datos | Base de datos seleccionada | MongoDB Atlas |

## Decision de Base de Datos: NoSQL (MongoDB) vs Relacional

Se eligio **MongoDB (NoSQL)** para el sistema de reservas de ServiExpress. Los datos que maneja la plataforma son reservas con un cliente embebido, cuyo contenido varia segun el tipo (mantenimiento tiene `tipoMantenimiento`, reparacion tiene `sintoma`). La comparacion se realizo con los siguientes argumentos tecnicos:

1. **Esquema flexible para datos variantes:** las reservas comparten campos comunes (fecha, hora, cliente) pero difieren segun el tipo: una reserva de mantenimiento guarda `tipoMantenimiento` y una de reparacion guarda `sintoma`. En una BD relacional esto obligaria a tablas hijas adicionales o columnas nulas; en MongoDB cada documento guarda solo lo que necesita, reflejando directamente la herencia de clases del dominio.

2. **Modelado de documentos embebidos coherente con el dominio:** el cliente se consulta siempre junto con su reserva (nunca de forma independiente), por lo que embeberlo en el documento evita joins/colecciones separadas. Esto simplifica la lectura (`find()` unico) y mantiene la integridad logica sin claves foraneas.

3. **Prototipado rapido y escalabilidad horizontal:** al ser un producto minimo viable, MongoDB permite iterar sobre el modelo sin migraciones de esquema (ideal cuando los requerimientos aun cambian). Ademas, su arquitectura de replicas/sharding distribuye lecturas y escrituras horizontalmente, lo que conviene a un negocio con crecimiento impredecible de reservas.

4. **Integracion nativa con Node.js:** el ecosistema Mongoose ofrece esquemas, validaciones y metodos de persistencia que aceleran el desarrollo del prototipo.

**Efecto en la capa de acceso a datos:** la eleccion aisló completamente el resto de la aplicacion del motor de persistencia. El `ReservaRepository` encapsula todos los detalles de Mongoose (`new ReservaModel(...)` y `.save()`, `Model.find()`); ni el servicio ni el controlador conocen la existencia de MongoDB. Si mañana se cambiara a MySQL, bastaria reescribir el repositorio sin tocar la logica de negocio ni las clases POO.

## Programacion Orientada a Objetos (POO)
Ubicada en la carpeta `domain/`:
- **Clase Base:** `Reserva` (atributos comunes id, fecha, hora, cliente)
- **Clases Hijas (Herencia):** `ReservaMantenimiento` y `ReservaReparacion`
- **Clase Relacionada (dominio):** `Cliente` (composicion: toda Reserva tiene un Cliente)

Conceptos aplicados:

- **Encapsulamiento:** todas las propiedades son privadas con `#` y solo se accede mediante getters/setters. Los setters incluyen validaciones que se ejecutan en tiempo real:
  - `Cliente.setNombre()`: nombre obligatorio de al menos 3 caracteres.
  - `Cliente.setTelefono()`: formato telefonico de 7 a 15 digitos.
  - `Cliente.setRut()`: usa `validarRut()` para verificar formato y digito verificador del RUT chileno (modulo 11) antes de asignar.
  - `Reserva.setFecha()`: formato AAAA-MM-DD y rechaza fechas pasadas.
  - `Reserva.setHora()`: formato HH:MM en 24 horas.
  - `Reserva.setCliente()`: valida la relacion con una instancia real de `Cliente`.
- **Polimorfismo:** los metodos `calcularDuracionEstimada()` (base: 1h, mantenimiento preventivo: 2h, otros: 4h, reparacion: 6h) y `obtenerDetalles()` se sobrescriben en cada hija y se invocan desde `ReservaService.agendarReserva()` durante cada POST, devolviendo resultados distintos segun el tipo dinamico del objeto.
- **Uso real:** las rutas instancian las clases via el servicio en cada peticion; no son declaraciones decorativas.

## API - Endpoints

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| POST | `/api/reservas` | Crea una reserva (mantenimiento o reparacion). Ejecuta validaciones de encapsulamiento y polimorfismo |
| GET | `/api/reservas` | Lista todas las reservas registradas |
| GET | `/` | Sirve el frontend (formulario de reservas) |

Ejemplo de cuerpo para POST:

```json
{
  "cliente": { "nombre": "Juan Perez", "telefono": "912345678", "rut": "12.345.678-5" },
  "fecha": "2026-08-30",
  "hora": "15:30",
  "tipo": "mantenimiento",
  "tipoMantenimiento": "preventivo",
  "equipo": "Notebook HP"
}
```

Respuesta exitosa (201):

```json
{
  "success": true,
  "data": {
    "reserva": { "...": "documento guardado en MongoDB" },
    "duracionEstimada": 2,
    "mensajeConfirmacion": "Reserva de Mantenimiento (preventivo) ..."
  }
}
```

Si una validacion falla, la API responde **400** con el mensaje exacto de la clase del dominio, por ejemplo:
```json
{ "success": false, "message": "Validacion [Cliente.telefono]: el telefono debe tener entre 7 y 15 caracteres numericos." }
```

## Instrucciones de Uso (Para Evaluacion)
1. Ejecutar `npm install` en la terminal para instalar las dependencias.
2. **IMPORTANTE:**
asegurarse de que el archivo `.env` se haya extraido correctamente en la raiz del proyecto.
En el dado hecho que el archivo `.env` no se incluye en el archivo comprimido (.zip),
 cree un archivo llamado `.env` en la raiz del proyecto (puede copiar `.env.example`) y pegue exactamente el siguiente contenido:

   PORT=3000
   MONGO_URI=mongodb://admin:1234@ac-w8fy4cr-shard-00-00.grym4vb.mongodb.net:27017,ac-w8fy4cr-shard-00-01.grym4vb.mongodb.net:27017,ac-w8fy4cr-shard-00-02.grym4vb.mongodb.net:27017/serviexpress?ssl=true&replicaSet=atlas-bh70zb-shard-0&authSource=admin&retryWrites=true&w=majority

3. Ejecutar `node server.js` en la terminal.
4. Abrir `http://localhost:3000` en su navegador web para acceder al sistema.

**Nota:** si MongoDB Atlas no estuviera disponible (sin internet o red que bloquee el puerto 27017),
la aplicacion sigue funcionando con persistencia simulada en memoria, dejando constancia en consola
(`[Repositorio] Reserva guardada en MEMORIA`). Esto cumple con lo indicado en el instructivo para
casos donde no sea posible conectar una BD real.
