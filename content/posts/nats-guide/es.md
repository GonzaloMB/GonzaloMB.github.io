---
title: "NATS | Cuándo, por qué y cómo"
summary: "Cuándo y por qué usar NATS en lugar de HTTP, con ejemplos en TypeScript de pub/sub, request-reply, grupos de cola y JetStream."
---

NATS es un sistema de mensajería de alto rendimiento para construir servicios rápidos, sencillos y resilientes. Esta guía explica cuándo y por qué usar NATS, cómo se compara con HTTP, y muestra ejemplos concisos en TypeScript/JavaScript de Pub/Sub, Request-Reply, colas de trabajo y persistencia con JetStream.

```blueprint title="Un servidor, cuatro patrones"
node pub    0,0 "publisher" "orders.created"
node req    0,1 "requester" "inventory.get"
node pub2   0,2 "publisher" "images.resize"
node nats   1,1 "NATS server" "subjects" queue
node subs   2,0 "sub A · sub B" "pub/sub" agent
node resp   2,1 "responder" "request/reply" agent
node work   2,2 "w1 | w2 | w3" "queue group" agent
node stream 1,2 "stream ORDERS" "JetStream" db
node cons   1,3 "durable consumer" "ack" agent
edge pub -> nats h
edge req <-> nats
edge pub2 -> nats h
edge nats -> subs h
edge nats <-> resp
edge nats -> work h
edge nats -> stream
edge stream -> cons
```

---

## Cuándo usar NATS

- Mensajería de baja latencia entre microservicios donde HTTP añade sobrecarga.
- Fan-out (un publicador → muchos suscriptores) o arquitecturas orientadas a eventos.
- Colas de trabajo con consumidores en competencia para procesar tareas en paralelo.
- RPC Request-Reply sin HTTP (llamadas entre servicios sobre NATS).
- Streams duraderos, replay y entrega at-least-once con JetStream.
- Sistemas multilenguaje y multiplataforma (hay clientes de NATS para muchos stacks).

Cuándo quedarse con HTTP:

- APIs públicas para navegadores y partners, donde importan las cachés y los proxies.
- Semántica REST estricta, intermediarios estándar o API gateways obligatorios.

---

## Por qué NATS

- Simplicidad: subjects en lugar de topics/colas/exchanges.
- Velocidad: protocolo ligero, baja latencia y alto throughput.
- Patrones: Pub/Sub, Request-Reply, grupos de cola, Key/Value y Object Store.
- Escalabilidad: clustering y leaf nodes; malla global con JetStream.
- Fiabilidad (JetStream): persistencia, replay y consumidores con acks.

---

## Patrones de comunicación frente a HTTP

- Pub/Sub (eventos fire-and-forget) ≈ broadcast de webhooks HTTP, pero con push a muchos suscriptores y backpressure según el diseño del consumidor.
- Request-Reply (RPC) ≈ petición/respuesta HTTP, pero sobre una única conexión TCP, con menos latencia y balanceo de carga integrado.
- Grupos de cola ≈ workers HTTP balanceados; solo un consumidor del grupo recibe cada mensaje.
- Streams (JetStream) ≈ HTTP + cola + base de datos para logs de eventos duraderos, con consumidores pull/push y replay.

Puedes construir una semántica tipo HTTP sobre NATS con Request-Reply, headers y convenciones de subjects, sin necesidad de servidores HTTP donde no hacen falta.

---

## Puesta en marcha

1. Arranca NATS en local (Docker):

```bash
docker run -p 4222:4222 -ti nats:2 -js
```

2. Instala el cliente:

```bash
npm i nats
```

3. Conéctate (TS/JS):

```ts
import { connect, StringCodec } from "nats";

async function main() {
  const nc = await connect({ servers: "nats://localhost:4222" });
  const sc = StringCodec();
  console.log("connected:", nc.getServer());

  // Close gracefully
  const done = nc.closed();
  nc.closed().then(() => console.log("connection closed"));
  process.on("SIGINT", async () => {
    await nc.drain();
  });
}
main();
```

---

## Pub/Sub (broadcast)

Publicador:

```ts
import { connect, StringCodec } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  nc.publish(
    "orders.created",
    sc.encode(JSON.stringify({ id: "o1", total: 42 }))
  );
  await nc.flush();
  await nc.drain();
})();
```

Suscriptor:

```ts
import { connect, StringCodec } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  const sub = nc.subscribe("orders.created");
  for await (const m of sub) {
    console.log("event", m.subject, JSON.parse(sc.decode(m.data)));
  }
})();
```

