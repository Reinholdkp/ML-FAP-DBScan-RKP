// ============================================================
// BANCO DE DADOS SIMULADO - Ofertas de Viagem
// ============================================================

const bancoDeDados = [
  // Perfis de Pacote Básico (Renda menor, poucas viagens, jovens)
  { renda: 2000, frequencia: 1, idade: 22, sexo: "feminino", temFilhos: "nao", perfil: "Básico" },
  { renda: 2500, frequencia: 1, idade: 24, sexo: "masculino", temFilhos: "nao", perfil: "Básico" },
  { renda: 2800, frequencia: 2, idade: 26, sexo: "feminino", temFilhos: "nao", perfil: "Básico" },
  { renda: 3100, frequencia: 1, idade: 29, sexo: "masculino", temFilhos: "nao", perfil: "Básico" },

  // Perfis de Pacote Premium (Renda média, famílias, viagens moderadas)
  { renda: 5500, frequencia: 2, idade: 34, sexo: "masculino", temFilhos: "sim", perfil: "Premium" },
  { renda: 6200, frequencia: 3, idade: 38, sexo: "feminino", temFilhos: "sim", perfil: "Premium" },
  { renda: 7800, frequencia: 2, idade: 41, sexo: "feminino", temFilhos: "sim", perfil: "Premium" },
  { renda: 8500, frequencia: 3, idade: 45, sexo: "masculino", temFilhos: "sim", perfil: "Premium" },

  // Perfis de Pacote Premium Plus (Renda alta, muitas viagens, mais velhos ou sem filhos dependentes)
  { renda: 15000, frequencia: 5, idade: 48, sexo: "feminino", temFilhos: "nao", perfil: "Premium Plus" },
  { renda: 18000, frequencia: 6, idade: 52, sexo: "masculino", temFilhos: "sim", perfil: "Premium Plus" },
  { renda: 22000, frequencia: 4, idade: 56, sexo: "feminino", temFilhos: "nao", perfil: "Premium Plus" },
  { renda: 26000, frequencia: 7, idade: 60, sexo: "masculino", temFilhos: "nao", perfil: "Premium Plus" },

  // Outliers / Ruídos (Fora do padrão comum)
  { renda: 45000, frequencia: 1, idade: 19, sexo: "masculino", temFilhos: "nao", perfil: "Outlier" },
  { renda: 900, frequencia: 8, idade: 68, sexo: "feminino", temFilhos: "sim", perfil: "Outlier" }
];

// ============================================================
// FUNÇÕES DE CODIFICAÇÃO E NORMALIZAÇÃO
// ============================================================

function codificarSexo(valor) {
  return valor === "masculino" ? 0 : 1;
}

function codificarTemFilhos(valor) {
  return valor === "nao" ? 0 : 1;
}

function normalizarCliente(cliente) {
  return [
    cliente.renda / 50000,              // Normalizado dividindo pelo teto estimado de renda
    cliente.frequencia / 10,            // Normalizado pelo teto de viagens/ano
    cliente.idade / 100,                // Normalizado pela idade máxima de 100
    codificarSexo(cliente.sexo),        // Binário (0 ou 1)
    codificarTemFilhos(cliente.temFilhos) // Binário (0 ou 1)
  ];
}

function distancia(a, b) {
  let soma = 0;
  for (let i = 0; i < a.length; i++) {
    soma += Math.pow(a[i] - b[i], 2);
  }
  return Math.sqrt(soma);
}

// ============================================================
// ALGORITMO DBSCAN
// ============================================================

function dbscan(dados, eps, minPts) {
  const grupos = [];
  const visitado = new Array(dados.length).fill(false);
  const grupoDoPonto = new Array(dados.length).fill(-1);

  function encontrarVizinhos(indice) {
    const vizinhos = [];
    for (let i = 0; i < dados.length; i++) {
      if (distancia(dados[indice], dados[i]) <= eps) {
        vizinhos.push(i);
      }
    }
    return vizinhos;
  }

  function expandirGrupo(indice, vizinhos, grupoAtual) {
    grupos[grupoAtual].push(indice);
    grupoDoPonto[indice] = grupoAtual;

    for (let i = 0; i < vizinhos.length; i++) {
      const vizinho = vizinhos[i];

      if (!visitado[vizinho]) {
        visitado[vizinho] = true;
        const novosVizinhos = encontrarVizinhos(vizinho);

        if (novosVizinhos.length >= minPts) {
          vizinhos = vizinhos.concat(novosVizinhos);
        }
      }

      if (grupoDoPonto[vizinho] === -1) {
        grupos[grupoAtual].push(vizinho);
        grupoDoPonto[vizinho] = grupoAtual;
      }
    }
  }

  for (let i = 0; i < dados.length; i++) {
    if (visitado[i]) continue;
    visitado[i] = true;

    const vizinhos = encontrarVizinhos(i);

    if (vizinhos.length >= minPts) {
      const grupoAtual = grupos.length;
      grupos.push([]);
      expandirGrupo(i, vizinhos, grupoAtual);
    }
  }

  return { grupos, grupoDoPonto };
}

