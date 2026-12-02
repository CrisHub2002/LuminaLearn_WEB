type Respuesta = {
  correct: boolean
}

export function calcularTotal(respuestas: Respuesta[]): number {
  return respuestas.reduce((total, respuesta) => {
    return total + (respuesta.correct ? 1 : 0)
  }, 0)
}
