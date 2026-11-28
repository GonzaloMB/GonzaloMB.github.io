---
title: "Clean Code | SAP CAP"
summary: "명확하고 안전하며 진화 가능한 CAP 프로젝트 구조: CDS 계층, 프로젝션, 액션, 핸들러, 어노테이션, 테스트."
---

CAP 프로젝트를 명확하고 안전하며 진화하기 쉽게 구성하기 위한 실전 가이드라인입니다. DB(CDS), SRV(서비스), 프로젝션, 액션/함수, 핸들러, 어노테이션에 집중하며 간결한 CDS/JS 예제를 곁들였습니다.

---

## 핵심 원칙

- 관심사 분리: DB 스키마 ≠ 서비스 계약 ≠ UI 어노테이션.
- 프로젝션 우선: DB 엔티티를 그대로 노출하지 말고 안정적인 서비스 프로젝션을 노출하세요.
- 명시적 제약: 타입, 검증, 불변식을 데이터 가까이에.
- 안전한 변경: 트랜잭션 핸들러, 멱등성, 명확한 오류.
- 버전 관리와 진화: 추가 위주의 변경, 삭제 전에 먼저 deprecate.

```blueprint title="CAP 프로젝트의 계층"
node app    0,0 "app/*/annotations.cds" "UI · labels · value helps" "presentation" layer w=3
node srvcds 0,1 "srv/*.cds" "projections · actions · @requires" "contract" layer w=3
node srvjs  0,2 "srv/*.js" "handlers · validation · transactions" "behaviour" layer w=3
node db     0,3 "db/*.cds" "entities · types · constraints" "data" layer w=3
edge app -> srvcds
edge srvcds -> srvjs
edge srvjs -> db "each layer knows only the one below"
```

---

## DB 계층 (db/\*.cds)

네임스페이스, 명확한 이름, 강한 타입, 모델 안의 제약을 쓰세요.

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

팁

- 타입이 불변식을 표현합니다 (`PositiveInt`, `NonEmptyString`).
- 키에는 `UUID`를 쓰고, 자연 키에 너무 많은 의미를 싣지 마세요.
- 생명주기를 소유하면 `Composition`, 참조라면 `Association`을 쓰세요.
- 감사 필드는 `@cds.on.insert/update`로 채웁니다.

---

## 서비스 계층 (srv/\*.cds)

DB 엔티티를 서비스 계약으로 프로젝션합니다. 내부를 숨기고 이름을 안정적으로 유지하세요.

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

팁

- 프로젝션으로 DB를 깨지 않고 이름 변경, 숨기기, 조인을 할 수 있습니다.
- 명령(상태 변경)에는 액션, 조회에는 함수를 쓰세요.
- 라우팅을 명시적으로 제어하려면 `@(path: ...)`를 추가하세요.

---

## 어노테이션 (app/\*/annotations.cds)

UI와 동작 어노테이션은 DB/SRV 파일 밖에 두세요.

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

## 보안과 권한

`@restrict`로 누가 무엇을 할 수 있는지 정의하세요. 역할을 쓰고 기본은 거부로 두세요.

```abap
@requires: 'authenticated-user'
service CatalogService {
  @restrict: [{ grant: 'READ', to: ['viewer','admin'] }]
  entity Books as projection on db.Book;

  @restrict: [{ grant: 'WRITE', to: ['admin'] }]
  action Restock(bookID: UUID, amount: Integer) returns Integer;
}
```

필요하면 `@restrict.where: 'author_ID = $user.id'`로 테넌트/소유자 필터를 추가하세요.

---

## 핸들러 (srv/\*.js)

핸들러는 응집력 있고 작고 트랜잭션 단위로 유지하세요. 입력을 일찍 검증하고, 명확한 오류를 반환하고, 리포지토리 같은 접근을 선호하세요.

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

팁

- 원자적인 처리에는 `cds.tx(req)`를 쓰세요.
- DB 작업 전에 계약(존재 여부, 범위)을 검증하세요.
- 문자열 대신 타입이 있는 값(숫자, 객체)을 반환하세요.

