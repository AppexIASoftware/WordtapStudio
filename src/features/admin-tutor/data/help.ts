export interface TutorHelpItem {
  title: string;
  description: string;
  example: string;
}

export const TUTOR_TIER_HELP = {
  enabled: {
    title: "Estado del plan",
    description:
      "Activa o pausa el acceso al Tutor IA para los estudiantes de este nivel sin afectar a los demás planes.",
    example: "Si pausas Plan Gratuito, solo alumnos con pago o aula podrán usar el tutor.",
  },
  daily_turns_limit: {
    title: "Mensajes por día",
    description:
      "Cantidad máxima de preguntas o turnos que el alumno puede enviar al tutor cada día (reinicia a medianoche UTC). Los saludos iniciales en caché no consumen cupo.",
    example: "Con 5 en Free, el estudiante puede practicar 5 intercambios diarios.",
  },
  daily_tokens_limit: {
    title: "Tokens por día",
    description:
      "Presupuesto diario de texto procesado (tu mensaje + historial + respuesta del tutor). Protege tus costos si alguien envía textos muy largos.",
    example: "6.000 tokens alcanzan para ~5 a 8 conversaciones cortas al día.",
  },
  daily_speech_limit: {
    title: "Voz en la nube (audios / día)",
    description:
      "En modo Automático, se calcula solo (1.2x los mensajes) para cubrir cada respuesta y repeticiones. También podés forzar solo voz gratuita del teléfono o fijar un número manual.",
    example: "Si elegís 40 mensajes, asigna ~48 audios en la nube automáticamente.",
  },
  max_input_chars: {
    title: "Máx. letras del alumno",
    description:
      "Largo máximo permitido en cada mensaje que escribe o dicta el estudiante. Evita envíos gigantes y alimenta el cálculo estimado de tokens.",
    example: "400 letras equivalen a un párrafo corto de 3 a 4 oraciones.",
  },
  voice_live_enabled: {
    title: "Voz en vivo (manos libres)",
    description:
      "Permite abrir el modo conversación continua por voz sin tocar el teclado. Ideal para diferenciar planes pagos de cuentas gratuitas.",
    example: "Desactivado en Free; activado en Prueba, Aulas y Suscripción.",
  },
  custom_voices_enabled: {
    title: "Selector de voces premium",
    description:
      "Habilita elegir entre distintas voces de profesor en la nube. Si está desactivado, el alumno usa la voz predeterminada.",
    example: "Permite cambiar entre voces como George, Rachel, Bella o Daniel.",
  },
} as const satisfies Record<string, TutorHelpItem>;

export const TUTOR_GLOBAL_HELP = {
  quota_mode: {
    title: "Criterio de límite por estudiante",
    description:
      "Define qué mide el sistema para frenar el uso diario: solo cantidad de mensajes, solo tokens consumidos, o ambos a la vez (el que se alcance primero).",
    example: "Con 'Ambos', un usuario Free se detiene al llegar a 5 mensajes o 6.000 tokens.",
  },
  max_output_tokens: {
    title: "Tokens de salida máximos",
    description:
      "Controla qué tan largas pueden ser las respuestas del tutor. Valores más altos permiten explicaciones más extensas pero consumen más cuota.",
    example: "360 tokens equivalen a 2–4 oraciones claras más una corrección breve.",
  },
  max_history_turns: {
    title: "Turnos de historial",
    description:
      "Cuántos mensajes recientes recuerda el tutor en cada turno antes de resumir la charla. Menos turnos reducen el costo por mensaje.",
    example: "Con 6, el tutor recuerda los últimos 6 intercambios del hilo.",
  },
  cache_ttl_hours: {
    title: "Vigencia de caché de saludos",
    description:
      "Horas que se reutiliza el saludo inicial del tutor para un mismo nivel y tema sin volver a consultar al modelo de IA.",
    example: "Con 24h, los saludos de bienvenida repetidos no gastan cuota ni costo.",
  },
  improvements_daily_limit: {
    title: "Mejoras guardadas por día",
    description:
      "Máximo de correcciones ('Una mejora') que un estudiante puede guardar al día desde el chat hacia su repaso espaciado SM-2.",
    example: "Con 20, puede guardar hasta 20 frases corregidas al día.",
  },
  global_daily_turns_cap: {
    title: "Tope global de mensajes",
    description:
      "Escudo diario compartido entre todos los estudiantes de la plataforma. Si se alcanza, el tutor se pausa hasta el día siguiente para evitar picos inesperados.",
    example: "2.000 mensajes diarios totales entre toda la app.",
  },
  global_daily_tokens_cap: {
    title: "Tope global de tokens",
    description:
      "Límite maestro de tokens diarios de toda la plataforma. Protege tu presupuesto mensual ante tráfico masivo o abuso coordinado.",
    example: "3.000.000 tokens al día como techo máximo de seguridad.",
  },
  global_daily_speech_cap: {
    title: "Tope global de audios",
    description:
      "Cantidad máxima de audios nuevos sintetizados en la nube por día entre todos los alumnos. Al superarse, el móvil sigue hablando con voz nativa.",
    example: "1.500 audios nuevos al día en toda la plataforma.",
  },
  tts_mode: {
    title: "Modo de síntesis de voz",
    description:
      "Permite usar voz natural en la nube (con respaldo automático del teléfono) o forzar solo la voz gratuita del dispositivo en emergencias de costo.",
    example: "Cambia a 'Solo voz nativa' si querés pausar el gasto de audio en la nube al instante.",
  },
} as const satisfies Record<string, TutorHelpItem>;
