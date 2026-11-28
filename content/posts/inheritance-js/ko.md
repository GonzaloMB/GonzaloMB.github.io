---
title: "상속 | JS"
summary: "JavaScript의 클래스, extends, 프로토타입 체인: 속성과 메서드가 어떻게 상속되고 고전적 모델과 무엇이 다른지."
---

## 프로그래밍에서 상속의 정의와 중요성

상속은 객체 지향 프로그래밍(OOP)의 핵심 개념으로, 한 클래스가 다른 클래스의 속성과 동작을 물려받을 수 있게 합니다. 이런 계층 구조는 코드 재사용을 가능하게 하고, 중복을 줄이며, 관련된 클래스들을 관리하기 쉽게 만듭니다. 상속은 현실 세계의 관계를 모델링하는 데 매우 중요하며, 더 명확하게 정리되고 유지보수하기 쉬운 코드 구조를 만들어 줍니다.

상속은 기존 코드의 재사용을 촉진할 뿐 아니라 클래스 사이에 자연스러운 계층을 세웁니다. 기존 클래스에서 새 클래스를 파생하면 공통 기능은 유지한 채 더 구체적인 구현을 만들 수 있습니다. 이 메커니즘 덕분에 코드베이스가 더 모듈화되고 정리되며, 기본 클래스의 변경이 파생 클래스에 자동으로 전파되어 일관성이 높아지고 유지보수 부담이 줄어듭니다.

## 코드 재사용과 구조화를 위한 상속의 장점

상속을 사용하면 클래스들이 속성과 메서드를 공유하는 계층을 만들어 코드를 재사용할 수 있습니다. 이렇게 하면 중복을 피하고 클래스 간 기능의 일관성을 보장해, 큰 애플리케이션에서 유지보수성과 확장성이 좋아집니다.

큰 프로젝트에서는 여러 클래스에 흩어진 비슷한 코드를 관리하기가 번거로워집니다. 상속은 공유 로직을 기본 클래스에 모아 이 문제를 해결합니다. 하위 클래스는 이 로직을 물려받으므로, 기본 클래스의 개선이나 버그 수정이 모든 하위 클래스에 자동으로 반영됩니다. 시간을 아낄 뿐 아니라 애플리케이션 전반에서 동작을 일관되게 유지할 수 있습니다.

# JavaScript의 클래스

## ES6 클래스 소개

ES6(ECMAScript 2015)에서 도입된 JavaScript 클래스는 객체를 정의하고 상속을 관리하는 더 간단하고 정돈된 문법을 제공합니다. 고전적인 OOP 언어의 클래스와 비슷해 보이지만, 실제로는 JavaScript의 프로토타입 기반 상속 모델 위에 얹은 문법적 설탕입니다.

ES6 이전에는 생성자 함수와 프로토타입 체인으로 클래스 같은 동작을 흉내 냈습니다. `class` 문법 덕분에 객체를 만들고 확장하기가 쉬워졌고, JavaScript가 Java나 C++ 같은 언어의 OOP 패러다임에 더 가까워졌습니다. 그래도 내부적으로 JavaScript는 여전히 프로토타입으로 상속한다는 점을 이해해야 합니다.

## 문법과 사용법

JavaScript의 클래스 문법은 직관적이고 이해하기 쉽습니다. 객체의 기본 구조를 정의할 수 있고, `extends` 키워드로 부모 클래스를 상속해 확장할 수 있습니다.

클래스에는 생성자, 메서드, getter, setter, 정적 메서드를 넣을 수 있습니다. 객체 생성에 명확한 구조를 주고 관련된 속성과 동작을 캡슐화합니다.

## 생성자와 인스턴스 생성

생성자는 클래스의 새 인스턴스를 초기화하는 특별한 메서드입니다. 필요한 속성을 설정하고 객체를 사용할 수 있게 준비합니다. 생성자는 각 인스턴스의 초기 상태를 정하므로 객체 생성의 핵심입니다.

