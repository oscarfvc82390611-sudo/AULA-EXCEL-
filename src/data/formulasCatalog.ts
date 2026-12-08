export interface FormulaGuideItem {
  id: string;
  name: string;
  englishAlias: string;
  category: 'Matemáticas' | 'Estadísticas' | 'Lógicas y Condicionales' | 'Conteo';
  syntax: string;
  plainExplanation: string;
  beginnerAnalogy: string;
  realExample: {
    formula: string;
    context: string;
    sampleValues: string;
    result: string;
  };
  commonMistake: string;
}

export const FORMULA_OPERATORS = [
  { symbol: '=', name: 'Signo Igual (Obligatorio)', example: '=A1+B1', meaning: 'Le indica a Excel que va a realizar un cálculo y no a escribir texto normal.' },
  { symbol: '+', name: 'Suma', example: '=B2+C2', meaning: 'Suma dos o más valores o celdas.' },
  { symbol: '-', name: 'Resta', example: '=D2-E2', meaning: 'Resta el segundo valor del primero (ej. deducciones de nómina).' },
  { symbol: '*', name: 'Multiplicación', example: '=C4*D4', meaning: 'Multiplica valores (en Excel se usa asterisco *, nunca la letra x).' },
  { symbol: '/', name: 'División', example: '=B3/30', meaning: 'Divide valores (ej. salario mensual dividido entre 30 días).' },
  { symbol: '^', name: 'Potencia', example: '=A1^2', meaning: 'Eleva un número a una potencia.' },
  { symbol: '( )', name: 'Paréntesis', example: '=(A1+B1)*0.19', meaning: 'Obliga a Excel a resolver primero lo que está adentro (orden jerárquico).' },
  { symbol: ':', name: 'Operador de Rango', example: 'E4:E8', meaning: 'Significa "desde E4 hasta E8", incluyendo todas las celdas intermedias.' },
  { symbol: '$', name: 'Referencia Absoluta', example: '$B$1', meaning: 'Bloquea la columna y/o fila para que no cambie al copiar la fórmula.' },
];

export const COMMON_ERRORS = [
  {
    code: '#¡DIV/0!',
    cause: 'Intentaste dividir un número entre cero (0) o entre una celda vacía.',
    fix: 'Verifica que el divisor tenga un valor mayor a cero, o usa =SI(B2=0;0;A2/B2).',
  },
  {
    code: '#¿NOMBRE?',
    cause: 'Excel no reconoce el nombre de la función o olvidaste comillas en un texto.',
    fix: 'Revisa la ortografía (ej. SUMA en vez de SUMAR) y escribe textos entre comillas como "OK".',
  },
  {
    code: '#¡VALOR!',
    cause: 'Estás intentando sumar o multiplicar una celda que contiene texto en lugar de número.',
    fix: 'Asegúrate de escribir solo números en columnas de precios o cantidades (sin escribir "pesos" dentro de la celda).',
  },
  {
    code: '#¡REF!',
    cause: 'Una celda o pestaña a la que apuntaba la fórmula fue eliminada o no existe.',
    fix: 'Vuelve a seleccionar el rango válido de celdas dentro de tu fórmula.',
  },
];