---

## 입력 검증: 어디에서?

여러 계층에서 검증해도 괜찮지만, 데이터에 가까울수록 좋습니다.

- 구조적 제약(길이, 범위)은 CDS 타입/어노테이션으로.
- 비즈니스 규칙(멱등성, 엔티티 간 검사 등)은 서비스 액션으로.
- UI 검증은 사용자 경험을 위한 선택 사항이지 보안 장벽이 아닙니다.

예제 (CDS 범위 + 핸들러 규칙):

```cds
type RestockAmount : Integer @assert.range: [1, 10000];
```

```js
if (amount > 1000 && !req.user.is("admin")) req.error(403, "Limit exceeded");
```

---

## 쿼리와 프로젝션

필드를 명시한 `SELECT`를 쓰세요. 핸들러에서 `SELECT *`를 피하면 데이터 형태를 통제하고 결합도를 낮출 수 있습니다.

```js
const book = await SELECT.one
  .from(Book, (b) => {
    b.ID, b.title, b.stock;
  })
  .where({ ID });
```

가능하면 핸들러 안의 직접 SQL 대신 프로젝션 엔티티(SRV)로 읽기 모델을 노출하세요.

---

## 액션과 함수

- 상태 변경, 부수 효과, 오래 걸리는 작업에는 액션(명령)을 쓰세요.
- 결과가 순수하고 멱등할 때는 함수(조회)를 쓰세요.
- 일괄 작업은 한 번의 액션 호출에 배열을 넘기고, 항목별 오류는 집계된 응답으로 처리하세요.

일괄 입력 타입 예제:

```abap
type BooksInput { title: String; stock: Integer; }
action UploadBooks(items: array of BooksInput) returns Integer;
```

---

## 오류와 문제 세부 정보

의미 있는 코드와 메시지를 반환하세요. 내부 정보는 노출하지 마세요.

```js
if (!req.data.title) return req.error(400, "title is required");
if (!req.user.is("admin")) return req.reject(403, "forbidden");
```

일괄 작업에서는 항목별 오류를 모아 요약 구조(인덱스와 메시지)로 반환하세요.

---

## 설정과 기능

개발 경험을 개선하는 `package.json` 설정:

```json
{
  "cds": {
    "requires": { "db": "sqlite" },
    "features": { "odata_new_parser": true }
  }
}
```

FE v4에서 고급 `$apply` 파이프라인을 쓸 때는 새 OData 파서를 사용하세요.

---

## 테스트 (cds.test)

핸들러를 작게 유지하고 cds 테스트 유틸리티나 실행 중인 서버를 대상으로 supertest로 테스트하세요.

```js
// example pseudo‑test
const srv = await cds.serve("CatalogService").in(app);
await POST("/catalog/Restock", { bookID, amount: 5 }).expect(200);
```

외부 의존성(메시징, destination 등)은 작은 모듈 뒤에 두고 목으로 대체하세요.

---

## 성능 팁

- N+1 쿼리를 피하세요: `IN` 절이나 프로젝션의 조인으로 묶으세요.
- 필터링하는 필드에 인덱스를 두고, 긴 varchar 키보다 UUID를 쓰세요.
- 일관되게 페이지네이션하세요 (`$top`, `$skip`, 키 기준 안정적인 정렬).
- 클라이언트 반복문 대신 어노테이션과 `$apply`로 서버 측 집계를 고려하세요.

---

## 체크리스트 (TL;DR)

- DB: 타입, 제약, 컴포지션, 감사.
- SRV: 프로젝션, 안정적인 이름, 명령은 액션, 조회는 함수.
- 어노테이션은 DB/SRV가 아니라 앱 계층에.
- 핸들러: 트랜잭션, 이른 검증, 명확한 오류, 명시적 쿼리.
- 보안: 역할과 함께 `@restrict`, 기본은 거부.
- 핸들러와 계약 테스트, 외부 의존성은 목으로.
- 진화를 계획하세요: 프로젝션 덕분에 이름 변경과 숨기기가 쉬워집니다.

---
