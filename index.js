const tecnologia = document.getElementById("tecnologia");
const fibraFields = document.getElementById("fibraFields");
const radioFields = document.getElementById("radioFields");
const poncto = document.getElementById("poncto");
const valorGroup = document.getElementById("valorGroup");
const valorLabel = document.getElementById("valorLabel");
const valorPonCto = document.getElementById("valorPonCto");

tecnologia.addEventListener("change", () => {
  const valor = tecnologia.value;
  fibraFields.classList.add("hidden");
  radioFields.classList.add("hidden");
  if (valor === "Fibra") fibraFields.classList.remove("hidden");
  if (valor === "Rádio") radioFields.classList.remove("hidden");
});

poncto.addEventListener("change", () => {
  if (poncto.value === "PON" || poncto.value === "CTO") {
    valorGroup.classList.remove("hidden");
    valorLabel.textContent = poncto.value;
    valorPonCto.placeholder = `Digite o nome da ${poncto.value}`;
  } else {
    valorGroup.classList.add("hidden");
  }
});

function cumprimento() {
  const hora = new Date().getHours();
  if (hora >= 6 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

function gerarCard() {
  const cidade = document.getElementById("cidade").value.trim();
  const tecnologia = document.getElementById("tecnologia").value;
  const setor = document.getElementById("setor").value.trim();
  const ponctoVal = poncto.value;
  const valorPonCtoVal = valorPonCto.value.trim();
  const localizacao = document.getElementById("localizacao").value.trim();
  const pontoAcesso = document.getElementById("pontoAcesso").value.trim();
  const ocorrencia = document.getElementById("ocorrencia").value;
  const afetados = document.getElementById("afetados").value.trim();
  const observacao = document.getElementById("observacao").value.trim();

  if (!cidade || !tecnologia || !ocorrencia || !afetados) {
    alert("Preencha todos os campos obrigatórios.");
    return;
  }

  let card = "";
  if (tecnologia === "Rádio") {
    if (!pontoAcesso) return alert("Informe o Ponto de Acesso.");
    card =
      `${cidade.toUpperCase()} - ${pontoAcesso} - ${ocorrencia}\n\n` +
      `${cumprimento()}, por gentileza realizar a tratativa da ocorrência acima.\n` +
      `Clientes afetados: ${afetados}\n` +
      `Observação: ${observacao}\n` +
      `Evidências em anexo:`;
  } else {
    if (ponctoVal === "CTO" && (!valorPonCtoVal || !localizacao))
      return alert("Preencha os campos da CTO corretamente.");
    if (ponctoVal === "PON" && (!valorPonCtoVal || !localizacao))
      return alert("Preencha os campos da PON corretamente.");
    if (ponctoVal === "SETOR_INTEIRO" && !localizacao)
      return alert("Informe a localização.");

    if (ponctoVal === "CTO") {
      card =
        `${cidade.toUpperCase()} - CTO ${valorPonCtoVal} - ${ocorrencia}\n\n` +
        `${cumprimento()}, por gentileza realizar a tratativa da ocorrência acima:\n` +
        `Localização: ${localizacao}\n` +
        `Clientes afetados: ${afetados}\n` +
        `Observação: ${observacao}\n` +
        `Evidências em anexo:`;
    } else if (ponctoVal === "PON") {
      card =
        `${cidade.toUpperCase()} - SETOR ${setor} - PON ${valorPonCtoVal} - ${ocorrencia}\n\n` +
        `${cumprimento()}, por gentileza realizar a tratativa da ocorrência acima:\n` +
        `Localização: ${localizacao}\n` +
        `Clientes afetados: ${afetados}\n` +
        `Observação: ${observacao}\n` +
        `Evidências em anexo:`;
    } else {
      card =
        `${cidade.toUpperCase()} - SETOR ${setor} - ${ocorrencia}\n\n` +
        `${cumprimento()}, por gentileza realizar a tratativa da ocorrência acima:\n` +
        `Localização: ${localizacao}\n` +
        `Clientes afetados: ${afetados}\n` +
        `Observação: ${observacao}\n` +
        `Evidências em anexo:`;
    }
  }

  document.getElementById("cardOutput").textContent = card;
}

function limparCampos() {
  document
    .querySelectorAll("input, textarea, select")
    .forEach((el) => (el.value = ""));
  document.getElementById("cardOutput").textContent = "";
  fibraFields.classList.add("hidden");
  radioFields.classList.add("hidden");
  valorGroup.classList.add("hidden");
}

function copiarCard() {
  const cardText = document.getElementById("cardOutput").textContent;
  if (!cardText.trim()) return;

  navigator.clipboard.writeText(cardText).then(
    () => {
      alert("Card copiado com sucesso!");
    },
    (err) => {
      alert("Erro ao copiar o card.");
    }
  );
}

function salvarNoLocalStorage() {
  const dados = {
    cidade: document.getElementById("cidade").value,
    tecnologia: document.getElementById("tecnologia").value,
    setor: document.getElementById("setor").value,
    poncto: document.getElementById("poncto").value,
    valorPonCto: document.getElementById("valorPonCto").value,
    localizacao: document.getElementById("localizacao").value,
    pontoAcesso: document.getElementById("pontoAcesso").value,
    ocorrencia: document.getElementById("ocorrencia").value,
    afetados: document.getElementById("afetados").value,
    observacao: document.getElementById("observacao").value,
  };
  localStorage.setItem("cardChamado", JSON.stringify(dados));
}

function carregarDoLocalStorage() {
  const dados = JSON.parse(localStorage.getItem("cardChamado"));
  if (!dados) return;

  document.getElementById("cidade").value = dados.cidade || "";
  document.getElementById("tecnologia").value = dados.tecnologia || "";
  document.getElementById("setor").value = dados.setor || "";
  document.getElementById("poncto").value = dados.poncto || "";
  document.getElementById("valorPonCto").value = dados.valorPonCto || "";
  document.getElementById("localizacao").value = dados.localizacao || "";
  document.getElementById("pontoAcesso").value = dados.pontoAcesso || "";
  document.getElementById("ocorrencia").value = dados.ocorrencia || "";
  document.getElementById("afetados").value = dados.afetados || "";
  document.getElementById("observacao").value = dados.observacao || "";
}
document.querySelectorAll("input, textarea, select").forEach((el) => {
  el.addEventListener("input", salvarNoLocalStorage);
});

window.addEventListener("DOMContentLoaded", () => {
  carregarDoLocalStorage();
  tecnologia.dispatchEvent(new Event("change")); // pra exibir os campos corretos
  poncto.dispatchEvent(new Event("change")); // idem pro PON/CTO
});
function limparCampos() {
  document
    .querySelectorAll("input, textarea, select")
    .forEach((el) => (el.value = ""));
  document.getElementById("cardOutput").textContent = "";
  fibraFields.classList.add("hidden");
  radioFields.classList.add("hidden");
  valorGroup.classList.add("hidden");
  localStorage.removeItem("cardChamado");
}

const btnMudarCard = document.querySelectorAll(".mudarCard");
btnMudarCard.forEach((btn) =>
  btn.addEventListener("click", function () {
    const container = document.querySelector(".container");
    const containerCard = document.querySelector(".container-telegram");
    container.classList.toggle("hidden");
    containerCard.classList.toggle("hidden");
  })
);

const chamado = document.getElementById("chamado");
const protocolo = document.getElementById("div-protocolo");

chamado.addEventListener("change", () => {
  const valorChamado = chamado.value;
  console.log(valorChamado);

  if (valorChamado === "SIM") {
    protocolo.classList.remove("hidden");
  } else {
    protocolo.classList.add("hidden");
  }
});

function gerarCardTelegram() {
  const descriTelegram = document.getElementById("descricao").value.trim();
  const npAtiva = document.getElementById("np-ativa").value;
  const chamadoTelegram = document.getElementById("chamado").value;
  const protocolo = document.getElementById("protocolo").value.trim();
  const status = document.getElementById("status").value;
  const afetadosTelegram = document
    .getElementById("afetados-telegram")
    .value.trim();
  console.log(afetados);
  const supervisor = document.getElementById("supervisor").value;

  if (!descriTelegram || !npAtiva || !chamadoTelegram || !status) {
    alert("Preencha todos os campos obrigatórios.");
    return;
  }

  let cardTelegram = "";

  if (chamadoTelegram === "NÃO") {
    cardTelegram =
      `DESCRIÇÃO: ${descriTelegram}\n` +
      `N.P ATIVA: ${npAtiva}\n` +
      `CHAMADO: ${chamadoTelegram}\n` +
      `STATUS: ${status}\n` +
      `CLIENTES AFETADOS: ${afetadosTelegram}\n` +
      `SUPERVISOR: ${supervisor}`;
  } else {
    cardTelegram =
      `DESCRIÇÃO: ${descriTelegram}\n` +
      `N.P ATIVA: ${npAtiva}\n` +
      `CHAMADO: ${chamadoTelegram}\n` +
      `PROTOCOLO: ${protocolo}\n` +
      `STATUS: ${status}\n` +
      `CLIENTES AFETADOS: ${afetadosTelegram}\n` +
      `SUPERVISOR: ${supervisor}`;
  }

  document.getElementById("cardOutput-telegram").textContent = cardTelegram;
}

function limparCamposTelegram() {
  document
    .querySelectorAll(
      "#descricao, #np-ativa, #chamado, #protocolo, #status, #afetados-telegram"
    )
    .forEach((ele) => (ele.value = ""));
  document.getElementById("cardOutput-telegram").textContent = "";
  document.getElementById("div-protocolo").classList.add("hidden");
}

function copiarCardTelegram() {
  const cardTextTelegram = document.getElementById(
    "cardOutput-telegram"
  ).textContent;
  if (!cardTextTelegram.trim()) return;

  navigator.clipboard.writeText(cardTextTelegram).then(
    () => {
      alert("Card Telegram copiado com sucesso!");
    },
    (err) => {
      alert("Erro ao copiar o card Telegram.");
    }
  );
}