export const FORMULAS_CATALOG: FormulaGuideItem[] = [
  {
    id: 'fn-suma',
    name: 'SUMA',
    englishAlias: 'SUM',
    category: 'Matemáticas',
    syntax: '=SUMA(celda_inicio:celda_fin)',
    plainExplanation: 'Suma todos los números contenidos en un rango de celdas de forma automática.',
    beginnerAnalogy: 'Es como una calculadora automática: si cambias un precio, el total se actualiza al instante.',
    realExample: {
      formula: '=SUMA(E4:E8)',
      context: 'Subtotal general de una factura',
      sampleValues: 'E4=216, E5=180, E6=112, E7=160, E8=255',
      result: '$923',
    },
    commonMistake: 'Escribir =SUMA(E4+E5+E6) en vez de usar dos puntos =SUMA(E4:E8).',
  },
  {
    id: 'fn-promedio',
    name: 'PROMEDIO',
    englishAlias: 'AVERAGE',
    category: 'Estadísticas',
    syntax: '=PROMEDIO(rango)',
    plainExplanation: 'Suma todos los valores numéricos de un rango y los divide entre la cantidad de datos.',
    beginnerAnalogy: 'Sirve para saber el salario promedio de la nómina o la calificación media de un estudiante.',
    realExample: {
      formula: '=PROMEDIO(H3:H7)',
      context: 'Salario neto promedio en nómina',
      sampleValues: '1500, 1776, 1020, 1932, 1529',
      result: '$1,551.40',
    },
    commonMistake: 'Incluir celdas con texto o el total general dentro del rango del promedio.',
  },
  {
    id: 'fn-max',
    name: 'MAX',
    englishAlias: 'MAX',
    category: 'Estadísticas',
    syntax: '=MAX(rango)',
    plainExplanation: 'Devuelve el valor numérico más grande encontrado en el rango indicado.',
    beginnerAnalogy: 'Encuentra rápidamente la venta más alta del mes o el producto más costoso.',
    realExample: {
      formula: '=MAX(D4:D8)',
      context: 'Precio unitario más alto de una factura',
      sampleValues: '18, 9, 14, 32, 85',
      result: '$85',
    },
    commonMistake: 'Escribir =MAXIMO(...) en lugar de =MAX(...).',
  },
  {
    id: 'fn-min',
    name: 'MIN',
    englishAlias: 'MIN',
    category: 'Estadísticas',
    syntax: '=MIN(rango)',
    plainExplanation: 'Devuelve el valor numérico más pequeño dentro de un rango de celdas.',
    beginnerAnalogy: 'Detecta el producto con menos unidades disponibles en tu inventario.',
    realExample: {
      formula: '=MIN(F3:F8)',
      context: 'Menor existencia en bodega',
      sampleValues: '7, 35, 6, 24, 5, 14',
      result: '5',
    },
    commonMistake: 'Incluir celdas vacías si en realidad contienen un 0, lo cual hará que el mínimo sea 0.',
  },
  {
    id: 'fn-si',
    name: 'SI',
    englishAlias: 'IF',
    category: 'Lógicas y Condicionales',
    syntax: '=SI(prueba_lógica; valor_si_verdadero; valor_si_falso)',
    plainExplanation: 'Evalúa una condición y devuelve un resultado si se cumple y otro distinto si no se cumple.',
    beginnerAnalogy: 'Es como tomar una decisión automática: "SI el stock es menor a 10, avisa Reponer; si no, escribe OK".',
    realExample: {
      formula: '=SI(F3<10;"Reponer";"OK")',
      context: 'Alerta automática de inventario',
      sampleValues: 'Si F3 = 7 (es menor que 10)',
      result: 'Reponer',
    },
    commonMistake: 'Olvidar escribir comillas (" ") alrededor de los textos "Reponer" y "OK".',
  },
  {
    id: 'fn-contar',
    name: 'CONTAR',
    englishAlias: 'COUNT',
    category: 'Conteo',
    syntax: '=CONTAR(rango)',
    plainExplanation: 'Cuenta cuántas celdas dentro del rango contienen números (ignora texto y celdas vacías).',
    beginnerAnalogy: 'Te dice cuántos empleados ya tienen un salario numérico registrado.',
    realExample: {
      formula: '=CONTAR(B3:B7)',
      context: 'Cantidad de salarios registrados',
      sampleValues: '5 celdas con salarios numéricos',
      result: '5',
    },
    commonMistake: 'Usar CONTAR sobre una columna de nombres (devolverá 0 porque son textos; para texto se usa CONTARA).',
  },
  {
    id: 'fn-contara',
    name: 'CONTARA',
    englishAlias: 'COUNTA',
    category: 'Conteo',
    syntax: '=CONTARA(rango)',
    plainExplanation: 'Cuenta todas las celdas que NO estén vacías, ya contengan texto o números.',
    beginnerAnalogy: 'Ideal para contar cuántos empleados o productos aparecen listados por nombre.',
    realExample: {
      formula: '=CONTARA(A3:A7)',
      context: 'Total de empleados en la nómina',
      sampleValues: 'Ana, Carlos, Lucía, Mateo, Sofía',
      result: '5',
    },
    commonMistake: 'Dejar espacios en blanco dentro de una celda aparentemente vacía (CONTARA sí cuenta un espacio).',
  },
  {
    id: 'fn-contar-si',
    name: 'CONTAR.SI',
    englishAlias: 'COUNTIF',
    category: 'Lógicas y Condicionales',
    syntax: '=CONTAR.SI(rango; criterio)',
    plainExplanation: 'Cuenta únicamente las celdas que cumplen una condición específica.',
    beginnerAnalogy: 'Te dice de inmediato cuántos productos de tu bodega dicen "Reponer".',
    realExample: {
      formula: '=CONTAR.SI(H3:H8;"Reponer")',
      context: 'Total de alertas activas en inventario',
      sampleValues: 'Reponer, OK, Reponer, OK, Reponer, OK',
      result: '3',
    },
    commonMistake: 'Olvidar el punto entre CONTAR y SI (se escribe CONTAR.SI).',
  },
  {
    id: 'fn-sumar-si',
    name: 'SUMAR.SI',
    englishAlias: 'SUMIF',
    category: 'Lógicas y Condicionales',
    syntax: '=SUMAR.SI(rango_criterio; criterio; rango_suma)',
    plainExplanation: 'Suma solo los valores que pertenecen a una categoría o condición específica.',
    beginnerAnalogy: 'Suma únicamente las ventas de la zona "Norte" o de la categoría "Portátiles".',
    realExample: {
      formula: '=SUMAR.SI(B3:B10;"Portátiles";F3:F10)',
      context: 'Ventas totales de Portátiles',
      sampleValues: '5100 + 7650',
      result: '$12,750',
    },
    commonMistake: 'Invertir el orden del rango de criterio y el rango de suma.',
  },
  {
    id: 'fn-redondear',
    name: 'REDONDEAR',
    englishAlias: 'ROUND',
    category: 'Matemáticas',
    syntax: '=REDONDEAR(número; num_decimales)',
    plainExplanation: 'Redondea un resultado numérico a la cantidad exacta de decimales que necesites.',
    beginnerAnalogy: 'Limpia decimales largos en cálculos de impuestos o divisiones de días de nómina.',
    realExample: {
      formula: '=REDONDEAR(E10*0.19; 2)',
      context: 'IVA exacto a 2 decimales',
      sampleValues: '175.376',
      result: '175.38',
    },
    commonMistake: 'Olvidar el segundo parámetro (la cantidad de decimales, ej. 0 o 2).',
  },
];
