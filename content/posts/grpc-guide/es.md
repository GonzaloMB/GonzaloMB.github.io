---
title: "gRPC | Cuándo, por qué y cómo"
summary: "Cuándo gRPC supera a REST en el tráfico entre servicios, con ejemplos en Node.js de RPC unarias y en streaming, deadlines, errores y seguridad."
---

gRPC es un framework RPC de alto rendimiento construido sobre HTTP/2 y Protocol Buffers. Esta guía cubre cuándo usarlo, por qué elegirlo frente a HTTP/REST para el tráfico entre servicios, e incluye ejemplos concisos en Node.js (JavaScript) de RPC unaria, streaming, deadlines, errores, seguridad y buenas prácticas.

```blueprint title="Un contrato, generado en ambos lados"
node proto  1,0 "hello.proto" "source of truth" doc
node client 0,1 "client stub" "generated"
node chan   1,1 "HTTP/2 · TLS" "deadline" queue
node server 2,1 "Greeter server" "generated"
node kinds  0,2 "4 RPC kinds" "unary · server stream · client stream · bidi" "one channel" layer w=3
edge proto -> client "codegen"
edge proto -> server "codegen"
edge client -> chan
edge chan -> server
edge chan --> kinds "multiplexed"
```

---

## Cuándo usar gRPC

- Llamadas entre servicios de baja latencia dentro del backend.
- Contratos fuertemente tipados y evolucionables (Proto3, compatibilidad hacia atrás).
- Streaming eficiente (servidor/cliente/bidireccional) sobre HTTP/2.
- Multiplexación de conexiones y mejores latencias de cola bajo carga.
- Interoperabilidad políglota con stubs generados.

Cuándo preferir HTTP/REST:

- APIs públicas, orientadas a navegador o a partners (cachés/proxies/CDN).
- Semántica REST y el ecosistema HTTP más amplio (gateways, cachés, herramientas).

---

## Por qué gRPC

- Eficiencia: HTTP/2, compresión de cabeceras, multiplexación y streaming real.
- Contratos: el `.proto` como única fuente de verdad; generación de código de cliente y servidor.
- Evolución segura: campos opcionales, numeración estable, compatibilidad binaria.
- Observabilidad y control: deadlines, cancelación y códigos de estado estandarizados.
- Ecosistema: interceptores, balanceo de carga, mTLS, resolvers y health checks.

---

## Patrones frente a HTTP/REST

- RPC unaria ≈ petición/respuesta REST, pero con menos sobrecarga y tipos fuertes.
- Streaming de servidor ≈ long polling/SSE, pero binario y eficiente.
- Streaming de cliente ≈ subir lotes/fragmentos sin reintentos a nivel de aplicación.
- Streaming bidireccional ≈ WebSocket, con backpressure y contratos `.proto`.

Puedes exponer REST hacia fuera y usar gRPC por dentro, o poner un gateway HTTP/JSON → gRPC delante.

---

## Puesta en marcha rápida (Node.js)

1. Instala las dependencias:

```bash
npm i @grpc/grpc-js @grpc/proto-loader
```

2. Define el contrato (`protos/hello.proto`):

```proto
syntax = "proto3";
package hello;

service Greeter {
  rpc SayHello (HelloRequest) returns (HelloReply) {}
  rpc StreamGreetings (HelloRequest) returns (stream HelloReply) {}
}

message HelloRequest { string name = 1; }
message HelloReply { string message = 1; }
```

3. Servidor (unaria + streaming de servidor):

```js
const path = require("node:path");
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const packageDefinition = protoLoader.loadSync(
  path.join(__dirname, "protos/hello.proto"),
  {
    keepCase: false,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  }
);
const proto = grpc.loadPackageDefinition(packageDefinition).hello;

function sayHello(call, callback) {
  const name = call.request && call.request.name ? call.request.name : "world";
  callback(null, { message: `Hello, ${name}` });
}

async function streamGreetings(call) {
  const name = call.request && call.request.name ? call.request.name : "world";
  for (const i of [1, 2, 3]) {
    call.write({ message: `Hello ${name} #${i}` });
    await new Promise((r) => setTimeout(r, 300));
  }
  call.end();
}