// ============================================================
// RECOMENDAÇÃO BASEADA NO CLUSTER
// ============================================================

function perfilMaisComum(indices) {
  const contagem = {};

  indices.forEach(i => {
    const perfil = bancoDeDados[i].perfil;
    contagem[perfil] = (contagem[perfil] || 0) + 1;
  });

  let perfilFinal = "";
  let maior = 0;

  for (let perfil in contagem) {
    if (contagem[perfil] > maior) {
      maior = contagem[perfil];
      perfilFinal = perfil;
    }
  }

  return perfilFinal;
}

function acaoRecomendada(perfil) {
  if (perfil === "Básico") {
    return "Oferecer Pacote Básico: Destinos nacionais econômicos, hotéis 3 estrelas e voos promocionais.";
  }
  if (perfil === "Premium") {
    return "Oferecer Pacote Premium: Resorts family-friendly, destinos internacionais clássicos e passeios inclusos.";
  }
  if (perfil === "Premium Plus") {
    return "Oferecer Pacote Premium Plus: Destinos exóticos de luxo, hotéis 5 estrelas superior, voos em Classe Executiva e concierge.";
  }
  return "Cliente com padrão de comportamento único. Recomendado atendimento de turismo personalizado.";
}

// ============================================================
// CONTROLADOR PRINCIPAL DA TELA
// ============================================================

function classificarCliente() {
  const cliente = {
    renda: Number(document.getElementById("renda").value),
    frequencia: Number(document.getElementById("frequencia").value),
    idade: Number(document.getElementById("idade").value),
    sexo: document.getElementById("sexo").value,
    temFilhos: document.getElementById("temFilhos").value
  };

  const dadosNormalizados = bancoDeDados.map(normalizarCliente);
  const clienteNormalizado = normalizarCliente(cliente);

  const todosOsDados = [...dadosNormalizados, clienteNormalizado];

  // Ajustado o raio eps para equilibrar as novas variáveis normalizadas
  const resultado = dbscan(todosOsDados, 0.35, 2);

  const indiceClienteNovo = todosOsDados.length - 1;
  const grupoCliente = resultado.grupoDoPonto[indiceClienteNovo];

  let perfil;
  let acao;

  if (grupoCliente === -1) {
    perfil = "Perfil Incomum / Fora de Padrão";
    acao = "O algoritmo identificou este perfil como ruído/outlier. Oferecer montagem de roteiro sob demanda.";
  } else {
    const indicesGrupo = resultado.grupos[grupoCliente].filter(i => i !== indiceClienteNovo);
    perfil = perfilMaisComum(indicesGrupo);
    acao = acaoRecomendada(perfil);
  }

  document.getElementById("resultado").innerHTML = `
    <strong>Sugestão de Categoria:</strong> Pacote ${perfil}<br>
    <strong>Ação Comercial:</strong> ${acao}<br><br>
    <strong>ID do Cluster (DBSCAN):</strong> ${
      grupoCliente === -1 ? "Ruído / Outlier" : grupoCliente
    }<br><br>
    <strong>Resumo dos Dados Capturados:</strong><br>
    Renda Mensal: R$ ${cliente.renda.toLocaleString('pt-BR')}<br>
    Viagens por Ano: ${cliente.frequencia}<br>
    Idade: ${cliente.idade} anos<br>
    Gênero: ${cliente.sexo === 'masculino' ? 'Masculino' : 'Feminino'}<br>
    Tem Filhos: ${cliente.temFilhos === 'sim' ? 'Sim' : 'Não'}
  `;
}