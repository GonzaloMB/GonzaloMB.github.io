---
title: "CAP | FE v4 | Carga de ficheros"
summary: "Carga masiva de un CSV en un servicio CAP desde un List Report de Fiori Elements v4: acción personalizada, validación e inserción en una sola transacción."
---

Ejemplo de extremo a extremo para cargar en bloque los datos de un fichero CSV en un servicio CAP, lanzado desde un List Report de Fiori Elements v4 mediante una acción personalizada.

Repositorio de referencia (código completo): https://github.com/GonzaloMB/cap-file-uploader-v2.git

```blueprint title="Del CSV a las filas en una transacción"
group 0,0 2x1 "Fiori Elements v4 · List Report"
group 1,1 2x1 "CAP service · Node.js"
node btn    0,0 "Upload File" "FileUploader dialog" app
node parse  1,0 "FileReader" "parse ; rows" 
node csv    0,1 "books.csv" "title;stock" doc
node action 1,1 "UploadBooks" "action(items)"
node valid  2,1 "validate · dedupe" "single tx"
node db     2,2 "Books" "SQLite | HANA" db
edge csv -> btn
edge btn -> parse
edge parse -> action "POST items"
edge action -> valid
edge valid -> db "INSERT"
```

---

## Requisitos

- CAP (Node.js) `@sap/cds@^8`
- BD de desarrollo: SQLite (`@cap-js/sqlite`) o HANA en producción
- App FE v4 (List Report + Object Page)
- UI5 1.134.x

---

## Modelo de datos (db/schema.cds)

Entidad sencilla para guardar los registros cargados.

```cds
namespace my.bookshop;

entity Books {
  key ID : Integer;
  title  : String;
  stock  : Integer;
}
```

---

## Servicio + acción (srv/cat-service.cds)

Expón `Books` y añade una acción que reciba las filas del CSV como entrada tipada.

```cds
using my.bookshop as my from '../db/schema';

type BooksInput { title: String; stock: Integer; }

service CatalogService {
  entity Books as projection on my.Books;
  action UploadBooks(items: array of BooksInput) returns Integer;
}
```

Implementación (srv/cat-service.js): validación + inserción masiva en una única transacción.

```js
const cds = require("@sap/cds");

module.exports = cds.service.impl(async function () {
  const { Books } = this.entities;

  this.on("UploadBooks", async (req) => {
    const { items } = req.data;
    if (!Array.isArray(items) || items.length === 0)
      return req.error(400, "No records were provided");

    items.forEach((item, i) => {
      if (typeof item.title !== "string" || item.title.trim().length < 3)
        req.error(400, `Row ${i + 1}: invalid 'title'`);
      if (!Number.isInteger(item.stock) || item.stock < 0)
        req.error(400, `Row ${i + 1}: invalid 'stock'`);
    });

    const titles = items.map((i) => i.title.trim().toLowerCase());
    const dup = titles.filter((t, i) => titles.indexOf(t) !== i);
    if (dup.length)
      return req.error(
        400,
        `Duplicate titles found: ${[...new Set(dup)].join(", ")}`
      );

    const tx = cds.transaction(req);
    await tx.run(
      INSERT.into(Books).entries(
        items.map((i) => ({
          title: i.title.trim(),
          stock: i.stock,
          IsActiveEntity: true,
        }))
      )
    );
    return items.length;
  });
});
```

---

## App FE v4 (List Report)

El manifest añade una acción personalizada a la barra del List Report y conecta una extensión de controlador.

```json
"targets": {
  "BooksList": {
    "type": "Component",
    "id": "BooksList",
    "name": "sap.fe.templates.ListReport",
    "options": {
      "settings": {
        "contextPath": "/Books",
        "controlConfiguration": {
          "@com.sap.vocabularies.UI.v1.LineItem": {
            "tableSettings": { "type": "ResponsiveTable" },
            "actions": {
              "customAction": {
                "press": ".extension.bookstockcontrolv2.ext.controller.ListReportExt.onUploadCSV",
                "text": "Upload File",
                "requiresSelection": false
              }
            }
          }
        }
      }
    }
  }
}
```