Consejo de diseño de subjects: usa sustantivos/verbos separados por puntos (`orders.created`, `payments.captured`).

---

## Request-Reply (RPC tipo HTTP)

Servicio (responder):

```ts
import { connect, StringCodec } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  const sub = nc.subscribe("inventory.get");
  for await (const m of sub) {
    const { sku } = JSON.parse(sc.decode(m.data));
    const qty = 7; // lookup...
    m.respond(sc.encode(JSON.stringify({ sku, qty })));
  }
})();
```

Cliente (requester):

```ts
import { connect, StringCodec } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  const msg = await nc.request(
    "inventory.get",
    sc.encode(JSON.stringify({ sku: "SKU-123" })),
    { timeout: 1000 }
  );
  console.log("reply:", JSON.parse(sc.decode(msg.data)));
})();
```

Nota: puedes adjuntar headers (`import { headers }`) para transportar metadatos como autenticación, IDs de correlación o content type.

---

## Colas de trabajo (consumidores en competencia)

Solo un consumidor del grupo de cola recibe cada mensaje.

Workers suscriptores:

```ts
import { connect, StringCodec } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  // queue: "workers"
  const sub = nc.subscribe("images.resize", { queue: "workers" });
  for await (const m of sub) {
    const job = JSON.parse(sc.decode(m.data));
    console.log("processing", job.id);
  }
})();
```

Publicador:

```ts
import { connect, StringCodec } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  for (let i = 1; i <= 10; i++)
    nc.publish("images.resize", sc.encode(JSON.stringify({ id: i })));
  await nc.drain();
})();
```

---

## JetStream (streams duraderos, replay)

Crea un stream, publica y consume con un consumidor duradero.

```ts
import { connect, StringCodec, consumerOpts } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  const jsm = await nc.jetstreamManager();

  // idempotent upsert of a stream
  await jsm.streams
    .add({ name: "ORDERS", subjects: ["orders.*"] })
    .catch(() => {});

  const js = nc.jetstream();
  await js.publish("orders.created", sc.encode(JSON.stringify({ id: "o1" })));

  const opts = consumerOpts();
  opts.durable("ORDERS_WORKER");
  opts.manualAck();
  opts.ackExplicit();
  opts.deliverAll(); // or .startSequence / .startTime

  const sub = await js.subscribe("orders.*", opts);
  for await (const m of sub) {
    const ev = JSON.parse(sc.decode(m.data));
    console.log("replayed/event:", ev);
    m.ack(); // at‑least‑once
  }
})();
```

También disponibles: almacén Key/Value (`await nc.jetstream().views.kv(...)`) y Object Store para blobs.

---

## Diseñar APIs tipo HTTP sobre NATS

- Subjects como "rutas": `svc.user.get`, `svc.user.update`.
- Request-Reply para operaciones síncronas; Pub/Sub para eventos de dominio.
- Headers para `authorization`, `x-correlation-id`, `content-type`.
- Descubrimiento de servicios: registra varios responders; NATS balancea las peticiones.
- Versionado: prefija los subjects (p. ej., `v1.svc.user.get`).

Ejemplo con headers:

```ts
import { connect, StringCodec, headers } from "nats";
const sc = StringCodec();
(async () => {
  const nc = await connect({ servers: "nats://localhost:4222" });
  const h = headers();
  h.set("authorization", "Bearer <token>");
  h.set("content-type", "application/json");
  const msg = await nc.request(
    "v1.svc.user.get",
    sc.encode(JSON.stringify({ id: "u1" })),
    { headers: h, timeout: 1000 }
  );
  console.log(JSON.parse(sc.decode(msg.data)));
})();
```

---

## Consejos operativos

- Usa timeouts en `request()` para evitar llamadas colgadas.
- Haz drain antes de salir para un apagado ordenado (`await nc.drain()`).
- Estandariza el nombrado de subjects y los headers (contratos).
- Para durabilidad y backpressure, usa consumidores de JetStream con acks manuales.
- Usa grupos de cola para escalar en horizontal sin duplicados.

---

## Beneficios (TL;DR)

- Menos latencia y consumo de recursos que HTTP entre servicios.
- Patrones integrados sin infraestructura extra (colas, RPC, streams).
- Escalabilidad horizontal con grupos de cola y clustering.
- Persistencia, replay y entrega at-least-once con JetStream.
- Clientes políglotas; modelo operativo sencillo.

---
