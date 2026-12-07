// =====================================================
//  Configuración del club (textos y datos fijos)
//  Las claves de Supabase van en el archivo .env
// =====================================================
export const CLUB = {
  nombre: 'Tigers Hockey Patín',
  nombreCorto: 'TIGERS',
  subtitulo: 'HOCKEY PATÍN',
  sitio: 'https://tigershockey.cl',
  instagram: 'https://www.instagram.com/tigershockeypatin/',

  // Para usar el logo localmente, copia logo.svg a /public y cambia esto a '/logo.svg'
  logo: 'https://tigershockey.cl/assets/logo-DLQeYH1J.svg',

  // Se muestran a los apoderados cuando hay una cuota
  datosTransferencia:
    'Banco Estado · Cuenta RUT 12.345.678-9 · Nombre: Tesorero Tigers · correo@tigershockey.cl',

  // Categorías del club (según tigershockey.cl)
  categorias: ['Escuelita', 'Sub 9', 'Sub 13'],

  tiposConvocatoria: ['Competencia', 'Partido amistoso', 'Entrenamiento especial', 'Evento', 'Cuota', 'Reunión'],
}