`new` 키워드로 인스턴스를 만들면 생성자가 자동으로 호출됩니다. 생성자는 매개변수를 받아 새 객체를 원하는 대로 설정할 수 있습니다.

```javascript
// Inheritance using Classes
class Person {
  talk() {
    return "Talking";
  }
}

const me = new Person();
const you = new Person();
console.log(me.talk()); // Output: Talking
console.log(you.talk()); // Output: Talking

// To update the function for both instances you only have to do it once:
Person.prototype.talk = function () {
  return "New and improved Talking";
};

console.log(me.talk()); // Output: New and improved Talking
console.log(you.talk()); // Output: New and improved Talking
```

# 클래스 확장하기

## `extends`로 하위 클래스 만들기

`extends` 키워드로 부모 클래스를 상속하는 하위 클래스를 만들 수 있습니다. 하위 클래스는 부모의 메서드와 속성을 물려받고 그 위에 기능을 더할 수 있습니다.

이 상속 메커니즘은 일반적인 클래스에서 특화된 클래스를 만드는 데 필수적입니다. 코드 재사용과 관련 클래스의 논리적인 구조화를 촉진해 코드베이스를 더 유지보수하기 쉽고 확장 가능하게 만듭니다.

```javascript
// Extending a Class using 'extends'
class Person {
  talk() {
    return "Talking";
  }
}

class SuperHuman extends Person {
  fly() {
    return "Flying";
  }
}

const me = new Person();
console.log(me.talk()); // Output: Talking
console.log(me.fly); // Output: undefined

const you = new SuperHuman();
console.log(you.fly()); // Output: Flying
console.log(you.talk()); // Output: Talking
```

# 객체와 프로토타입 상속

## JavaScript의 프로토타입 기반 상속 모델

JavaScript는 프로토타입 기반 상속 모델을 사용합니다. 객체가 다른 객체로부터 직접 속성과 메서드를 물려받습니다. 모든 객체에는 다른 객체를 가리키는 숨겨진 `[[Prototype]]` 속성이 있어, 고전적인 상속 구조 없이도 동작을 공유하는 프로토타입 체인을 이룹니다.

프로토타입 체인이란, 어떤 속성이나 메서드가 객체에 없으면 JavaScript가 그 객체의 프로토타입을 찾아보고, 다시 그 프로토타입을 찾아보는 식으로 속성을 찾거나 체인의 끝(`null`)에 도달할 때까지 올라간다는 뜻입니다. 이것이 동적인 상속을 가능하게 하며, JavaScript 객체가 동작하는 방식의 기본입니다.

```blueprint title="Prototype chain · how you.talk() is resolved"
node call 0,0 "you.talk()" "lookup" actor
node you  1,0 "you" "own properties" w=1.3
node sh   1,1 "SuperHuman.prototype" "fly()" w=1.3
node per  1,2 "Person.prototype" "talk()" w=1.3
node obj  1,3 "Object.prototype" "toString() …" w=1.3
node nul  1,4 "null" "end of chain → undefined" ext w=1.3
node hit  0,2 "found here" "returns talk()" doc
edge call -> you
edge you -> sh "[[Prototype]]"
edge sh -> per "[[Prototype]]"
edge per -> obj "[[Prototype]]"
edge obj -> nul
edge per -> hit
```

```javascript
// Inheritance using a Constructor Function
function Person() {}
Person.prototype.talk = function () {
  return "Talking";
};

const me = new Person();
const you = new Person();
console.log(me.talk()); // Output: Talking
console.log(you.talk()); // Output: Talking
```

## 객체가 속성과 메서드를 물려받는 방식

객체는 자신의 프로토타입에 있는 속성과 메서드에 접근할 수 있어, 상속이 동적이고 유연합니다. 이 모델은 경직된 구조 없이 동작을 재사용하고 확장할 수 있게 해 줍니다.

`Object.create()`로 다른 객체를 상속하는 객체를 만들 수 있습니다. 이 메서드는 지정한 프로토타입을 가진 새 객체를 만듭니다.

