---
title: "SSR | CSR"
summary: "SvelteKit의 클라이언트 사이드 렌더링과 서버 사이드 렌더링: 각각의 동작 방식, 언제 무엇을 고를지, 각각의 비용."
---

# SvelteKit의 CSR과 SSR 이해하기

SvelteKit으로 웹 애플리케이션을 개발할 때 적절한 렌더링 전략을 고르는 것은 성능과 사용자 경험에 매우 중요합니다. 대표적인 렌더링 방식은 **클라이언트 사이드 렌더링(CSR)**과 **서버 사이드 렌더링(SSR)** 두 가지입니다. 아래에서 각각을 정리합니다.

```blueprint title="첫 콘텐츠가 보이기까지"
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

## 클라이언트 사이드 렌더링(CSR)

**정의:**
CSR은 JavaScript로 브라우저에서 콘텐츠 전체를 렌더링합니다. 서버는 최소한의 HTML 껍데기만 보내고, JavaScript 번들이 클라이언트에서 전체 콘텐츠를 렌더링합니다.

```blueprint title="CSR · 브라우저가 렌더링"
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

**SvelteKit 예제:**

SvelteKit 라우트에서 CSR을 사용하려면:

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

**장점:**

- 서버 부하가 줄어듭니다.
- 클라이언트에서 화면 전환이 부드럽고 빠릅니다.

**단점:**

- JavaScript를 내려받아야 해서 초기 로딩이 느립니다.
- JavaScript가 로드되고 실행되기 전까지 콘텐츠가 보이지 않습니다.

---

## 서버 사이드 렌더링(SSR)

**정의:**
SSR은 요청마다 서버에서 HTML을 생성합니다. 완전히 렌더링된 HTML이 클라이언트로 전달되므로 초기 로딩이 빠르고 데이터를 더 잘 보호할 수 있습니다.

```blueprint title="SSR · 서버가 완성된 HTML 전송"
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

SvelteKit 예제:

SvelteKit의 기본 동작(SSR 활성화):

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

**장점:**

- 초기 렌더링이 빠릅니다.
- 서버에서 라우트와 민감한 데이터를 보호할 수 있어 보안 통제가 쉽습니다.
- 민감한 데이터가 클라이언트에 노출되지 않습니다.

**단점:**

- 서버 부하가 늘어납니다.
- 추가 처리로 호스팅 비용이 늘어날 수 있습니다.

---

## 결론

CSR과 SSR 중 무엇을 고를지는 애플리케이션의 요구사항에 달려 있습니다.

- **CSR**은 초기 로딩 시간이 크게 중요하지 않고 서버 측 데이터 보호가 추가로 필요 없는, 상호작용이 많은 애플리케이션에 적합합니다.
- **SSR**은 상호작용과 성능 사이의 균형을 제공하며, 라우트와 민감한 데이터를 더 강하게 보호해야 하는 동적 콘텐츠에 적합합니다.

이러한 렌더링 전략을 이해하고 SvelteKit의 유연성을 활용하면, 성능과 사용자 경험을 개선하고 필요할 때 데이터와 라우트의 보안까지 챙길 수 있습니다.

---
