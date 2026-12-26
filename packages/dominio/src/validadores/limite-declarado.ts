import { z } from 'zod'

/**
 * Um limite declarado: o que o cálculo não conferiu ou não modelou, com identificador e
 * texto fixos, que não dependem da entrada (RF-509).
 *
 * O tipo é o mesmo nos dois pontos únicos da ddm, o de bancos (D-145) e o de seguradoras
 * (D-142). A lista de cada um mora no arquivo dele.
 */
export const LimiteDeclarado = z.strictObject({ id: z.string(), texto: z.string() })

export type LimiteDeclarado = z.infer<typeof LimiteDeclarado>
