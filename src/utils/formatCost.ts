/** Two significant digits for tiny amounts (0.00022), cents otherwise (0.05). */
export function formatCost(cost: number): string {
  return cost >= 0.01 ? cost.toFixed(2) : Number(cost.toPrecision(2)).toString()
}
