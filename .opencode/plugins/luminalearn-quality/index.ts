import { Plugin } from "@opencode/plugin"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"

type Finding = {
  line: number
  message: string
}

function analyze(file: string, text: string): Finding[] {
  const findings: Finding[] = []
  const lines = text.split(/\r?\n/)
  const isTypescript = /\.(ts|tsx|js|jsx)$/i.test(file)
  const isJava = /\.java$/i.test(file)

  lines.forEach((line, index) => {
    const number = index + 1

    if (/\b(TODO|FIXME)\b/.test(line)) {
      findings.push({ line: number, message: "TODO o FIXME pendiente." })
    }

    if (isTypescript && /\bconsole\.log\s*\(/.test(line)) {
      findings.push({ line: number, message: "console.log en el código." })
    }

    if (isJava && /\bSystem\.out\.println\s*\(/.test(line)) {
      findings.push({ line: number, message: "System.out.println en el código." })
    }

    if (isTypescript && /\bany\b/.test(line)) {
      findings.push({ line: number, message: "Tipo any; usa un tipo concreto." })
    }

    if (line.length > 120) {
      findings.push({ line: number, message: `Línea demasiado larga (${line.length} caracteres).` })
    }

    if (/[ \t]+$/.test(line)) {
      findings.push({ line: number, message: "Espacios al final de la línea." })
    }
  })

  return findings
}

export default Plugin.define({
  id: "luminalearn.quality",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.namespace({
        name: "luminalearn",
        description: "Herramientas de Lumina Learn",
      })

      editor.add({
        name: "quality_check",
        description: "Revisa un archivo TypeScript o Java y devuelve hallazgos de calidad.",
        input: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "Ruta relativa del archivo que se quiere revisar.",
            },
          },
          required: ["path"],
        },
        async execute(input) {
          const { path } = input as { path: string }
          const target = resolve(ctx.location.directory, path)

          try {
            const text = await readFile(target, "utf8")
            const findings = analyze(target, text)

            if (findings.length === 0) {
              return { content: `Sin hallazgos en ${path}.` }
            }

            const visible = findings.slice(0, 30)
            const lines = visible.map(
              (finding) => `- línea ${finding.line}: ${finding.message}`,
            )
            const extra =
              findings.length > visible.length
                ? `\n... y ${findings.length - visible.length} más.`
                : ""

            return {
              content: `Hallazgos en ${path}: ${findings.length}\n${lines.join("\n")}${extra}`,
            }
          } catch (error) {
            return {
              content: `No se pudo leer ${path}: ${
                error instanceof Error ? error.message : String(error)
              }`,
            }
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
