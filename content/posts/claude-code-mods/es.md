---
title: "Mods de Claude Code | Cinco horas para ahorrar dos minutos"
summary: "La manía de pasar horas automatizando tareas de dos minutos, y los mods de Claude Code que hice para problemas que me busco yo solo: progreso, imágenes y pegado."
---

Tengo una confesión. Hay cosas en mi día que me cuestan dos minutos. Dos. Una persona razonable las hace y sigue con su vida. Yo creo una carpeta, escribo `git init` y desaparezco toda la tarde.

Si eres ingeniero, sabes exactamente de lo que hablo. Es una enfermedad profesional y no tiene cura.

## La manía

La primera vez lo haces a mano. La segunda arrugas la nariz. A la tercera ya estás pensando en la arquitectura.

Los números no ayudan. Una tarea de dos minutos, una vez al día, unos 220 días laborables al año:

| Tiempo que dedicas a automatizarla | Lo recuperas en |
| --- | --- |
| 1 hora | 30 días laborables |
| 5 horas | 150 días laborables |
| 20 horas | casi 3 años |

xkcd ya lo dibujó hace tiempo: [Is It Worth the Time?](https://xkcd.com/1205/) Todos conocemos la tabla. Todos la ignoramos.

## Lo bonito

Y creo que está bien, porque ahí está lo bonito de la ingeniería: **ingeniar soluciones a problemas que nos buscamos nosotros mismos**. Nadie me ha pedido una barra de progreso. Nadie más se queja de que `[Image #2]` no tenga foto. Solo yo. Y justo por eso arreglarlo sienta tan bien.

Además te llevas algo que la tabla no cuenta: aprendes cómo funciona tu herramienta por dentro, dónde están sus límites y qué hace cuando nadie mira.

## Mis problemas autoinfligidos

Paso el día en [Claude Code](https://claude.com/claude-code), y admite **mods**: plugins que cambian su propia interfaz y su comportamiento, con paneles, líneas encima del prompt y comandos. Para alguien con mi condición, eso es una invitación.

```blueprint title="Un mod, entre tú y Claude Code"
node me    0,0 "tú" "prompt" actor
node cc    0,1 "Claude Code" "eventos" app
node model 0,2 "modelo" "el mod no lo usa" model
node mod   1,1 "mod" "hooks" service
node band  1,0 "la franja" "sobre el prompt" app
edge me -> cc
edge cc <-> mod
edge cc -> model
edge mod -> band
```

### «¿Le queda mucho?» → claude-progress

Claude trabaja. El spinner gira. Yo lo miro fijamente preguntándome si me da tiempo a un café. [claude-progress](https://github.com/GonzaloMB/claude-progress) pone una barra encima del prompt: exacta cuando Claude lleva una lista de tareas y, si no, una estimación marcada con `~` a partir de tus últimas 20 peticiones. Nunca finge saber lo que no sabe.

[![La barra de claude-progress encima del prompt de Claude Code](/blog/claude-code-mods/progress.png)](/blog/claude-code-mods/progress.png)

### «¿Cuál era la imagen 2?» → claude-thumbnails

Pego tres capturas y Claude Code me enseña `[Image #1] [Image #2] [Image #3]`. Tengo memoria de pez. [claude-thumbnails](https://github.com/GonzaloMB/claude-thumbnails) dibuja una tarjeta por imagen, antes y después de enviar, con un botón `Open N`.

[![Tarjetas de claude-thumbnails para tres imágenes adjuntas en Claude Code](/blog/claude-code-mods/thumbnails.png)](/blog/claude-code-mods/thumbnails.png)

Y ahora la parte recursiva. Mientras escribía un prompt para pedir mejoras, uno de esos eternos sin un solo punto, las miniaturas se fueron cortando hasta desaparecer. Claude Code le deja menos filas a la zona de encima a medida que el prompt crece. Un problema que me había buscado dos veces: por hacer un mod y por mi forma de escribir. Ahora las tarjetas se encogen:

[![Un prompt largo en Claude Code con las miniaturas en una sola fila](/blog/claude-code-mods/long-prompt.png)](/blog/claude-code-mods/long-prompt.png)

### «Hay un typo en lo que he pegado» → claude-paste

Pegas 40 líneas, el prompt las dobla en `[Pasted text #1 +40 lines]` y justo entonces ves el error. [claude-paste](https://github.com/GonzaloMB/claude-paste) añade un botón `Edit` que abre el bloque en un panel lateral. Corriges, Enter y listo.

[![El panel lateral de claude-paste editando un bloque pegado en Claude Code](/blog/claude-code-mods/paste.png)](/blog/claude-code-mods/paste.png)

### «Se me ha acabado la cuenta a mitad de refactor» → claude-multi

Este ya tiene [su propia entrada](/es/blog/claude-multi-pro-max/): [claude-multi](https://github.com/GonzaloMB/claude-multi) usa varias cuentas de Claude como una sola sesión. Cuando una llega al límite, la conversación sigue en la siguiente.

### «Mac nuevo, otra vez» → gonnawork

[gonnawork](https://github.com/GonzaloMB/gonnawork) es mi [entorno como código](/es/blog/gonnawork-macos-workspace/), y su instalador ahora recomienda estos mods:

```bash
git clone https://github.com/GonzaloMB/gonnawork.git ~/gonnawork
cd ~/gonnawork && ./install.sh mods
```

## Las reglas que me puse

Para que la manía no se me fuera de las manos:

- **Nunca llaman al modelo.** Cero tokens, cero créditos. Miran lo que ya pasa y dibujan.
- **Un problema, un mod.** Cada uno se instala por separado.
- **Fallar en silencio.** Si una actualización mueve algo, el mod deja de verse y Claude Code sigue a lo suyo.
- **Tests.** Sí, para un botón. No me juzgues.

## Instálalos

Dentro de Claude Code, una línea cada uno:

```
/plugin install progress --marketplace GonzaloMB/claude-progress
/plugin install thumbnails --marketplace GonzaloMB/claude-thumbnails
/plugin install paste --marketplace GonzaloMB/claude-paste
```

claude-multi tiene su propio instalador:

```bash
curl -fsSL https://raw.githubusercontent.com/GonzaloMB/claude-multi/main/install.sh | zsh
```

Abre una sesión nueva y ya está. Probados con Claude Code 2.1.332. claude-thumbnails, claude-paste y claude-multi son solo para macOS.

## Preguntas rápidas

**¿Qué es un mod de Claude Code?** Un plugin que cambia la interfaz o el comportamiento de Claude Code: un panel, una línea encima del prompt, un comando. Se instala con `/plugin install`.

**¿Estos mods gastan tokens?** No. Ninguno llama al modelo ni añade nada a tu prompt.

**¿Cómo se quitan?** Con `/plugin uninstall <mod>@<marketplace>`, por ejemplo `/plugin uninstall paste@claude-paste`.

**¿Son oficiales?** No. Son proyectos independientes, sin relación con Anthropic. Con licencia MIT: míralos, cámbialos, mejóralos.

## ¿Merecía la pena?

Según la tabla de xkcd, probablemente no. Según yo, absolutamente. Y ahora, si me disculpas, acabo de ver una tarea que me lleva treinta segundos.
