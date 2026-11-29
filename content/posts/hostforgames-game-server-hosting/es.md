---
title: "HostForGames | Del pago a un servidor de juegos encendido"
summary: "La arquitectura de HostForGames, un side project de hosting de servidores de juegos con más de 100 usuarios: el pago con PayPal como máquina de estados, aprovisionamiento automático en Pterodactyl, un ciclo de vida con cron y despliegues que se deshacen solos."
---

Hay gente que desconecta jugando al salir del trabajo. Yo desconecto alojando los juegos de otros. [HostForGames](https://www.hostforgames.com) es un side project que llevamos entre unos pocos: eliges juego y plan, pagas y al poco tu servidor de Minecraft o de Arma Reforger está en marcha. Más de 100 usuarios nos alquilan servidores.

La landing es lo fácil. Lo interesante es todo lo que pasa entre el botón de *Pagar* y un servidor al que te puedes conectar, sin nadie despierto a las 3 de la mañana pulsando botones.

## La forma del sistema

Una sola app de SvelteKit hace la web, la API y las tareas programadas. Corre en Docker junto a su base de datos SQLite (modo WAL, migraciones SQL versionadas), detrás de Cloudflare. Los servidores de juego no viven ahí: [Pterodactyl](https://pterodactyl.io) los ejecuta en nodos aparte, un contenedor por servidor.

```blueprint title="HostForGames de un vistazo"
group 0,1 2x1 "VPS · Docker"
node customer 0,0 "cliente" "navegador" actor
node cf      1,0 "Cloudflare" "TLS · WAF · DDoS" ext
node db      0,1 "SQLite" "WAL · migraciones" db
node app     1,1 "SvelteKit" "web · API · cron" service
node ptero   2,1 "Pterodactyl" "panel + API" service
node paypal  1,2 "PayPal" "pedidos · captura" ext
node wings   2,2 "nodos Wings" "Docker por servidor" app
node players 2,3 "jugadores" "cliente del juego" actor
edge customer -> cf "HTTPS"
edge cf -> app
edge app <-> db
edge app -> ptero "API"
edge app <-> paypal
edge ptero -> wings "despliega"
edge players -> wings "partidas"
```

## El pago es una máquina de estados

El dinero es lo único que no puedes reintentar a la ligera, así que el pago tiene dos mitades.

**Crear el pedido.** El navegador nunca decide el precio. El servidor recarga los planes, aplica él mismo descuentos, créditos o el prorrateo de una mejora, comprueba que hay un nodo con hueco para un servidor nuevo y solo entonces crea el pedido en PayPal y guarda el nuestro como pendiente.

**Capturar.** Aquí es donde se mueve el dinero de verdad, así que está hecho para sobrevivir a reintentos y dobles clics. La captura es idempotente, el importe y la divisa que cobra PayPal tienen que coincidir con lo que calculamos, y cada pedido pasa por tres estados registrados: sin cobrar, cobrado pero aún sin entregar, entregado. El del medio es el punto de no retorno: en cuanto tenemos el dinero, cada reintento avanza y nadie paga dos veces. Solo cuando se confirma la transacción en la base de datos (suscripción, descuentos y créditos: todo o nada) tocamos el panel.

## Aprovisionar: que el panel haga el trabajo duro

Pterodactyl le da gratis al cliente la parte difícil de la interfaz: consola, ficheros, copias de seguridad, encender y apagar. Cada juego es un *egg*: una imagen Docker, un comando de arranque y sus variables. Lo nuestro es el pegamento:

1. Buscar la cuenta del cliente en el panel por email, o crearla.
2. Por cada plan comprado: elegir un nodo con capacidad y tomar un bloqueo de aprovisionamiento, para que dos pagos no reclamen el mismo hueco.
3. Asignar puertos, leer el egg y crear el servidor con los límites de CPU, RAM y disco del plan.
4. Guardar el ID del servidor junto a la suscripción.

Una mejora cambia los límites del servidor. Una renovación lo reactiva. Si un paso falla después del pago, el pedido pasa a aprovisionamiento manual en vez de fallar en silencio. Los extras, como una base de datos MariaDB o un bot de Discord, también son eggs, generados por scripts del repo.

## Un ciclo de vida que va solo

Las suscripciones son mensuales y un cron pasa a cada una por los mismos estados. Cada ejecución toma un bloqueo en la base de datos, así que dos ejecuciones solapadas nunca suspenden dos veces el mismo servidor.

```blueprint title="Ciclo de vida de una suscripción"
node active  0,0 "activa" "pagada hasta el fin" app
node warned  1,0 "avisada" "a 3 días · a 1 día" doc
node susp    2,0 "suspendida" "7 días de gracia" service
node renew   0,1 "renovación" "captura PayPal" ext
node deleted 2,1 "borrada" "servidor eliminado" db
edge active -> warned "cron"
edge warned -> susp "vence"
edge susp -> deleted "tras 7 días"
edge renew -> active "+1 mes"
```

Renovar estando suspendido alarga la fecha de fin y reactiva el servidor, así que nadie pierde su mundo por pagar tarde.

## Despliegues que se deshacen solos

Cada pull request pasa la comprobación de tipos, los tests unitarios y de integración, las migraciones sobre una copia de la base de datos, la build y una auditoría de dependencias. Un merge a la rama principal lo despliega:

- La versión se empaqueta y se copia al servidor por SSH.
- Un bloqueo asegura que solo corre un despliegue a la vez.
- La base de datos se copia en caliente y la imagen en marcha se guarda como rollback.
- La imagen nueva se construye mientras el contenedor viejo sigue sirviendo; luego arranca y tiene que pasar un health check.
- Si no lo pasa, vuelven el código y la imagen anteriores, sin recompilar. La base de datos nunca se restaura sola: las migraciones son aditivas y restaurar tiraría lo que los clientes escribieron entretanto.

## Los DDoS van incluidos

Los servidores de juegos atraen DDoS como nada. Alguien pierde una partida y alguien alquila una botnet. La web está detrás de Cloudflare, y el registro y el login pasan por Turnstile para que los bots no acaparen servidores gratis. El tráfico de juego es TCP y UDP directo a los nodos, así que no se puede esconder detrás de un proxy HTTP: necesita mitigación a nivel de red.

## Lo que yo me llevaría

- Trata la captura del pago como una máquina de estados con un punto de no retorno.
- Deja que un panel probado se encargue de la interfaz difícil. Tú encárgate del pegamento.
- Haz que desplegar sea aburrido: backup, health check y rollback automático.
- Escribe tus modos de fallo antes de que los encuentren tus clientes.

Llevar un negocio de hosting como side project significa que un servidor se puede caer mientras estoy en una reunión sobre servidores que se caen. Ingeniería, pero recursiva.