```javascript
// Inheritance using pure objects with Object.create()
const person = {
  talk() {
    return "Talking";
  },
};

const me = Object.create(person);
console.log(me.talk()); // Output: Talking
```

프로토타입 상속을 설정하는 또 다른 방법은 이미 있는 객체의 프로토타입을 지정하는 `Object.setPrototypeOf()`입니다.

```javascript
// Inheritance using pure objects with Object.setPrototypeOf()
const person = {
  talk() {
    return "Talking";
  },
};

const me = {};
Object.setPrototypeOf(me, person);
console.log(me.talk()); // Output: Talking
```

**설명:**

- **프로토타입 객체 정의:** 메서드와 속성을 프로토타입 객체에 직접 정의합니다.
- **프로토타입 설정:** `Object.setPrototypeOf()`로 한 객체를 다른 객체의 프로토타입으로 지정합니다.
- **상속된 메서드 사용:** 상속받은 객체는 프로토타입의 메서드와 속성을 쓸 수 있습니다.

**참고:** `Object.setPrototypeOf()`로 생성 후에 프로토타입을 바꿀 수 있지만, 기존 객체의 프로토타입을 바꾸면 성능에 영향을 줄 수 있으므로 가능하면 `Object.create()`를 쓰는 것이 일반적으로 권장됩니다.

## 프로토타입 상속과 고전적 상속의 차이

프로토타입 상속에서는 객체가 다른 객체를 직접 상속해 유연한 계층을 만듭니다. Java 같은 언어의 고전적 상속은 경직된 클래스를 정의합니다. JavaScript의 모델은 더 유연하지만 프로토타입 체인을 이해해야 합니다.

고전적 상속은 클래스와 인스턴스를 기반으로 하며 둘 사이의 구분이 명확합니다. 프로토타입 상속은 어떤 객체든 다른 객체의 프로토타입이 될 수 있어 이 경계가 흐려집니다. 더 유연하고 동적인 구조가 가능하지만, 고전적인 OOP에 익숙한 사람에게는 덜 직관적일 수 있습니다.

# 속성과 메서드

## 객체의 속성(데이터)과 메서드(함수)의 차이

JavaScript에서 속성은 객체에 관한 데이터를 저장하고, 메서드는 객체에 연결된 함수입니다. 속성은 객체의 상태를, 메서드는 객체의 동작을 정의합니다.

이 차이를 이해하는 것이 객체를 잘 다루는 열쇠입니다. 속성은 명사(예: `name`, `age`), 메서드는 동사(예: `run`, `speak`)로 생각할 수 있습니다. 이 구분은 애플리케이션의 개체를 정확히 표현하는 객체를 설계하는 데 도움이 됩니다.

### 예제:

```javascript
const Person = {
  name: "Gon", // Property
  age: 28, // Property
  talk() {
    // Method
    console.log("Hello! My name is " + this.name + "and I'm " + this.age);
  },
  run() {
    // Method
    console.log("I'm running!");
  },
};

console.log(Person.name); // Output: Gon
console.log(Person.age); // Output: 28
Person.talk(); // Output: Hello! My name is Gon and I'm 28
Person.run(); // Output: I'm running!
```

자동차를 나타내는 객체에서:

- **속성:** `brand`와 `model`은 자동차에 관한 데이터를 저장합니다.
- **메서드:** `startEngine`과 `drive`는 자동차가 할 수 있는 동작을 정의합니다.

### 속성과 메서드를 함께 쓰기

```javascript
const rectangle = {
  width: 10, // Property
  height: 5, // Property
  area() {
    // Method
    return this.width * this.height;
  },
  perimeter() {
    // Method
    return 2 * (this.width + this.height);
  },
};

console.log(rectangle.area()); // Output: 50
console.log(rectangle.perimeter()); // Output: 30
```

사각형을 나타내는 객체에서:

- **속성:** `width`와 `height`가 크기를 정의합니다.
- **메서드:** `area`와 `perimeter`가 속성을 바탕으로 값을 계산합니다.

### 속성과 메서드 수정하기

