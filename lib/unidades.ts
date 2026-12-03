export const UNIDADES: Record<string, string> = {
  M1: 'Números reales',
  M2: 'Expresiones algebraicas',
  M3: 'Ecuaciones e inecuaciones',
  M4: 'Funciones',
  M5: 'Exponenciales y logaritmos',
  M6: 'Trigonometría',
  M7: 'Geometría',
  M8: 'Geometría analítica y vectores',
  F1: 'Magnitudes y vectores',
  F2: 'Cinemática',
  F3: 'Dinámica',
  F4: 'Trabajo y energía',
  F5: 'Hidrostática',
  F6: 'Calor y temperatura',
  F7: 'Electricidad',
  F8: 'Ondas y óptica',
  SIM: 'Trabajos prácticos de ingreso',
  RES: 'Resúmenes (gratis)',
}

export const pesos = (n: number) => '$ ' + n.toLocaleString('es-AR')
