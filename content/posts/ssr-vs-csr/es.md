---
title: "SSR | CSR"
summary: "Renderizado en cliente frente a renderizado en servidor en SvelteKit: cómo funciona cada uno, cuándo elegir cuál y qué cuesta cada opción."
---

# Entendiendo CSR y SSR en SvelteKit

Al desarrollar aplicaciones web con SvelteKit, elegir la estrategia de renderizado adecuada es clave para el rendimiento y la experiencia de usuario. Los dos métodos principales son el **renderizado en cliente (CSR)** y el **renderizado en servidor (SSR)**. A continuación, un resumen de cada uno.

```blueprint title="Tiempo hasta el primer contenido"
group 0,0 3x2 "CSR"
group 0,2 3x2 "SSR"
node c1 0,0 "browser" "GET /" actor
node c2 1,0 "server" "empty shell + JS"
node c3 2,0 "browser" "download · run JS"
node c4 2,1 "fetch · render" "client side"
node c5 1,1 "content visible" "after JS" doc
node s1 0,2 "browser" "GET /" actor
node s2 1,2 "server" "load() · render"
node s3 2,2 "content visible" "first paint" doc
node s4 2,3 "download JS" "in background"
node s5 1,3 "interactive" "hydrated" app
edge c1 -> c2
edge c2 -> c3
edge c3 -> c4
edge c4 -> c5
edge s1 -> s2
edge s2 -> s3 "full HTML"
edge s3 -> s4
edge s4 -> s5 "hydrate"
```

---

## Renderizado en cliente (CSR)

**Definición:**
CSR renderiza el contenido íntegramente en el navegador con JavaScript. El servidor envía un esqueleto HTML mínimo y el bundle de JavaScript se encarga de renderizar todo el contenido en el cliente.

```blueprint title="CSR · el navegador renderiza"
group 0,1 3x1 "browser"
node user 0,0 "user" "GET /page" actor
node srv  1,0 "web server" "empty HTML shell" service
node js   2,0 "JS bundle" "download" doc
node run  2,1 "browser JS" "execute bundle" app
node dom  1,1 "DOM" "rendered client side" app
node ui   0,1 "page visible" "and interactive" doc
node api  2,2 "API" "JSON data" service
edge user -> srv
edge srv -> js
edge js -> run
edge run <-> api "fetch"
edge run -> dom "render"
edge dom -> ui
```

**Ejemplo en SvelteKit:**

Para activar CSR en una ruta de SvelteKit:

```javascript
// src/routes/+page.server.js
export const ssr = false; // Disables server-side rendering
```

```svelte
<!-- src/routes/+page.svelte -->
<script>
  // Client-side logic
</script>

<h1>Welcome to Client-Side Rendering</h1>
```

**Ventajas:**

- Menos carga en el servidor.
- Transiciones fluidas y rápidas en el cliente.

**Inconvenientes:**

- Carga inicial más lenta por la descarga de JavaScript.
- El contenido no está disponible hasta que el JavaScript se descarga y se ejecuta.

---

## Renderizado en servidor (SSR)

**Definición:**
SSR genera el HTML en el servidor en cada petición. El HTML ya renderizado se envía al cliente, lo que acelera la carga inicial y permite proteger mejor los datos.

```blueprint title="SSR · el servidor envía el HTML terminado"
group 1,0 2x2 "server"
node user 0,0 "user" "GET /page" actor
node srv  1,0 "SvelteKit" "route + hooks" service
node load 2,0 "load()" "+page.server.js" service
node ren  1,1 "render" "HTML on server" service
node db   2,2 "database / API" "private data" db
node page 0,1 "first paint" "full HTML" doc
node hyd  0,2 "hydration" "JS takes over" app
edge user -> srv
edge srv -> load
edge load <-> db
edge load -> ren "data"
edge ren -> page "HTML"
edge page -> hyd
```

Ejemplo en SvelteKit:

Comportamiento por defecto en SvelteKit (SSR activado):

```javascript
// src/routes/+page.server.js
export const ssr = true; // Enable server-side rendering
```

```js
// src/routes/+page.server.js
export async function load() {
  return {
    data: { title: "Server-Rendered Page" },
  };
}
```

```svelte
<!-- src/routes/+page.svelte -->
<script>
  export let data;
</script>

<h1>{data.title}</h1>
```

**Ventajas:**

- Renderizado inicial más rápido.
- Mejor control de la seguridad, ya que puedes proteger rutas y datos sensibles en el servidor.
- Los datos sensibles no se exponen en el cliente.

**Inconvenientes:**

- Más carga en el servidor.
- Posible aumento de los costes de hosting por el procesamiento adicional.

---

## Conclusión

La elección entre CSR y SSR depende de las necesidades concretas de tu aplicación:

- **CSR** es ideal para aplicaciones muy interactivas en las que el tiempo de carga inicial no es crítico y no hace falta protección adicional de datos en el servidor.
- **SSR** ofrece un equilibrio entre interactividad y rendimiento, y encaja con contenido dinámico que requiere más seguridad a la hora de proteger rutas y datos sensibles.

Entendiendo estas estrategias de renderizado y aprovechando la flexibilidad de SvelteKit, puedes optimizar tu aplicación web para mejorar el rendimiento, la experiencia de usuario y, cuando haga falta, la seguridad de tus datos y rutas.

---