속성은 직접 수정할 수 있고, 메서드는 속성을 바꿔 객체의 상태를 변경할 수 있습니다.

```javascript
const bankAccount = {
  balance: 1000, // Property
  deposit(amount) {
    // Method
    this.balance += amount;
    console.log(`Deposited $${amount}. New balance: $${this.balance}`);
  },
  withdraw(amount) {
    // Method
    if (amount <= this.balance) {
      this.balance -= amount;
      console.log(`Withdrew $${amount}. New balance: $${this.balance}`);
    } else {
      console.log("Insufficient funds");
    }
  },
};

bankAccount.deposit(500); // Output: Deposited $500. New balance: $1500
bankAccount.withdraw(200); // Output: Withdrew $200. New balance: $1300
console.log(bankAccount.balance); // Output: 1300
```

은행 계좌를 나타내는 객체에서:

- `balance` 속성은 계좌의 상태를 나타냅니다.
- `deposit`과 `withdraw` 메서드는 `balance` 속성을 변경합니다.

### 접근자 속성 (getter와 setter)

접근자 속성을 쓰면 속성처럼 접근하는 메서드를 정의할 수 있습니다. 예를 들어:

```javascript
const person = {
  firstName: "John", // Property
  lastName: "Doe", // Property
  get fullName() {
    // Getter Method
    return `${this.firstName} ${this.lastName}`;
  },
  set fullName(name) {
    // Setter Method
    [this.firstName, this.lastName] = name.split(" ");
  },
};

console.log(person.fullName); // Output: John Doe
person.fullName = "Jane Smith";
console.log(person.firstName); // Output: Jane
console.log(person.lastName); // Output: Smith
```

- `firstName`과 `lastName`을 합쳐 반환하는 `fullName` getter.
- 받은 문자열을 나눠 `firstName`과 `lastName`을 갱신하는 `fullName` setter.

## 상속이 속성과 메서드에 미치는 영향

상속된 속성과 메서드는 하위 클래스에서 쓸 수 있지만 재정의할 수도 있습니다. 이 유연성 덕분에 공유 기능을 재사용하면서 동작을 맞춤화할 수 있습니다.

재정의(오버라이딩)는 하위 클래스가 상위 클래스에 이미 정의된 메서드를 자신만의 방식으로 구현하게 해 줍니다. 공통 인터페이스를 유지하면서 상속받은 동작을 하위 클래스의 필요에 맞게 조정하는 데 필수적입니다.

### 메서드 재정의 예제

```javascript
class Animal {
  constructor(name) {
    this.name = name; // Property
  }

  makeSound() {
    // Method
    console.log(`${this.name} makes a sound.`);
  }
}

class Dog extends Animal {
  makeSound() {
    // Overridden Method
    console.log(`${this.name} barks.`);
  }
}

const animal = new Animal("Generic Animal");
animal.makeSound(); // Output: Generic Animal makes a sound.

const dog = new Dog("Rex");
dog.makeSound(); // Output: Rex barks.
```

`Animal` 클래스 계층에서:

- 기본 클래스 `Animal`에는 `makeSound` 메서드가 있습니다.
- 하위 클래스 `Dog`는 `makeSound`를 자신만의 구현으로 재정의합니다.

### 속성을 상속하고 새 속성 추가하기

```javascript
class Employee {
  constructor(name) {
    this.name = name; // Property
  }

  work() {
    // Method
    console.log(`${this.name} is working.`);
  }
}

class Manager extends Employee {
  constructor(name, department) {
    super(name);
    this.department = department; // New Property
  }

  work() {
    console.log(`${this.name} is managing the ${this.department} department.`);
  }
}

const manager = new Manager("Alice", "Sales");
manager.work(); // Output: Alice is managing the Sales department.
```

`Employee` 클래스 계층에서:

- 하위 클래스 `Manager`는 `Employee`에서 `name` 속성과 `work` 메서드를 물려받습니다.
- 새 속성 `department`를 추가하고 `work` 메서드를 재정의합니다.

---
