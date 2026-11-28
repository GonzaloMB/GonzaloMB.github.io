---
title: "Clean Code | SAP CAP"
summary: "Cómo estructurar proyectos CAP para que sean claros, seguros y evolucionables: capas de CDS, proyecciones, acciones, handlers, anotaciones y tests."
---

Pautas prácticas para estructurar proyectos CAP de forma clara, segura y fácil de evolucionar. Se centra en DB (CDS), SRV (servicios), proyecciones, acciones/funciones, handlers y anotaciones, con ejemplos concisos en CDS/JS.

---

## Principios básicos

- Separación de responsabilidades: esquema de BD ≠ contrato del servicio ≠ anotaciones de UI.
- Primero las proyecciones: expón proyecciones de servicio estables, no las entidades de BD en bruto.
- Restricciones explícitas: tipos, validaciones e invariantes cerca de los datos.
- Mutaciones seguras: handlers transaccionales, idempotencia y errores claros.
- Versionado y evolución: cambios aditivos; depreca antes de eliminar.

```blueprint title="Capas de un proyecto CAP"
node app    0,0 "app/*/annotations.cds" "UI · labels · value helps" "presentation" layer w=3
node srvcds 0,1 "srv/*.cds" "projections · actions · @requires" "contract" layer w=3
node srvjs  0,2 "srv/*.js" "handlers · validation · transactions" "behaviour" layer w=3
node db     0,3 "db/*.cds" "entities · types · constraints" "data" layer w=3
edge app -> srvcds
edge srvcds -> srvjs
edge srvjs -> db "each layer knows only the one below"
```

---

## Capa de BD (db/\*.cds)

Usa un namespace, nombres claros, tipos fuertes y restricciones en el modelo.

```abap
namespace app.domain;

type PositiveInt : Integer @assert.range: [0, 999999];
type NonEmptyString : String(255) @assert.notEmpty;

entity Book {
  key ID     : UUID;
      title  : NonEmptyString @Common.Label: 'Title';
      stock  : PositiveInt     @Common.Label: 'Stock';
      author : Association to Author;
      createdAt : Timestamp @cds.on.insert: $now;
      updatedAt : Timestamp @cds.on.update: $now;
}

entity Author {
  key ID   : UUID;
      name : NonEmptyString;
  books    : Composition of many Book on books.author = $self;
}
```

Consejos

- Los tipos codifican invariantes (`PositiveInt`, `NonEmptyString`).
- Usa `UUID` como clave; no sobrecargues las claves naturales.
- Prefiere `Composition` cuando hay propiedad del ciclo de vida y `Association` para referencias.
- Los campos de auditoría se rellenan con `@cds.on.insert/update`.

---

## Capa de servicio (srv/\*.cds)

Proyecta las entidades de BD en un contrato de servicio. Oculta los detalles internos y mantén los nombres estables.

```abap
using app.domain as db from '../db/schema';

service CatalogService @(path: '/catalog') {
  entity Books as projection on db.Book
    excluding { createdAt, updatedAt };

  entity Authors as projection on db.Author {
    ID, name
  };

  action Restock(bookID: UUID, amount: Integer) returns Integer;
  function StockOf(bookID: UUID) returns Integer;
}
```

Consejos

- Las proyecciones permiten renombrar, ocultar y hacer joins sin romper la BD.
- Usa acciones para comandos (cambios de estado) y funciones para consultas.
- Añade `@(path: ...)` para controlar el enrutado de forma explícita.

---

## Anotaciones (app/\*/annotations.cds)

Mantén las anotaciones de UI y comportamiento fuera de los ficheros de DB/SRV.

```abap
using CatalogService as service from '../../srv/catalog-service';

annotate service.Books with @(
  UI.SelectionFields: [ title ],
  UI.LineItem: [
    { $Type: 'UI.DataField', Value: title },
    { $Type: 'UI.DataField', Value: stock }
  ]
);
```

---

## Seguridad y autorización

Usa `@restrict` para definir quién puede hacer qué. Prefiere roles y deniega por defecto.

```abap
@requires: 'authenticated-user'
service CatalogService {
  @restrict: [{ grant: 'READ', to: ['viewer','admin'] }]
  entity Books as projection on db.Book;

  @restrict: [{ grant: 'WRITE', to: ['admin'] }]
  action Restock(bookID: UUID, amount: Integer) returns Integer;
}
```

Añade filtros por tenant/propietario con `@restrict.where: 'author_ID = $user.id'` cuando proceda.

---

## Handlers (srv/\*.js)

Mantén los handlers cohesionados, pequeños y transaccionales. Valida las entradas pronto, devuelve errores claros y prefiere un acceso tipo repositorio.

