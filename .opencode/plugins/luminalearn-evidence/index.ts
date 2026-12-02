import { Plugin } from "@opencode/plugin"
import { appendFile, mkdir } from "node:fs/promises"
import { dirname, resolve } from "node:path"

type Evidence = {
  timestamp: string
  type: "manual" | "shell"
  title: string
  detail?: string
  command?: string
  screenshot?: string
}

function redact(value: string) {
  return value
    .replace(/(postgres(?:ql)?:\/\/[^:\s]+:)[^@\s]+(@)/gi, "$1***$2")
    .replace(/(password|token|api[_-]?key)\s*[:=]\s*[^\s,;]+/gi, "$1=***")
    .replace(/sk-or-v1-[A-Za-z0-9_-]+/g, "sk-or-v1-***")
}

export default Plugin.define({
  id: "luminalearn.evidence",
  async setup(ctx) {
    const logPath = resolve(
      ctx.location.directory,
      "docs/opencode/evidencias/registro.jsonl",
    )

    async function record(entry: Evidence) {
      await mkdir(dirname(logPath), { recursive: true })
      await appendFile(logPath, `${JSON.stringify(entry)}\n`, "utf8")
    }

    await ctx.shell.hook("create.before", async (event) => {
      if (!/\b(mvn|npm|npx|ng|docker|opencode|psql|git)\b/.test(event.command)) {
        return
      }

      try {
        await record({
          timestamp: new Date().toISOString(),
          type: "shell",
          title: "Comando ejecutado",
          command: redact(event.command),
        })
      } catch {
        // Un fallo de evidencia no debe impedir que el comando se ejecute.
      }
    })

    await ctx.tool.transform((editor) => {
      editor.namespace({
        name: "luminalearn",
        description: "Herramientas de Lumina Learn",
      })

      editor.add({
        name: "evidence",
        description: "Guarda una evidencia manual en el registro JSONL del proyecto.",
        input: {
          type: "object",
          properties: {
            title: { type: "string", description: "Título breve de la evidencia." },
            detail: { type: "string", description: "Detalle de lo realizado." },
            screenshot: { type: "string", description: "Nombre del archivo de captura, si existe." },
          },
          required: ["title"],
        },
        async execute(input) {
          const { title, detail, screenshot } = input as {
            title: string
            detail?: string
            screenshot?: string
          }

          const safeTitle = redact(String(title).trim())
          const safeDetail = detail ? redact(String(detail).trim()) : undefined
          const safeScreenshot = screenshot ? String(screenshot).trim() : undefined

          await record({
            timestamp: new Date().toISOString(),
            type: "manual",
            title: safeTitle,
            detail: safeDetail,
            screenshot: safeScreenshot,
          })

          return {
            content: `Evidencia registrada en ${logPath}`,
          }
        },
        options: {
          namespace: "luminalearn",
          codemode: true,
        },
      })
    })
  },
})
