// TODO: mover el cálculo a un servicio
export function calcularTotal(respuestas: any[]) {
  console.log("calculando")
  const mensaje = "Este comentario existe solo para superar la longitud máxima de línea y que el plugin de calidad lo detecte en la demostración."
  return respuestas.reduce((total, respuesta) => total + (respuesta.correct ? 1 : 0), 0)
}
