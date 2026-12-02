import { Plugin } from "@opencode/plugin"

const RULES: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /(^|[\s;&|])rm\s+(?:-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r)\s+(?:\/(?:\*)?|~(?:\/\*)?|\$HOME(?:\/\*)?)(?:\s|$)/i,
    reason: "borrado recursivo de la raíz o del home",
  },
  {
    pattern: /Remove-Item\b[^\n]*-Recurse[^\n]*-Force[^\n]*(?:C:\\|~|\$env:USERPROFILE)(?:\s|$)/i,
    reason: "borrado recursivo de una ruta crítica",
  },
  {
    pattern: /git\s+push\b[^\n]*(?:--force(?!-with-lease)|\s-f\b)/i,
    reason: "push forzado sin --force-with-lease",
  },
  {
    pattern: /git\s+reset\s+--hard\b/i,
    reason: "reset destructivo del árbol de trabajo",
  },
  {
    pattern: /docker\s+system\s+prune\b[^\n]*-a[^\n]*--volumes/i,
    reason: "limpieza de Docker con volúmenes",
  },
  {
    pattern: /\bdrop\s+database\b/i,
    reason: "borrado de una base de datos",
  },
  {
    pattern: /\b(?:drop|truncate)\s+(?:table\s+)?(?:public\.)?exercise_responses\b/i,
    reason: "borrado o vaciado de la tabla principal",
  },
  {
    pattern: /\bdelete\s+from\s+(?:public\.)?exercise_responses\s*(?:;|$)/i,
    reason: "borrado completo de la tabla principal",
  },
]

function inspect(command: string) {
  const normalized = command.trim()
  for (const rule of RULES) {
    if (rule.pattern.test(normalized)) {
      return rule.reason
    }
  }
  return null
}

export default Plugin.define({
  id: "luminalearn.guard",
  async setup(ctx) {
    await ctx.permission.hook("evaluate", (event) => {
      const command = event.resources.join(" ")
      const reason = inspect(command)

      if (reason) {
        event.effect = "deny"
        event.message = `Lumina Learn guard: ${reason}`
      }
    })

    await ctx.tool.transform((editor) => {
      editor.namespace({
        name: "luminalearn",
        description: "Herramientas de Lumina Learn",
      })

      editor.add({
        name: "guard_check",
        description: "Revisa un comando de shell y devuelve si está bloqueado por las reglas de seguridad.",
        input: {
          type: "object",
          properties: {
            command: {
              type: "string",
              description: "Comando que se quiere revisar.",
            },
          },
          required: ["command"],
        },
        async execute(input) {
          const { command } = input as { command: string }
          const reason = inspect(command)

          if (reason) {
            return { content: `BLOQUEADO: ${reason}` }
          }

          return { content: "PERMITIDO: no coincide con ninguna regla." }
        },
        options: {
          namespace: "luminalearn",
          codemode: true,
        },
      })
    })
  },
})
