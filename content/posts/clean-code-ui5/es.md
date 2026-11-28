---
title: "Clean Code | SAP UI5"
summary: "Pautas para apps UI5 mantenibles y testeables: estructura, nombrado, async/await, bindings declarativos, fragmentos, formatters y rendimiento."
---

Pautas prácticas para escribir apps SAP UI5 mantenibles, testeables y escalables. Este post cubre estructura, nombrado, patrones asíncronos, bindings, fragmentos, formatters, gestión de errores, consejos de rendimiento y ejemplos en JS/TS.

---

## Principios básicos

- Módulos pequeños y enfocados: controladores finos; mueve la lógica a helpers/servicios.
- Nombres claros: sustantivos para modelos/controles, verbos para handlers, sin abreviaturas.
- Estructura consistente: `onInit`, `onExit`, handlers públicos y después helpers privados (`_helper`).
- Nada de cadenas mágicas: centraliza IDs, nombres de modelos, nombres de eventos/canales y rutas.
- Prefiere bindings declarativos en XML a cambios imperativos en el DOM.
- Flujo de datos único: una sola fuente de verdad por responsabilidad (view model frente a modelo OData).
- Falla pronto con mensajes útiles; usa MessageManager para informar al usuario.

```blueprint title="Responsabilidades en una app UI5"
node view   0,0 "view/*.view.xml · fragments/" "declarative bindings · dialogs" "what the user sees" layer w=3
node ctrl   0,1 "controller/" "thin: onInit, handlers" "orchestration" layer w=3
node models 0,2 "model/models" "OData + JSON view model" "state" layer w=1.5
node fmt    1.5,2 "model/formatters" "pure functions" layer w=1.5
node svc    0,3 "model/services" "backend wrappers" "i/o" layer w=1.5
node const  1.5,3 "model/constants" "ids · model names · routes" layer w=1.5
edge view -> ctrl "events"
edge ctrl -> models
edge ctrl -> fmt
edge models -> svc
```

---

## Estructura del proyecto (ejemplo)

```
webapp/
  component.js
  manifest.json
  model/
    models.js           # factory for JSONModel, i18n, device
    constants.js        # model names, routes, ids
    formatters.js       # pure formatters
    services.js         # fetch/XHR wrappers
  controller/
    Main.controller.js
  view/
    Main.view.xml
  fragments/
    UploadDialog.fragment.xml
```

---

## Constantes (sin cadenas mágicas)

```js
// webapp/model/constants.js
export const MODELS = Object.freeze({
  I18N: "i18n",
  VIEW: "view",
  ODATA: "",
});

export const IDS = Object.freeze({
  TABLE: "ordersTable",
  DIALOG_UPLOAD: "uploadDialog",
});

export const ROUTES = Object.freeze({
  LIST: "OrdersList",
  OBJECT: "OrdersObjectPage",
});
```

---

## Factoría de modelos

```js
// webapp/model/models.js
import JSONModel from "sap/ui/model/json/JSONModel";

export function createViewModel() {
  return new JSONModel({
    busy: false,
    search: "",
    selectedCount: 0,
  });
}
```

Regístrala en `component.js` o en `onInit`:

```js
// in Component or controller onInit
import { MODELS } from "../model/constants";
import { createViewModel } from "../model/models";

this.getView().setModel(createViewModel(), MODELS.VIEW);
```

---

## Estructura del controlador (async/await, helpers)

```js
// webapp/controller/Main.controller.js
sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/core/message/MessageManager",
    "sap/ui/core/BusyIndicator",
    "../model/constants",
    "../model/services",
  ],
  function (
    Controller,
    Fragment,
    MessageManager,
    BusyIndicator,
    constants,
    services
  ) {
    "use strict";

    return Controller.extend("demo.controller.Main", {
      onInit() {
        this._mm = sap.ui.getCore().getMessageManager();
        this.getView().addDependent(
          this._mm.registerObject(this.getView(), true)
        );
      },

      async onRefresh() {
        await this._withBusy(async () => {
          await this._reloadList();
        });
      },

      onOpenUpload() {
        return Fragment.load({
          name: "demo.fragments.UploadDialog",
          controller: this,
          id: this.getView().getId(),
        }).then((d) => {
          this._upload = d;
          this.getView().addDependent(d);
          d.open();
        });
      },

      onCloseUpload() {
        this._upload?.close();
        this._upload?.destroy(true);
        this._upload = null;
      },

      // Private helpers
      async _reloadList() {
        const table = this.byId(constants.IDS.TABLE);
        await table?.getBinding("items")?.refresh();
      },

      async _withBusy(fn) {
        BusyIndicator.show(0);
        try {
          return await fn();
        } finally {
          BusyIndicator.hide();
        }
      },
    });
  }
);
```

Notas:

