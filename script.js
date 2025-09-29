/* ========== TEMA (localStorage) ========== */
function applyTema(tema, save = true) {
  // remove classes antigas
  document.body.classList.remove('theme-claro', 'theme-escuro');

  if (tema === 'claro') {
    document.body.classList.add('theme-claro');
  } else if (tema === 'escuro') {
    document.body.classList.add('theme-escuro');
  }

  // salvar escolha (quando solicitado)
  if (save) {
    try {
      localStorage.setItem('tema', tema);
    } catch (err) {
      console.warn('Não foi possível salvar o tema no localStorage:', err);
    }
  }

  // atualizar estado visual dos botões (se existirem)
  updateTemaButtons(tema);
}

function updateTemaButtons(tema) {
  const claroBtn = document.getElementById('claroBtnNav');
  const escuroBtn = document.getElementById('escuroBtnNav');
  if (claroBtn && escuroBtn) {
    claroBtn.classList.toggle('active', tema === 'claro');
    escuroBtn.classList.toggle('active', tema === 'escuro');
  }
}

function initTema() {
  const temaSalvo = localStorage.getItem('tema');
  if (temaSalvo === 'claro' || temaSalvo === 'escuro') {
    applyTema(temaSalvo, false); // já está salvo, não precisa sobrescrever
  } else {
    // se não tiver tema salvo, não força nada — opcional: aplicar claro por padrão
    // applyTema('claro', false);
  }

  // vincular botões (se existirem nesta página)
  const claroBtn = document.getElementById('claroBtnNav');
  const escuroBtn = document.getElementById('escuroBtnNav');
  if (claroBtn) claroBtn.addEventListener('click', () => applyTema('claro'));
  if (escuroBtn) escuroBtn.addEventListener('click', () => applyTema('escuro'));

  // sincronizar tema quando outra aba mudar localStorage
  window.addEventListener('storage', (e) => {
    if (e.key === 'tema') {
      // e.newValue pode ser 'claro' ou 'escuro' (ou null)
      applyTema(e.newValue, false);
    }
  });
}

/* ========== FORMULÁRIO (localStorage + sessionStorage) ========== */
function iniciarFormulario() {
  const nomeInput = document.getElementById('nome');
  const msgInput = document.getElementById('mensagem');
  const dadosSalvos = document.getElementById('dadosSalvos');

  if (!nomeInput || !msgInput || !dadosSalvos) return;

  // Restaurar rascunho do localStorage (evita perda ao recarregar)
  nomeInput.value = localStorage.getItem('nomeContato') || '';
  msgInput.value = localStorage.getItem('msgContato') || '';

  nomeInput.addEventListener('input', () =>
    localStorage.setItem('nomeContato', nomeInput.value)
  );

  msgInput.addEventListener('input', () =>
    localStorage.setItem('msgContato', msgInput.value)
  );

  document.getElementById('enviarBtn').onclick = () => {
    const dados = { nome: nomeInput.value, mensagem: msgInput.value };
    try {
      sessionStorage.setItem('contato', JSON.stringify(dados));
      localStorage.removeItem('nomeContato');
      localStorage.removeItem('msgContato');
      alert('Dados enviados para sessionStorage!');
      mostrarDados();
    } catch (err) {
      console.error('Erro ao salvar contato:', err);
    }
  };

  function mostrarDados() {
    const dadosStr = sessionStorage.getItem('contato');
    if (dadosStr) {
      try {
        const dados = JSON.parse(dadosStr);
        dadosSalvos.textContent = `Nome: ${dados.nome}\nMensagem: ${dados.mensagem}`;
      } catch (err) {
        dadosSalvos.textContent = 'Erro ao ler dados salvos.';
      }
    } else {
      dadosSalvos.textContent = 'Nenhum dado enviado ainda.';
    }
  }

  mostrarDados();

  // Atualiza exibição se outra aba mudou sessionStorage (note: storage só dispara para localStorage entre abas;
  // sessionStorage não é compartilhado entre abas — aqui apenas mostramos o comportamento)
}

/* ========== CARRINHO (sessionStorage) ========== */
function iniciarCarrinho() {
  const divCarrinho = document.getElementById('carrinho');
  if (!divCarrinho) return;

  function parseCarrinho() {
    try {
      return JSON.parse(sessionStorage.getItem('carrinho') || '[]');
    } catch (err) {
      console.warn('carrinho corrompido — resetando', err);
      return [];
    }
  }

  function atualizarCarrinho() {
    const carrinho = parseCarrinho();
    if (!carrinho.length) {
      divCarrinho.innerHTML = '<strong>Itens:</strong> Nenhum';
      return;
    }
    // lista simples com botão de esvaziar
    divCarrinho.innerHTML =
      '<strong>Itens:</strong> ' +
      carrinho.join(', ') +
      ' <button onclick="limparCarrinho()">Esvaziar</button>';
  }

  // expõe funções no escopo global para uso inline (ex.: onclick nos botões)
  window.addProduto = function (produto) {
    const carrinho = parseCarrinho();
    carrinho.push(produto);
    try {
      sessionStorage.setItem('carrinho', JSON.stringify(carrinho));
    } catch (err) {
      console.error('Erro ao salvar carrinho:', err);
    }
    atualizarCarrinho();
  };

  window.limparCarrinho = function () {
    sessionStorage.removeItem('carrinho');
    atualizarCarrinho();
  };

  atualizarCarrinho();
}

/* ========== INICIALIZAÇÃO (por página) ========== */
document.addEventListener('DOMContentLoaded', () => {
  initTema();
  iniciarFormulario();
  iniciarCarrinho();
});
