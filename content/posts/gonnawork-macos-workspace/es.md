---
title: "gonnawork | Mi entorno de trabajo, como código"
summary: "Tratar un entorno de desarrollo en macOS como infraestructura: un instalador idempotente, dotfiles enlazados, un Brewfile y paneles con git y los agentes siempre a la vista."
---

Cada Mac nuevo empieza igual. Día uno: ilusión. Día dos: *¿cómo era aquel alias?* Día tres: la una de la mañana y yo rescatando un `.zshrc` de la copia de seguridad de un portátil que ya ni tengo.

Me gano la vida diseñando sistemas, así que daba un poco de vergüenza que el que uso ocho horas al día se sostuviera a base de memoria y suerte. Le di el trato que le daría a cualquier entorno de producción: vive en un repo y un solo comando lo construye. Ese repo es [gonnawork](https://github.com/GonzaloMB/gonnawork).

## Configurar es un impuesto que pagas siempre

Un entorno desordenado no te cuesta la tarde que pasas montándolo. Te cuesta el goteo: la herramienta que falta, el alias que solo existe en un equipo, la búsqueda de aquel comando que ejecutaste el mes pasado.

Las pequeñas automatizaciones se acumulan. Un alias que ahorra 3 segundos y uso 200 veces al día son 10 minutos diarios. En un año laboral, unas **40 horas**: una semana entera recuperada solo por escribir `lg` en vez de `lazygit`. No es la mejor inversión de mi vida, pero anda cerca.

## El entorno como código

El instalador sigue las reglas que le pediría a cualquier script de despliegue:

- **Declarativo.** Cada herramienta está en un `Brewfile`. Si no está en el fichero, no está en la máquina.
- **Idempotente.** Lánzalo dos veces: la segunda no cambia nada.
- **Reversible.** Nada se sobrescribe en silencio. Lo que reemplaza se guarda como `<fichero>.backup-<fecha>`.
- **Actualizable.** Los dotfiles son enlaces simbólicos al repo, así que `git pull` *es* la actualización.
- **Sin secretos en git.** Tokens y rutas del trabajo van en `~/.zshrc.local`, que se carga pero nunca se sube.

La idempotencia se reduce a una función pequeña. Antes de enlazar, comprueba si el enlace ya es correcto, y solo si no lo es aparta el fichero antiguo:

```bash
# Symlinks a repo file into place, so `git pull` updates it.
link() {
  local src="$REPO/$1" dest=$2
  mkdir -p "$(dirname "$dest")"
  [[ -L $dest && "$(readlink "$dest")" == "$src" ]] && return
  backup "$dest"
  ln -s "$src" "$dest"
  say "linked $dest"
}
```

```blueprint title="link() · se puede lanzar dos veces"
group 1,0 1x3 "link()"
node src  0,0 "repo" "zsh/.zshrc" doc
node chk  1,0 "¿ya enlazado?" "readlink == src" service
node skip 2,0 "nada que hacer" "sin cambios" app
node old  0,1 "tu fichero" "se conserva" db
node bak  1,1 "backup()" "mv .backup-<fecha>" service
node ln   1,2 "ln -s" "repo → ~/" service
node dest 2,2 "~/.zshrc" "sigue a git pull" app
edge src -> chk
edge chk -> skip "sí"
edge chk -> bak "no"
edge bak -> old "apartado"
edge bak -> ln
edge ln -> dest
```

Si te da miedo lanzar tu propio instalador, no lo vas a lanzar. Que se pueda repetir sin riesgo es lo que lo hace útil.

## Eficiencia es no salir de la habitación

La velocidad es la mitad. La otra mitad es no cambiar de contexto. gonnawork configura [Herdr](https://herdr.dev) con paneles junto a la terminal: **Files**, **Changes**, **Git**, **Stats**, **Ports** y **Skills**. El diff, el grafo de ramas y lo que hace cada agente de código siguen a la vista, así que no abro un IDE solo para mirar un fichero.

Lo demás va por teclado: `z api` salta a una carpeta en la que ya estuve (zoxide), <kbd>ctrl</kbd>+<kbd>r</kbd> busca en el historial (fzf) y lazygit prepara hunks sin pelearme con `git add -p`. El panel Stats lee las transcripciones locales de Claude Code y muestra el contexto usado y el coste equivalente en API de cada agente. Observabilidad, pero para mi escritorio.

## Róbalo, con o sin gonnawork

- Ejecuta hoy `brew bundle dump`. Ya tienes un Brewfile.
- Guarda tus dotfiles en un repo y enlázalos.
- Haz que tu instalador se pueda lanzar dos veces.
- Busca el comando que más escribes y dale un alias.

Mi Mac ha pasado de mascota a ganado. Sigue siendo muy mono, eso sí. Y si un día acaba en el río Han, vuelvo a estar trabajando en lo que tarda Homebrew en descargarlo todo.
