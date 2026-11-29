---
title: "claude-multi | El plan entre Pro y Max"
summary: "Pro se acaba a mitad de refactor y Max cuesta cinco veces más. Cómo dos o más cuentas Pro funcionan como una sola sesión de Claude Code: cuentas como carpetas, un bucle lanzador y un cambio que conserva el contexto."
---

Las 7 de la tarde. Estoy en mitad de un refactor, los tests por fin en verde, Claude a tope, y de repente: *You've hit your 5-hour limit · resets 11pm.*

Cuatro horas. Podría salir a pasear. Podría tocar césped. O podría salir de esta a base de ingeniería. Ya sabes cuál elegí: [claude-multi](https://github.com/GonzaloMB/claude-multi).

## El hueco en la página de precios

En el momento de escribir esto, Pro cuesta 20 $ al mes y el siguiente plan, Max, 100 $ por cinco veces el uso. No hay nada en medio. Una segunda cuenta Pro sí lo está:

| Plan | Al mes | Uso (Pro = 1×) |
| --- | --- | --- |
| Pro | 20 $ | 1× |
| 2 × Pro | 40 $ | 2× |
| Max | 100 $ | 5× |

Para mí, 2× es el punto justo: unas ocho horas al día con agentes de código sin chocar con el muro. El problema de tener dos cuentas nunca fue el dinero. Era el malabarismo: cerrar sesión, volver a entrar, perder la conversación, explicar otra vez la tarea, adivinar qué cuenta tiene margen. Balanceo de carga hecho por un humano, y mal.

## Las cuentas son carpetas

Claude Code guarda todo en una carpeta de configuración, y `CLAUDE_CONFIG_DIR` le indica otra. Así, la cuenta A es `~/.claude` y la B es `~/.claude-b`. Un paso de sincronización enlaza en la carpeta de A todo lo que se puede compartir: sesiones, historial, memoria, `CLAUDE.md`, ajustes, skills y plugins. Los logins y las cachés nunca se comparten. Mismo cerebro, carteras separadas.

```bash
account add b   # crea ~/.claude-b y comparte todo menos el login
claude-b        # inicia sesión una vez con la segunda cuenta
account add c   # y c, d… igual
```

Como las sesiones se comparten, `claude --resume <id>` encuentra la misma conversación desde cualquier cuenta. Ese detalle es el que hace posible todo lo demás.

## Failover sin perder el contexto

El lanzador envuelve `claude` en un bucle. Cuando una cuenta llega a su límite, en vez del menú para mejorar el plan aparece una pregunta. Pulsas `1`, Claude se cierra y el lanzador reabre **el mismo ID de sesión** en la siguiente cuenta con margen. Claude sigue donde lo dejó.

```blueprint title="Cuando llega el límite"
group 2,0 1x2 "cuentas"
node me     0,0 "tú" "claude" actor
node launch 1,0 "lanzador" "bucle zsh" service
node a      2,0 "cuenta A" "~/.claude" agent
node usage  0,1 "uso" "caché de 60 s" service
node pick   1,1 "otra cuenta" "con margen libre" service
node b      2,1 "cuenta B" "~/.claude-b" agent
node api    0,2 "Anthropic" "cifras de /usage" ext
node shared 1,2 "compartido" "sesiones · memoria" db
edge me -> launch
edge launch -> a "ejecuta"
edge launch -> pick "límite"
edge usage -> pick "5h · semana"
edge pick -> b "resume"
edge api -> usage
edge shared -> pick "ID de sesión"
```

## Ingeniería en lo aburrido

- **Educado con la API.** El uso sale del mismo endpoint que lee `/usage`, con una caché de un minuto. Cinco sesiones abiertas siguen haciendo más o menos una petición por minuto y cuenta.
- **Degradación elegante.** Ese endpoint no es una API pública. Si cambia, las cifras se quedan en blanco y el cambio de cuenta sigue funcionando. Lo opcional puede fallar; lo esencial, no.
- **Secretos aburridos.** El token OAuth de cada cuenta se lee del llavero de macOS y se pasa a `curl` por stdin, así que nunca aparece en la lista de procesos ni toca el disco. Solo va a un sitio: `api.anthropic.com`.
- **Ojo con el contexto.** Por encima de 200k tokens, la conversación se compacta de camino a la siguiente cuenta.

## Buscar el equilibrio

Mis reglas: primero la cuenta por defecto, para que la segunda llegue fresca al empujón de la noche. Si estoy a mitad de tarea, cambio. Si iba a parar de todas formas, elijo *esperar* y la sesión continúa sola cuando se reinicia el límite. `CC_AT_LIMIT` decide el comportamiento: `ask`, `switch` o `stop`.

Y si vacío las dos cuentas a menudo, son los datos diciéndome que Max es el plan que me toca. Perfecto: claude-multi ha hecho su trabajo dándome los números.

Una regla que no es mía: cada cuenta tiene que ser una suscripción de pago tuya y usada por ti. No compartas cuentas, y lee los [Consumer Terms](https://www.anthropic.com/legal/consumer-terms) y la [Usage Policy](https://www.anthropic.com/legal/aup) de Anthropic. claude-multi es un proyecto independiente, sin relación con Anthropic.

¿Está sobredimensionado? Es un bucle de zsh, unos cuantos enlaces simbólicos y una caché. Para un muro con el que me choco todos los días, me parece justo la cantidad de ingeniería que hacía falta.
