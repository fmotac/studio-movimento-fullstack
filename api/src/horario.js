// O Studio funciona no horário de Brasília, não importa onde o servidor esteja.
// Datas viajam como texto 'AAAA-MM-DD HH:MM:SS', igual ao que o banco guarda.
export const FUSO = 'America/Sao_Paulo'

export function agora() {
  return new Date().toLocaleString('sv-SE', { timeZone: FUSO }).slice(0, 19)
}

// Diferença em minutos entre dois horários no mesmo fuso
export function minutosEntre(inicio, fim) {
  const ms = (t) => Date.parse(String(t).replace(' ', 'T') + 'Z')
  return (ms(fim) - ms(inicio)) / 60000
}