- Usa `async/await` en lugar de callbacks anidados.
- Encapsula el BusyIndicator y la lógica de recarga.
- Guarda el estado de la vista en el view model, no en variables globales.

---

## Vista XML: bindings declarativos

```xml
<!-- webapp/view/Main.view.xml -->
<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m" controllerName="demo.controller.Main">
  <VBox width="100%">
    <Toolbar>
      <Title text="Orders" level="H2"/>
      <ToolbarSpacer/>
      <Button text="Refresh" press="onRefresh" type="Emphasized"/>
      <Button text="Upload" press="onOpenUpload"/>
    </Toolbar>
    <Table id="ordersTable" items="{ path: '/Orders' }">
      <columns>
        <Column><Text text="ID"/></Column>
        <Column><Text text="Customer"/></Column>
        <Column><Text text="Total"/></Column>
      </columns>
      <items>
        <ColumnListItem>
          <cells>
            <Text text="{ID}"/>
            <Text text="{CustomerName}"/>
            <ObjectNumber number="{path: 'Total', type: 'sap.ui.model.type.Currency', formatOptions: { showMeasure: false }}"/>
          </cells>
        </ColumnListItem>
      </items>
    </Table>
  </VBox>
  <dependents>
    <core:Fragment id="uploadFrag" type="XML" fragmentName="demo.fragments.UploadDialog" xmlns:core="sap.ui.core"/>
  </dependents>
</mvc:View>
```

Consejos:

- Enlaza visibility/enabled a propiedades del modelo (`{view>/busy}`), no desde JS.
- Usa type/formatOptions en los bindings; evita formatear cadenas a mano.

---

## Formatters (puros y reutilizables)

````js
// webapp/model/formatters.js
export function currency(value, currency = "EUR") {
  if (value == null) return "";
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
}
``+

Use in XML:

```xml
<Text text="{ parts: ['Total'], formatter: '.formatters.currency' }"/>
````

Mantén los formatters puros (sin efectos secundarios) para que sean fáciles de testear.

---

## Servicios (HTTP/NW RFC/wrappers de backend)

```js
// webapp/model/services.js
export async function requestJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message || res.statusText);
  return data;
}
```

No pongas la lógica de fetch dentro de los controladores; centralízala para homogeneizar errores y cabeceras.

---

## Gestión de errores con MessageManager

```js
try {
  await this._withBusy(() => services.requestJSON("/api/orders"));
} catch (e) {
  const msg = new sap.ui.core.message.Message({
    message: e.message,
    type: sap.ui.core.MessageType.Error,
  });
  sap.ui.getCore().getMessageManager().addMessages(msg);
}
```

Ventajas: experiencia de error consistente, soporte para message popover e i18n.

---

## Fragmentos (componer y reutilizar)

```xml
<!-- webapp/fragments/UploadDialog.fragment.xml -->
<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core">
  <Dialog title="Upload">
    <content>
      <FileUploader width="100%"/>
    </content>
    <endButton><Button text="Close" press="onCloseUpload"/></endButton>
  </Dialog>
  </core:FragmentDefinition>
```

Reglas:

- Los fragmentos deben ser "tontos" (sin lógica pesada); los controladores gestionan los eventos.
- Haz siempre `destroy(true)` de los fragmentos al cerrarlos para evitar fugas de memoria.

---

## Patrones que facilitan los tests

- Extrae funciones puras (formatters, mappers, validadores) para testearlas fácilmente.
- Usa inyección de dependencias (pasa los servicios a los controladores cuando sea posible) para simularlas.
- Evita singletons estáticos para guardar estado; mejor modelos.

---

## Consejos de rendimiento

- Prefiere `ListBinding` con growing/scroll infinito antes que paginación manual.
- Usa `autoExpandSelect` y `$select` para no traer datos de más en OData.
- Limita el liveChange de las búsquedas y aplica debounce a las operaciones costosas.
- Evita llamar a `byId` dentro de bucles; guarda las referencias cuando haga falta.
- No abuses de `JSONModel.setData` (sustituye el objeto entero); para cambios pequeños, mejor `setProperty`.

---

## TypeScript en UI5 (opcional)

```ts
// tsconfig.json (snippet)
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "strict": true,
    "types": ["@types/openui5"],
    "moduleResolution": "bundler"
  }
}
```

Ventajas: contratos más fuertes para handlers/servicios, mejores herramientas en el editor y refactors más seguros.

---

## Checklist (TL;DR)

- Controladores finos; la lógica en helpers/servicios.
- Bindings declarativos, formatters puros, fragmentos reutilizables.
- Sin cadenas mágicas; IDs/modelos/rutas centralizados.
- Async/await + wrappers de busy; gestión de errores consistente (MessageManager).
- Tests de funciones puras; inyección de dependencias para los servicios.
- Bindings y peticiones ajustados para el rendimiento.

---
