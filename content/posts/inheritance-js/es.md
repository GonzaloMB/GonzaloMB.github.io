---
title: "Herencia | JS"
summary: "Clases, extends y la cadena de prototipos de JavaScript: cómo se heredan propiedades y métodos y en qué se diferencia del modelo clásico."
---

## Definición e importancia de la herencia en programación

La herencia es un concepto clave de la programación orientada a objetos (POO) que permite que una clase herede propiedades y comportamientos de otra. Esta jerarquía favorece la reutilización de código, reduce la redundancia y simplifica la gestión de clases relacionadas. La herencia es fundamental para modelar relaciones del mundo real, con una organización más clara y estructuras de código más fáciles de mantener.

La herencia no solo fomenta la reutilización del código existente, sino que establece una jerarquía natural entre clases. Al derivar clases nuevas de otras existentes, se pueden crear implementaciones más específicas manteniendo la funcionalidad común. Este mecanismo ayuda a construir un código más modular y ordenado, donde los cambios en la clase base se propagan automáticamente a las derivadas, lo que mejora la consistencia y reduce el esfuerzo de mantenimiento.

## Ventajas de la herencia para reutilizar y organizar el código

La herencia permite reutilizar código creando jerarquías en las que las clases comparten propiedades y métodos. Así se evita la duplicación y se garantiza que la funcionalidad sea coherente entre clases, lo que mejora la mantenibilidad y la escalabilidad en aplicaciones grandes.

En proyectos grandes, gestionar código parecido repartido en muchas clases se vuelve pesado. La herencia lo resuelve centralizando la lógica compartida en una clase base. Las subclases heredan esa lógica, de modo que cualquier mejora o corrección en la clase base se refleja automáticamente en todas ellas. Esto ahorra tiempo y asegura un comportamiento uniforme en toda la aplicación.

# Clases en JavaScript

## Introducción a las clases de ES6

Introducidas en ES6 (ECMAScript 2015), las clases de JavaScript ofrecen una sintaxis más sencilla y ordenada para definir objetos y gestionar la herencia. Aunque se parecen a las de los lenguajes POO clásicos, son azúcar sintáctico sobre el modelo de herencia basado en prototipos de JavaScript.

Antes de ES6, los desarrolladores de JavaScript recurrían a funciones constructoras y a la cadena de prototipos para simular el comportamiento de las clases. La sintaxis `class` facilitó crear y extender objetos y acercó JavaScript a los paradigmas POO de lenguajes como Java y C++. Aun así, conviene entender que, por debajo, JavaScript sigue usando prototipos para la herencia.

## Sintaxis y uso

La sintaxis de clases en JavaScript es directa y fácil de entender. Permite definir una estructura básica para los objetos, y las clases se pueden extender con la palabra clave `extends` para heredar de una clase padre.

Las clases pueden incluir constructores, métodos, getters, setters y métodos estáticos. Dan una estructura clara a la creación de objetos y encapsulan propiedades y comportamientos relacionados.

## Constructores y creación de instancias

Un constructor es un método especial que inicializa las nuevas instancias de una clase. Define las propiedades necesarias y deja el objeto listo para usarse. Los constructores son clave en la creación de objetos, porque fijan el estado inicial de cada instancia.

Al crear una instancia con la palabra clave `new`, el constructor se llama automáticamente. Los constructores pueden recibir parámetros para personalizar el nuevo objeto.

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

# Extender clases

## Usar `extends` para crear subclases

La palabra clave `extends` permite crear subclases que heredan de una clase padre. Así la subclase hereda los métodos y propiedades del padre y puede construir sobre ellos.

Este mecanismo de herencia es fundamental para crear clases especializadas a partir de otras generales. Fomenta la reutilización y una estructura lógica de las clases relacionadas, lo que hace el código más mantenible y escalable.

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

# Objetos y herencia prototípica

## El modelo de herencia basado en prototipos de JavaScript

JavaScript usa un modelo de herencia basado en prototipos, en el que los objetos heredan propiedades y métodos directamente de otros objetos. Cada objeto tiene una propiedad oculta `[[Prototype]]` que lo enlaza con otro objeto, formando una cadena de prototipos que permite compartir comportamiento sin estructuras de herencia clásica.

Esta cadena de prototipos significa que, si una propiedad o un método no está en un objeto, JavaScript lo busca en su prototipo, y así sucesivamente, hasta encontrarlo o llegar al final de la cadena (`null`). Esto permite una herencia dinámica y es la base de cómo funcionan los objetos en JavaScript.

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

