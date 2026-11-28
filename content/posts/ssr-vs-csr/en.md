---
title: "SSR | CSR"
date: 2024-10-28
author: GonzaloMB
tags: ["sveltekit", "ssr", "webdevelopment"]
summary: "Client-side vs server-side rendering in SvelteKit: how each works, when to pick which, and what each one costs."
---

# Understanding CSR and SSR in SvelteKit

When developing web applications with SvelteKit, choosing the right rendering strategy is crucial for performance and user experience. The two main rendering methods are **Client-Side Rendering (CSR)** and **Server-Side Rendering (SSR)**. Below is an overview of each.

```blueprint title="Time to first content"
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

## Client-Side Rendering (CSR)

**Definition:**
CSR renders content entirely in the browser using JavaScript. The server sends a minimal HTML shell, and the JavaScript bundle takes over to render the full content on the client side.

```blueprint title="CSR · the browser does the rendering"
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

**SvelteKit Example:**

To enable CSR in a SvelteKit route:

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

**Advantages:**

- Reduced load on the server.
- Smooth and fast client-side transitions.

**Disadvantages:**

- Slower initial load times due to JavaScript loading.
- Content is not available until JavaScript is loaded and executed.

---

## Server-Side Rendering (SSR)

**Definition:**
SSR generates HTML content on the server for each request. The fully rendered HTML is sent to the client, providing faster initial load times and allowing for better data protection.

```blueprint title="SSR · the server sends finished HTML"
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

SvelteKit Example:

Default behavior in SvelteKit (SSR enabled):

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

**Advantages:**

- Faster initial rendering.
- Better security control, as you can protect routes and sensitive data on the server.
- Sensitive data is not exposed on the client.

**Disadvantages:**

- Increased load on the server.
- Potential increases in hosting costs due to additional processing.

---

## Conclusion

The choice between CSR and SSR depends on the specific needs of your application:

- **CSR** is ideal for highly interactive applications where initial load time is not critical and no additional server-side data protection is required.
- **SSR** offers a balance between interactivity and performance and is suitable for dynamic content that requires greater security in protecting routes and sensitive data.

By understanding these rendering strategies and leveraging SvelteKit's flexibility, you can optimize your web application to improve performance, user experience, and the security of your data and routes when necessary.

---