```js
const cds = require("@sap/cds");

module.exports = cds.service.impl(function () {
  const { Book } = this.entities;

  this.on("Restock", async (req) => {
    const { bookID, amount } = req.data;
    if (!amount || amount <= 0) return req.error(400, "amount must be > 0");

    return cds.tx(req).run(async (tx) => {
      const [book] = await tx.run(SELECT.one.from(Book).where({ ID: bookID }));
      if (!book) return req.error(404, "Book not found");

      const newStock = (book.stock ?? 0) + amount;
      await tx.run(UPDATE(Book).set({ stock: newStock }).where({ ID: bookID }));
      return newStock;
    });
  });

  this.on("StockOf", async (req) => {
    const { bookID } = req.data;
    const row = await SELECT.one`stock`.from(Book).where({ ID: bookID });
    if (!row) return req.error(404, "Book not found");
    return row.stock ?? 0;
  });
});
```

Consejos

- Usa `cds.tx(req)` para secuencias atómicas.
- Valida el contrato (presencia, rangos) antes de tocar la BD.
- Devuelve valores tipados (número, objeto) en lugar de cadenas.

---

## Validación de entradas: ¿dónde?

Validar en varias capas está bien; mejor cuanto más cerca de los datos.

- Tipos/anotaciones CDS para restricciones estructurales (longitudes, rangos).
- Acciones del servicio para reglas de negocio (p. ej., idempotencia, comprobaciones entre entidades).
- Validación opcional en la UI para la experiencia de usuario, no como barrera de seguridad.

Ejemplo (rango en CDS + regla en el handler):

```cds
type RestockAmount : Integer @assert.range: [1, 10000];
```

```js
if (amount > 1000 && !req.user.is("admin")) req.error(403, "Limit exceeded");
```

---

## Consultas y proyecciones

Prefiere `SELECT` con campos explícitos. Evita `SELECT *` en los handlers para controlar la forma de los datos y evitar acoplamiento.

```js
const book = await SELECT.one
  .from(Book, (b) => {
    b.ID, b.title, b.stock;
  })
  .where({ ID });
```

Siempre que puedas, expón modelos de lectura mediante entidades de proyección (SRV) en lugar de SQL a medida en los handlers.

---

## Acciones frente a funciones

- Usa acciones (comandos) para cambios de estado, efectos secundarios o trabajos largos.
- Usa funciones (consultas) cuando el resultado sea puro e idempotente.
- Para operaciones masivas, prefiere arrays en una única llamada a la acción y gestiona los errores por elemento con respuestas agregadas.

Ejemplo de tipo de entrada masiva:

```abap
type BooksInput { title: String; stock: Integer; }
action UploadBooks(items: array of BooksInput) returns Integer;
```

---

## Errores y detalles del problema

Devuelve códigos y mensajes con significado. No expongas detalles internos.

```js
if (!req.data.title) return req.error(400, "title is required");
if (!req.user.is("admin")) return req.reject(403, "forbidden");
```

En operaciones por lotes, recoge los errores de cada elemento y devuelve una estructura resumen (con índices y mensajes).

---

## Configuración y features

Fragmentos de `package.json` que mejoran la experiencia de desarrollo:

```json
{
  "cds": {
    "requires": { "db": "sqlite" },
    "features": { "odata_new_parser": true }
  }
}
```

Usa el nuevo parser de OData para pipelines `$apply` avanzados cuando trabajes con FE v4.

---

## Tests (cds.test)

Mantén los handlers pequeños y pruébalos con las utilidades de test de cds o con supertest contra un servidor en marcha.

```js
// example pseudo‑test
const srv = await cds.serve("CatalogService").in(app);
await POST("/catalog/Restock", { bookID, amount: 5 }).expect(200);
```

Encapsula las dependencias externas (p. ej., mensajería, destinations) en módulos pequeños para poder simularlas.

---

## Consejos de rendimiento

- Evita consultas N+1: agrupa con cláusulas `IN` o joins en las proyecciones.
- Indexa los campos filtrables; prefiere UUID antes que claves varchar largas.
- Pagina de forma consistente (`$top`, `$skip`, orden estable por clave).
- Plantéate agregados en el servidor mediante anotaciones y `$apply` en lugar de bucles en el cliente.

---

## Checklist (TL;DR)

- DB: tipos, restricciones, composiciones, auditoría.
- SRV: proyecciones, nombres estables, acciones para comandos y funciones para consultas.
- Anotaciones en la capa de app, no en DB/SRV.
- Handlers: transaccionales, validación temprana, errores claros, consultas explícitas.
- Seguridad: `@restrict` con roles; denegar por defecto.
- Tests para handlers y contratos; dependencias externas simuladas.
- Planifica la evolución: las proyecciones permiten renombrar u ocultar sin dolor.

---