## Cómo heredan los objetos propiedades y métodos

Un objeto puede acceder a las propiedades y métodos de su prototipo, lo que hace la herencia dinámica y flexible. Este modelo permite reutilizar y extender comportamientos sin estructuras rígidas.

Puedes crear un objeto que herede de otro con `Object.create()`. Este método crea un objeto nuevo con el prototipo indicado.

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

Otra forma de establecer herencia prototípica es `Object.setPrototypeOf()`, que fija el prototipo de un objeto ya existente.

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

**Explicación:**

- **Definir el objeto prototipo:** los métodos y propiedades se definen directamente en el objeto prototipo.
- **Fijar el prototipo:** `Object.setPrototypeOf()` convierte un objeto en el prototipo de otro.
- **Acceder a los métodos heredados:** el objeto que hereda puede usar los métodos y propiedades de su prototipo.

**Nota:** aunque `Object.setPrototypeOf()` permite fijar el prototipo después de crear el objeto, en general se recomienda usar `Object.create()` siempre que se pueda, ya que cambiar el prototipo de un objeto existente puede afectar al rendimiento.

## Diferencias entre la herencia prototípica y la clásica

En la herencia prototípica, los objetos heredan directamente de otros objetos, lo que crea una jerarquía flexible. La herencia clásica, como en Java, define clases rígidas. El modelo de JavaScript es más adaptable, aunque exige entender las cadenas de prototipos.

La herencia clásica se basa en clases e instancias, con una distinción clara entre ambas. La prototípica difumina esa línea, porque cualquier objeto puede servir de prototipo de otros. Esto da estructuras más flexibles y dinámicas, aunque puede resultar menos intuitivo para quien viene de la POO clásica.

# Propiedades frente a métodos

## Diferencia entre propiedades (datos) y métodos (funciones) en los objetos

En JavaScript, las propiedades guardan datos del objeto y los métodos son funciones asociadas a él. Las propiedades definen el estado de un objeto; los métodos, su comportamiento.

Entender la diferencia es clave para manipular objetos bien. Las propiedades se pueden ver como sustantivos (p. ej., `name`, `age`) y los métodos como verbos (p. ej., `run`, `speak`). Esta distinción ayuda a diseñar objetos que representen fielmente las entidades de tu aplicación.

### Ejemplos:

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

En un objeto que representa un coche:

- **Propiedades:** `brand` y `model` guardan datos sobre el coche.
- **Métodos:** `startEngine` y `drive` definen las acciones que puede realizar.

### Usar propiedades y métodos juntos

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

En un objeto que representa un rectángulo:

- **Propiedades:** `width` y `height` definen sus dimensiones.
- **Métodos:** `area` y `perimeter` calculan valores a partir de las propiedades.

### Modificar propiedades y métodos

Las propiedades se pueden modificar directamente, y los métodos pueden cambiar el estado del objeto modificando sus propiedades.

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

En un objeto que representa una cuenta bancaria:

- La propiedad `balance` representa el estado de la cuenta.
- Los métodos `deposit` y `withdraw` modifican la propiedad `balance`.

### Propiedades de acceso (getters y setters)

Las propiedades de acceso permiten definir métodos a los que se accede como si fueran propiedades. Por ejemplo:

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

- Un getter `fullName` que devuelve la combinación de `firstName` y `lastName`.
- Un setter `fullName` que divide la cadena recibida y actualiza `firstName` y `lastName`.

## Cómo afecta la herencia a propiedades y métodos

Las subclases pueden acceder a las propiedades y métodos heredados, pero también sobrescribirlos. Esta flexibilidad permite personalizar el comportamiento sin dejar de reutilizar la funcionalidad compartida.

Sobrescribir permite que una subclase dé su propia implementación de un método ya definido en la superclase. Es esencial para adaptar el comportamiento heredado a las necesidades concretas de la subclase manteniendo una interfaz común.

### Ejemplo de sobrescritura de métodos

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

En una jerarquía de clases `Animal`:

- La clase base `Animal` tiene un método `makeSound`.
- La subclase `Dog` sobrescribe `makeSound` con su propia implementación.

### Heredar propiedades y añadir otras nuevas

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

En una jerarquía de clases `Employee`:

- La subclase `Manager` hereda la propiedad `name` y el método `work` de `Employee`.
- Añade una propiedad nueva, `department`, y sobrescribe el método `work`.

---