const server = new grpc.Server();
server.addService(proto.Greeter.service, {
  SayHello: sayHello,
  StreamGreetings: streamGreetings,
});
server.bindAsync("0.0.0.0:50051", grpc.ServerCredentials.createInsecure(), () =>
  server.start()
);
console.log("gRPC server on 50051");
```

4. Cliente (unaria + streaming de servidor + deadline):

```js
const path = require("node:path");
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const packageDefinition = protoLoader.loadSync(
  path.join(__dirname, "protos/hello.proto")
);
const proto = grpc.loadPackageDefinition(packageDefinition).hello;
const client = new proto.Greeter(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

// Unary with deadline
const deadline = new Date(Date.now() + 500); // 500ms
client.SayHello({ name: "Ada" }, { deadline }, (err, res) => {
  if (err) return console.error("error:", err.code, err.message);
  console.log("unary:", res.message);
});

// Server streaming
const stream = client.StreamGreetings({ name: "Ada" });
stream.on("data", (m) => console.log("stream:", m.message));
stream.on("end", () => console.log("done"));
```

---

## Tipos de RPC

- Unaria: 1 petición → 1 respuesta. Usa deadlines y gestiona errores con `ServiceError.code`.
- Streaming de servidor: 1→N respuestas. Escucha `data` y cierra con `end`.
- Streaming de cliente: N→1 respuesta. Útil para lotes; finaliza con `end`.
- Bidireccional: N↔N. Mantén protocolos de mensajes sencillos y documenta la secuencia.

Consejo: evita mensajes enormes; mejor trocearlos o pasar referencias a un almacenamiento de objetos externo.

---

## Protocol Buffers (evolución segura)

- No reutilices números de campo; marca los obsoletos como `reserved`.
- Prefiere `optional` antes que romper la compatibilidad al eliminar campos.
- Modela los errores de negocio con el estado de gRPC más detalles estructurados cuando haga falta.

Ejemplo de evolución:

```proto
message User {
  string id = 1;
  string email = 2; // reserved 3 (old phone)
  optional string display_name = 4;
}

reserved 3; // legacy field
```

---

## Errores, deadlines y reintentos

- Usa siempre deadlines; evita colas de espera sin límite.
- Propaga las cancelaciones: si el cliente cancela, detén el trabajo en el servidor.
- Reintenta solo códigos idempotentes (`UNAVAILABLE`, `DEADLINE_EXCEEDED`) con backoff exponencial y jitter.
- Asocia los errores de dominio a los códigos adecuados (`FAILED_PRECONDITION`, `PERMISSION_DENIED`, `NOT_FOUND`).

Fragmento (Node.js):

```js
const grpc = require("@grpc/grpc-js");

function withDeadline(ms) {
  return { deadline: new Date(Date.now() + ms) };
}

function shouldRetry(code) {
  return (
    code === grpc.status.UNAVAILABLE || code === grpc.status.DEADLINE_EXCEEDED
  );
}
```

---

## Seguridad

- TLS por defecto; valora mTLS para la malla interna.
- Valida SANs/hostnames; rota los certificados.
- Autenticación a nivel de aplicación: JWT/OIDC en los metadatos (`authorization: Bearer ...`).

Ejemplo de TLS (cliente):

```js
const grpc = require("@grpc/grpc-js");
const { readFileSync } = require("node:fs");

const rootCerts = readFileSync("certs/ca.pem");
const creds = grpc.credentials.createSsl(rootCerts);
// const client = new proto.Greeter("greeter.prod:443", creds);
```

---

## Observabilidad

- Registra las llamadas con interceptores (cliente/servidor).
- Métricas: latencias por método, códigos de estado y concurrencia.
- Trazas distribuidas: propaga y extrae el contexto en los metadatos.

Interceptor de cliente (logging mínimo):

```js
const grpc = require("@grpc/grpc-js");

const loggingInterceptor = (options, nextCall) => {
  const method = options.method_definition.path;
  const start = Date.now();
  const requester = {
    start: (metadata, listener, next) => {
      const newListener = {
        onReceiveStatus: (status, nextStatus) => {
          console.log(method, status.code, Date.now() - start + "ms");
          nextStatus(status);
        },
      };
      next(metadata, newListener);
    },
  };
  return new grpc.InterceptingCall(nextCall(options), requester);
};
```

---

## Buenas prácticas

- Diseña las APIs en torno a casos de uso, no a tablas.
- Documenta bien los contratos `.proto`; versiona los paquetes (`package v1...`).
- Mantén los mensajes pequeños; usa streaming/backpressure donde convenga.
- Aplica deadlines por defecto y timeouts coherentes de extremo a extremo.
- Añade health checks (`grpc.health.v1.Health`) y readiness probes.
- Automatiza la generación de stubs en CI para evitar desajustes.

---

## Beneficios (TL;DR)

- Menos latencia y mejor uso de CPU/red que REST entre servicios.
- Contratos fuertes y evolucionables con Proto3.
- Streaming nativo y control de backpressure.
- Herramientas maduras: interceptores, seguridad, observabilidad y balanceo.

---

## Recursos

- Documentación oficial: https://grpc.io/docs/
- Especificación de códigos de estado: https://grpc.github.io/grpc/core/md_doc_statuscodes.html
- Health Checking: https://github.com/grpc/grpc/blob/master/doc/health-checking.md

---
