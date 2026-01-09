export function saudacoes() {
  const hour = new Date().getHours();
  let saudacao = "";

  if (hour < 12) {
    saudacao = "Bom dia";
  } else if (hour < 18) {
    saudacao = "Boa tarde";
  } else {
    saudacao = "Boa noite";
  }

  return saudacao;
}
