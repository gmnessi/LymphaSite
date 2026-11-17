// Portal do profissional: entrar, cadastrar, confirmar o e-mail, recuperar a
// senha e ver o próprio perfil. Fala com a API do Lympha (/api/v1/pro).
// Sem bibliotecas. Todo texto que vem da API entra na tela por textContent,
// nunca como HTML.

(function () {
  // Endereço da API em produção. Troque aqui se ele mudar. Em localhost o
  // portal fala com o servidor local.
  var API_PRODUCAO = 'https://lympha-api.onrender.com';
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? 'http://localhost:8080'
    : API_PRODUCAO;

  var ESPECIALIDADES = [
    ['cirurgiao_plastico', 'Cirurgião plástico', 'CRM'],
    ['cirurgiao_vascular', 'Cirurgião vascular / angiologista', 'CRM'],
    ['dermatologista', 'Dermatologista', 'CRM'],
    ['endocrinologista', 'Endocrinologista', 'CRM'],
    ['fisioterapeuta', 'Fisioterapeuta', 'CREFITO'],
    ['ginecologista', 'Ginecologista', 'CRM'],
    ['nutricionista', 'Nutricionista', 'CRN'],
    ['nutrologo', 'Nutrólogo', 'CRM'],
    ['psicologo', 'Psicólogo', 'CRP'],
    ['urologista', 'Urologista', 'CRM']
  ];

  var ESTADOS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

  // ---------- sessão (some ao fechar a aba: o computador pode ser de clínica)

  function guardar(chave, valor) {
    try { sessionStorage.setItem(chave, valor); } catch (e) { /* sem armazenamento */ }
  }
  function ler(chave) {
    try { return sessionStorage.getItem(chave); } catch (e) { return null; }
  }
  function limparSessao() {
    try { sessionStorage.removeItem('pro_acesso'); sessionStorage.removeItem('pro_renovar'); } catch (e) { /* nada */ }
  }
  function guardarSessao(dados) {
    guardar('pro_acesso', dados.accessToken);
    guardar('pro_renovar', dados.refreshToken);
  }

  // ---------- API

  function requisitar(metodo, caminho, corpo, comSessao) {
    var cabecalhos = { 'Content-Type': 'application/json' };
    if (comSessao && ler('pro_acesso')) cabecalhos.Authorization = 'Bearer ' + ler('pro_acesso');

    return fetch(API + caminho, {
      method: metodo,
      headers: cabecalhos,
      body: corpo ? JSON.stringify(corpo) : undefined
    }).then(function (resposta) {
      if (resposta.status === 204) return { ok: true, status: 204, dados: null };
      return resposta.json().catch(function () { return null; }).then(function (dados) {
        return { ok: resposta.ok, status: resposta.status, dados: dados };
      });
    }, function () {
      return { ok: false, status: 0, dados: null };
    });
  }

  // Pede de novo uma vez se o token de acesso venceu.
  function comSessao(metodo, caminho, corpo) {
    return requisitar(metodo, caminho, corpo, true).then(function (r) {
      if (r.status !== 401 || !ler('pro_renovar')) return r;
      return requisitar('POST', '/api/v1/pro/renovar', { refreshToken: ler('pro_renovar') }).then(function (n) {
        if (!n.ok) { limparSessao(); return r; }
        guardarSessao(n.dados);
        return requisitar(metodo, caminho, corpo, true);
      });
    });
  }

  function mensagemDe(r) {
    if (r.status === 0) return 'Não consegui falar com o servidor. Confira a sua conexão e tente de novo.';
    return (r.dados && r.dados.erro && r.dados.erro.mensagem) || 'Algo deu errado. Tente de novo.';
  }

  // ---------- tela

  function $(id) { return document.getElementById(id); }

  function aviso(id, texto, tipo) {
    var el = $(id);
    if (!el) return;
    el.textContent = texto || '';
    el.className = 'aviso' + (tipo ? ' aviso-' + tipo : '');
    el.hidden = !texto;
  }

  function ocupado(form, sim) {
    var botao = form.querySelector('button[type=submit]');
    if (botao) botao.disabled = sim;
  }

  function valor(form, nome) {
    var campo = form.elements[nome];
    return campo ? campo.value.trim() : '';
  }

  function preencher(select, itens, vazio) {
    select.textContent = '';
    var primeira = document.createElement('option');
    primeira.value = '';
    primeira.textContent = vazio;
    select.appendChild(primeira);
    itens.forEach(function (i) {
      var o = document.createElement('option');
      o.value = i[0];
      o.textContent = i[1];
      select.appendChild(o);
    });
  }

  function carregarMunicipios(uf, select, escolhido) {
    preencher(select, [], uf ? 'Carregando...' : 'Escolha o estado primeiro');
    if (!uf) return Promise.resolve();
    return requisitar('GET', '/api/v1/publico/localidades/estados/' + uf + '/municipios').then(function (r) {
      if (!r.ok) { preencher(select, [], 'Não foi possível carregar as cidades'); return; }
      preencher(select, r.dados.municipios.map(function (m) { return [String(m.codigo), m.nome]; }), 'Escolha a cidade');
      if (escolhido) select.value = String(escolhido);
    });
  }

  function montarEstados(select) {
    preencher(select, ESTADOS.map(function (e) { return [e, e]; }), 'UF');
  }

  // ---------- vistas da página principal

  var VISTAS = ['entrar', 'cadastro', 'esqueci', 'reenviar', 'painel'];

  function mostrar(vista) {
    VISTAS.forEach(function (v) {
      var el = $('vista-' + v);
      if (el) el.hidden = v !== vista;
    });
    window.scrollTo(0, 0);
  }

  function vistaDaUrl() {
    var h = location.hash.replace('#', '');
    return VISTAS.indexOf(h) >= 0 ? h : 'entrar';
  }

  function iniciarPrincipal() {
    var cadastro = $('form-cadastro');
    var especialidade = cadastro.elements.especialidade;
    var cidadeCadastro = cadastro.elements.municipioIbge;

    preencher(especialidade, ESPECIALIDADES.map(function (e) { return [e[0], e[1]]; }), 'Escolha a sua profissão');
    montarEstados(cadastro.elements.registroUf);
    montarEstados(cadastro.elements.uf);
    preencher(cidadeCadastro, [], 'Escolha o estado primeiro');

    especialidade.addEventListener('change', function () {
      var achada = ESPECIALIDADES.filter(function (e) { return e[0] === especialidade.value; })[0];
      $('conselho').textContent = achada ? '(' + achada[2] + ')' : '(conselho)';
    });
    cadastro.elements.uf.addEventListener('change', function () {
      carregarMunicipios(cadastro.elements.uf.value, cidadeCadastro);
    });

    // Entrar
    $('form-entrar').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var form = ev.target;
      aviso('aviso-entrar', '');
      ocupado(form, true);
      requisitar('POST', '/api/v1/pro/login', { email: valor(form, 'email'), senha: form.elements.senha.value }).then(function (r) {
        ocupado(form, false);
        if (r.ok) {
          guardarSessao(r.dados);
          abrirPainel(r.dados.conta);
          return;
        }
        if (r.dados && r.dados.erro && r.dados.erro.codigo === 'email_nao_confirmado') {
          $('reenviar-email').value = valor(form, 'email');
          location.hash = 'reenviar';
          aviso('aviso-reenviar', mensagemDe(r), 'erro');
          return;
        }
        aviso('aviso-entrar', mensagemDe(r), 'erro');
      });
    });

    // Cadastrar
    cadastro.addEventListener('submit', function (ev) {
      ev.preventDefault();
      aviso('aviso-cadastro', '');

      if (cadastro.elements.senha.value !== cadastro.elements.confirmacao.value) {
        aviso('aviso-cadastro', 'As duas senhas não são iguais.', 'erro');
        return;
      }
      if (!cadastro.elements.aceite.checked) {
        aviso('aviso-cadastro', 'Para criar a conta, aceite os termos de uso e a política de privacidade.', 'erro');
        return;
      }

      ocupado(cadastro, true);
      requisitar('POST', '/api/v1/pro/registrar', {
        nome: valor(cadastro, 'nome'),
        email: valor(cadastro, 'email'),
        senha: cadastro.elements.senha.value,
        telefone: valor(cadastro, 'telefone'),
        especialidade: valor(cadastro, 'especialidade'),
        registro: { numero: valor(cadastro, 'registroNumero'), uf: valor(cadastro, 'registroUf') },
        uf: valor(cadastro, 'uf'),
        municipioIbge: cadastro.elements.municipioIbge.value ? Number(cadastro.elements.municipioIbge.value) : null,
        instituicao: valor(cadastro, 'instituicao') || null
      }).then(function (r) {
        ocupado(cadastro, false);
        if (!r.ok) { aviso('aviso-cadastro', mensagemDe(r), 'erro'); return; }
        cadastro.reset();
        $('email-enviado').textContent = r.dados.conta.email;
        $('cadastro-feito').hidden = false;
        cadastro.hidden = true;
        window.scrollTo(0, 0);
      });
    });

    // Esqueci a senha
    $('form-esqueci').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var form = ev.target;
      ocupado(form, true);
      requisitar('POST', '/api/v1/pro/recuperar-senha', { email: valor(form, 'email') }).then(function (r) {
        ocupado(form, false);
        if (r.ok) {
          aviso('aviso-esqueci', 'Se existir uma conta com esse e-mail, enviamos o link para criar uma senha nova. O link vale por 30 minutos.', 'ok');
        } else {
          aviso('aviso-esqueci', mensagemDe(r), 'erro');
        }
      });
    });

    // Reenviar a confirmação
    $('form-reenviar').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var form = ev.target;
      ocupado(form, true);
      requisitar('POST', '/api/v1/pro/reenviar-confirmacao', { email: valor(form, 'email') }).then(function (r) {
        ocupado(form, false);
        if (r.ok) {
          aviso('aviso-reenviar', 'Se a conta existir e ainda não estiver confirmada, enviamos um novo link. Procure também na caixa de spam.', 'ok');
        } else {
          aviso('aviso-reenviar', mensagemDe(r), 'erro');
        }
      });
    });

    // Perfil
    var perfil = $('form-perfil');
    montarEstados(perfil.elements.uf);
    perfil.elements.uf.addEventListener('change', function () {
      carregarMunicipios(perfil.elements.uf.value, perfil.elements.municipioIbge);
    });
    perfil.addEventListener('submit', function (ev) {
      ev.preventDefault();
      aviso('aviso-perfil', '');
      ocupado(perfil, true);
      comSessao('PUT', '/api/v1/pro/eu', {
        nome: valor(perfil, 'nome'),
        telefone: valor(perfil, 'telefone'),
        instituicao: valor(perfil, 'instituicao'),
        uf: valor(perfil, 'uf'),
        municipioIbge: perfil.elements.municipioIbge.value ? Number(perfil.elements.municipioIbge.value) : null
      }).then(function (r) {
        ocupado(perfil, false);
        if (r.ok) {
          mostrarConta(r.dados.conta);
          aviso('aviso-perfil', 'Dados atualizados.', 'ok');
        } else {
          aviso('aviso-perfil', mensagemDe(r), 'erro');
        }
      });
    });

    $('sair').addEventListener('click', function () {
      var renovar = ler('pro_renovar');
      limparSessao();
      if (renovar) requisitar('POST', '/api/v1/pro/sair', { refreshToken: renovar });
      location.hash = 'entrar';
      mostrar('entrar');
    });

    window.addEventListener('hashchange', function () {
      if (vistaDaUrl() === 'painel' && !ler('pro_acesso')) { location.hash = 'entrar'; return; }
      mostrar(vistaDaUrl());
    });

    // Sessão aberta nesta aba: vai direto ao painel.
    if (ler('pro_acesso')) {
      comSessao('GET', '/api/v1/pro/eu').then(function (r) {
        if (r.ok) abrirPainel(r.dados.conta); else { limparSessao(); mostrar(vistaDaUrl() === 'painel' ? 'entrar' : vistaDaUrl()); }
      });
    } else {
      mostrar(vistaDaUrl() === 'painel' ? 'entrar' : vistaDaUrl());
    }
  }

  function abrirPainel(conta) {
    mostrarConta(conta);
    location.hash = 'painel';
    mostrar('painel');
  }

  function mostrarConta(conta) {
    var rotulo = ESPECIALIDADES.filter(function (e) { return e[0] === conta.especialidade; })[0];
    $('painel-nome').textContent = conta.nome;
    $('painel-especialidade').textContent = rotulo ? rotulo[1] : conta.especialidade;
    $('painel-registro').textContent = conta.registro.conselho + ' ' + conta.registro.numero + '/' + conta.registro.uf;
    $('painel-email').textContent = conta.email;

    var estado = $('painel-verificacao');
    var textos = {
      verificado: ['Registro verificado', 'verificado'],
      em_conferencia: ['Registro em conferência: já existe um cadastro parecido e vamos confirmar com você por e-mail.', 'pendente'],
      nao_verificado: ['Registro ainda não verificado. Conferimos o número no site do seu conselho e avisamos por e-mail.', 'pendente']
    };
    var t = textos[conta.verificacao] || textos.nao_verificado;
    estado.textContent = t[0];
    estado.className = 'selo-estado selo-' + t[1];

    var perfil = $('form-perfil');
    perfil.elements.nome.value = conta.nome;
    perfil.elements.telefone.value = conta.telefone;
    perfil.elements.instituicao.value = conta.instituicao || '';
    perfil.elements.uf.value = conta.uf;
    carregarMunicipios(conta.uf, perfil.elements.municipioIbge, conta.municipioIbge);
  }

  // ---------- páginas dos links do e-mail

  function tokenDaUrl() {
    var achado = /[?&]t=([^&]+)/.exec(location.search);
    return achado ? decodeURIComponent(achado[1]) : null;
  }

  function iniciarConfirmacao() {
    var token = tokenDaUrl();
    if (!token) { aviso('aviso-confirmar', 'Este link está incompleto. Abra o link do e-mail de novo.', 'erro'); return; }
    requisitar('POST', '/api/v1/pro/confirmar-email', { token: token }).then(function (r) {
      if (r.ok) {
        aviso('aviso-confirmar', 'E-mail confirmado. Agora você já pode entrar.', 'ok');
        $('ir-entrar').hidden = false;
      } else {
        aviso('aviso-confirmar', mensagemDe(r) + ' Se a conta já foi confirmada, é só entrar.', 'erro');
        $('ir-entrar').hidden = false;
      }
    });
  }

  function iniciarRedefinicao() {
    var token = tokenDaUrl();
    var form = $('form-redefinir');
    if (!token) { form.hidden = true; aviso('aviso-redefinir', 'Este link está incompleto. Peça um novo na tela de entrada.', 'erro'); return; }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      aviso('aviso-redefinir', '');
      if (form.elements.senha.value !== form.elements.confirmacao.value) {
        aviso('aviso-redefinir', 'As duas senhas não são iguais.', 'erro');
        return;
      }
      ocupado(form, true);
      requisitar('POST', '/api/v1/pro/redefinir-senha', { token: token, senha: form.elements.senha.value }).then(function (r) {
        ocupado(form, false);
        if (r.ok) {
          form.hidden = true;
          aviso('aviso-redefinir', 'Senha alterada. Entre com a senha nova.', 'ok');
          $('ir-entrar').hidden = false;
        } else {
          aviso('aviso-redefinir', mensagemDe(r), 'erro');
        }
      });
    });
  }

  var pagina = document.body.getAttribute('data-pagina');
  if (pagina === 'principal') iniciarPrincipal();
  if (pagina === 'confirmar') iniciarConfirmacao();
  if (pagina === 'redefinir') iniciarRedefinicao();
})();