Las anotaciones (app/book_stock_control_v2/annotations.cds) definen campos y facets; los borradores se activan con `@odata.draft.enabled`.

---

## UI: diálogo + extensión de controlador

Fragmento de diálogo con `FileUploader` y acciones.

```xml
<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core" xmlns:u="sap.ui.unified">
  <Dialog title="{i18n>titleDialogCSV}">
    <endButton><Button text="{i18n>btnClose}" type="Negative" press=".onCloseDialog"/></endButton>
    <beginButton><Button type="Success" icon="sap-icon://upload" text="{i18n>btnUpload}" press=".onUploadData"/></beginButton>
    <VBox alignItems="Center">
      <u:FileUploader change="handleFiles" buttonText="{i18n>btnBrowse}" fileType="CSV" placeholder="{i18n>msgNonFileSelect}"/>
      <Button type="Neutral" icon="sap-icon://download" text="{i18n>btnDowloadTmpl}" press=".onDownloadTemplate"/>
      <MessageStrip id="messageStripId" visible="false" text="{i18n>msgStrip}" type="Success" showIcon="true"/>
    </VBox>
  </Dialog>
 </core:FragmentDefinition>
```

Extensión de controlador: parsea el CSV (separado por punto y coma), llama a la acción de CAP y muestra el resultado.

```js
onUploadCSV() { Fragment.load({ id: this.base.getView().getId(), name: "bookstockcontrolv2.ext.view.UploadFileDialog", controller: this })
  .then(d => (this.pDialog = d, this.base.getView().addDependent(d), d.open())); },

handleFiles(oEvent) {
  const f = oEvent.getParameter("files")[0];
  const r = new FileReader();
  r.onload = (e) => {
    const rows = e.target.result.split(/\r\n|\n/).map(l => l.split(";")).filter(a => a.length > 1);
    const headers = rows.shift();
    this.oFileData = rows.map(cols => headers.reduce((o,h,i)=>(o[h]=cols[i],o),{}));
    this.base.byId("messageStripId")?.setVisible(true);
  };
  r.readAsText(f);
},

async onUploadData() {
  const oModel = this.base.getView().getModel();
  const items = (this.oFileData||[]).map(i => ({ title: i.title, stock: parseInt(i.stock,10) }));
  if (!items.length) return MessageToast.show(this._i18n("msgNonFileSelect"));
  const res = await fetch(`${oModel.sServiceUrl}UploadBooks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items })});
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || 'Upload failed');
  MessageToast.show(`Created ${data} books.`);
  this.onCloseDialog();
}
```

También incluye la generación de una plantilla CSV:

```js
onDownloadTemplate() {
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURI('title;stock');
  a.download = 'TemplateCsv.csv';
  a.click();
}
```

---

## Contrato del CSV

- Separador: punto y coma `;`
- Fila de cabecera obligatoria: `title;stock`
- Reglas de validación (aplicadas en el servicio):
  - `title`: texto, longitud mínima 3, no vacío
  - `stock`: entero, >= 0
  - Sin títulos duplicados en la misma carga

---

## Ejecuta y verifica

1. `npm install` (la primera vez)
2. `cds watch`
3. Abre la app FE (List Report). Pulsa "Upload File" → elige un CSV → Upload.
4. Un toast de éxito muestra cuántos registros se han creado; la lista se refresca sola.

---

## Resolución de problemas

- 400 con mensaje del backend: corrige la fila conflictiva (longitud mínima del título, stock entero, duplicados).
- Carga vacía: asegúrate de que el CSV tiene cabecera y usa `;` como delimitador.
- El diálogo no se abre: revisa la ruta de la extensión de controlador en `manifest.json`.
- Flag de entidad en borrador: las inserciones fijan `IsActiveEntity: true` para que se vean al instante en FE v4.

---

## Enlaces

- Código fuente: https://github.com/GonzaloMB/cap-file-uploader-v2.git
- Documentación de CAP: https://cap.cloud.sap/docs/

---
