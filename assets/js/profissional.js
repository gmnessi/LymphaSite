// Portal do profissional: entrar, cadastrar, confirmar o e-mail, recuperar a
// senha e, depois de entrar, o sistema com menu lateral, seletor de paciente e
// os dados de quem autorizou. Fala com a API do Lympha (/api/v1/pro).
// Sem bibliotecas. Todo texto que vem da API entra na tela por textContent,
// nunca como HTML.

(function () {
  // Endereço da API em produção. Troque aqui se ele mudar. Em localhost o
  // portal fala com o servidor local.
  var API_PRODUCAO = 'https://lympha-api.onrender.com';
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://localhost:8080' : API_PRODUCAO;

  // Firebase Auth (tenant dos profissionais). A chave é a do app web "Lympha
  // Portal": pública por natureza. O servidor local usa o tenant de teste.
  var FIREBASE_CHAVE = 'AIzaSyCJwQTanysJjeC0QwW4nuv0FV9DZFLp-mE';
  var FIREBASE_TENANT = LOCAL ? 'profissionais-teste-l787v' : 'profissionais-01thg';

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
    try {
      sessionStorage.removeItem('pro_acesso');
      sessionStorage.removeItem('pro_renovar');
      sessionStorage.removeItem('fb_id');
      sessionStorage.removeItem('fb_renovar');
      sessionStorage.removeItem('pro_paciente');
    } catch (e) { /* nada */ }
  }
  // Guarda a sessão de sempre e, se o servidor mandou o firebaseToken, abre a
  // sessão do Firebase com ele (pela API REST — o portal não usa bibliotecas).
  // Sem ela, as chamadas seguem com o token antigo: nada quebra na migração.
  function guardarSessao(dados) {
    guardar('pro_acesso', dados.accessToken);
    guardar('pro_renovar', dados.refreshToken);
    if (!dados.firebaseToken) return Promise.resolve();
    return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + FIREBASE_CHAVE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: dados.firebaseToken, tenantId: FIREBASE_TENANT, returnSecureToken: true })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      if (s && s.idToken) { guardar('fb_id', s.idToken); guardar('fb_renovar', s.refreshToken); }
    }, function () { /* sem a do Firebase, fica a de sempre */ });
  }

  // ID token novo do Firebase (o anterior venceu). true se renovou.
  function renovarFirebase() {
    if (!ler('fb_renovar')) return Promise.resolve(false);
    return fetch('https://securetoken.googleapis.com/v1/token?key=' + FIREBASE_CHAVE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(ler('fb_renovar'))
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      if (!s || !s.id_token) return false;
      guardar('fb_id', s.id_token);
      guardar('fb_renovar', s.refresh_token);
      return true;
    }, function () { return false; });
  }

  // ---------- API

  function requisitar(metodo, caminho, corpo, comSessao) {
    var cabecalhos = { 'Content-Type': 'application/json' };
    var token = ler('fb_id') || ler('pro_acesso');
    if (comSessao && token) cabecalhos.Authorization = 'Bearer ' + token;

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

  // Pede de novo uma vez se o token venceu: primeiro renova o do Firebase;
  // sem ele, a sessão antiga (que também traz o firebaseToken).
  function comSessao(metodo, caminho, corpo) {
    return requisitar(metodo, caminho, corpo, true).then(function (r) {
      if (r.status !== 401) return r;
      return renovarFirebase().then(function (renovou) {
        if (renovou) return requisitar(metodo, caminho, corpo, true);
        try { sessionStorage.removeItem('fb_id'); } catch (e) { /* nada */ }
        if (!ler('pro_renovar')) return r;
        return requisitar('POST', '/api/v1/pro/renovar', { refreshToken: ler('pro_renovar') }).then(function (n) {
          if (!n.ok) { limparSessao(); return r; }
          return guardarSessao(n.dados).then(function () {
            return requisitar(metodo, caminho, corpo, true);
          });
        });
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
    var alvo = $(id);
    if (!alvo) return;
    alvo.textContent = texto || '';
    alvo.className = 'aviso' + (tipo ? ' aviso-' + tipo : '');
    alvo.hidden = !texto;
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

  // Cria um elemento; o texto entra sempre como texto.
  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined && texto !== null) n.textContent = texto;
    return n;
  }

  function icone(nome) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'ico');
    svg.setAttribute('aria-hidden', 'true');
    var uso = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    uso.setAttribute('href', '#i-' + nome);
    svg.appendChild(uso);
    return svg;
  }

  function iniciais(nome) {
    var tratamentos = { dr: 1, dra: 1, sr: 1, sra: 1, prof: 1 };
    var partes = String(nome || '').trim().split(/\s+/).filter(function (p) {
      return p && !tratamentos[p.toLowerCase().replace('.', '')];
    });
    if (!partes.length) return '?';
    var a = partes[0].charAt(0);
    return (partes.length > 1 ? a + partes[partes.length - 1].charAt(0) : a).toUpperCase();
  }

  function avatar(nome, classe) {
    return el('span', 'avatar' + (classe ? ' ' + classe : ''), iniciais(nome));
  }

  function semAcento(t) {
    return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  function dataBr(iso) {
    var p = String(iso || '').slice(0, 10).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '';
  }

  function decimal(n, casas) {
    return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: casas === undefined ? 0 : casas, maximumFractionDigits: 3 });
  }

  function hojeIso() {
    var d = new Date();
    var m = String(d.getMonth() + 1); if (m.length < 2) m = '0' + m;
    var dia = String(d.getDate()); if (dia.length < 2) dia = '0' + dia;
    return d.getFullYear() + '-' + m + '-' + dia;
  }

  function lerNumero(texto) {
    var t = String(texto).trim().replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    return parseFloat(t);
  }

  // ---------- rotas

  var PUBLICAS = ['entrar', 'cadastro', 'esqueci', 'reenviar'];
  var DO_SISTEMA = ['inicio', 'pacientes', 'conta'];
  var DO_PACIENTE = ['resumo', 'quadro', 'consultas', 'sessoes', 'malhas', 'perimetria', 'peso', 'sintomas'];
  var TITULOS = {
    inicio: 'Início', pacientes: 'Pacientes', conta: 'Meus dados',
    resumo: 'Resumo', quadro: 'Quadro', consultas: 'Consultas', sessoes: 'Sessões de tratamento', malhas: 'Malhas', perimetria: 'Perimetria', peso: 'Peso', sintomas: 'Sintomas'
  };

  var conta = null;
  var pacientes = [];
  var pacienteAtual = null;
  var escolhendoVinculo = false;
  var filtroDeMembro = null;
  // Sobe a cada troca de tela: resposta atrasada de outra tela não desenha.
  var desenho = 0;

  function ir(rota) {
    if (location.hash === '#' + rota) navegar(); else location.hash = rota;
  }

  function rotaDaUrl() { return location.hash.replace('#', ''); }

  function navegar() {
    fecharSeletor();
    $('area-logada').classList.remove('menu-aberto');
    var rota = rotaDaUrl();

    if (!conta) {
      if (PUBLICAS.indexOf(rota) < 0) rota = 'entrar';
      mostrarPublica(rota);
      return;
    }
    if (escolhendoVinculo) { mostrarPublica('vinculo'); return; }

    if (DO_SISTEMA.indexOf(rota) < 0 && DO_PACIENTE.indexOf(rota) < 0) { ir('inicio'); return; }
    if (DO_PACIENTE.indexOf(rota) >= 0 && !pacienteAtual) { ir('pacientes'); return; }
    mostrarSistema(rota);
  }

  function mostrarPublica(vista) {
    $('area-logada').hidden = true;
    $('area-publica').hidden = false;
    PUBLICAS.concat('vinculo').forEach(function (v) { $('vista-' + v).hidden = v !== vista; });
    if (vista !== 'cadastro') {
      $('cadastro-feito').hidden = true;
      $('cadastro-existe').hidden = true;
      $('form-cadastro').hidden = false;
    }
    window.scrollTo(0, 0);
  }

  function mostrarSistema(rota) {
    desenho++;
    $('area-publica').hidden = true;
    $('area-logada').hidden = false;

    var doPaciente = DO_PACIENTE.indexOf(rota) >= 0;
    $('vista-inicio').hidden = rota !== 'inicio';
    $('vista-pacientes').hidden = rota !== 'pacientes';
    $('vista-conta').hidden = rota !== 'conta';
    $('vista-paciente').hidden = !doPaciente;

    Array.prototype.forEach.call(document.querySelectorAll('.menu-item'), function (a) {
      if (a.getAttribute('data-rota') === rota) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
      if (a.hasAttribute('data-paciente')) a.classList.toggle('inativo', !pacienteAtual);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.abas-celular .filtro'), function (a) {
      a.setAttribute('aria-pressed', a.getAttribute('data-aba') === rota ? 'true' : 'false');
    });

    desenharTrilha(rota, doPaciente);
    desenharSeletor();

    if (rota === 'inicio') desenharInicio();
    if (rota === 'pacientes') desenharPacientes();
    if (doPaciente) desenharPaciente(rota);
    window.scrollTo(0, 0);
  }

  function desenharTrilha(rota, doPaciente) {
    var trilha = $('topo-trilha');
    trilha.textContent = '';
    if (doPaciente) {
      trilha.appendChild(el('span', '', pacienteAtual.nome));
      trilha.appendChild(icone('seta'));
    }
    trilha.appendChild(el('b', '', TITULOS[rota]));

    var nivel = $('topo-nivel');
    nivel.hidden = !doPaciente;
    if (doPaciente) {
      nivel.textContent = NIVEIS[pacienteAtual.permissao] || '';
      nivel.className = 'selo n-' + pacienteAtual.permissao;
    }
  }

  // ---------- início do sistema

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
          guardarSessao(r.dados).then(function () {
            form.reset();
            entrarNoSistema(r.dados.conta);
          });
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

      $('cadastro-existe').hidden = true;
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
        if (!r.ok) {
          var codigo = r.dados && r.dados.erro && r.dados.erro.codigo;
          if (codigo === 'email_ja_cadastrado' || codigo === 'registro_ja_tem_conta') {
            // Profissional já existe: em vez de erro seco, leva a entrar ou
            // recuperar a senha.
            $('cadastro-existe-texto').textContent = codigo === 'email_ja_cadastrado'
              ? 'Já existe uma conta com este e-mail. Entre com a sua senha ou crie uma nova.'
              : 'Já existe uma conta com este registro profissional. Entre com a sua senha ou crie uma nova.';
            $('cadastro-existe').hidden = false;
            $('cadastro-existe').scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
          aviso('aviso-cadastro', mensagemDe(r), 'erro');
          return;
        }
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

    // Meus dados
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
      conta = null;
      pacientes = [];
      pacienteAtual = null;
      filtroDeMembro = null;
      ir('entrar');
    });

    // Menu no celular
    $('abrir-menu').addEventListener('click', function () { $('area-logada').classList.add('menu-aberto'); });
    $('veu').addEventListener('click', function () { $('area-logada').classList.remove('menu-aberto'); });

    // Item do paciente sem paciente escolhido: abre o seletor, em vez de nada.
    Array.prototype.forEach.call(document.querySelectorAll('.menu-item[data-paciente]'), function (a) {
      a.addEventListener('click', function (ev) {
        if (pacienteAtual) return;
        ev.preventDefault();
        abrirSeletor();
      });
    });

    iniciarSeletor();
    iniciarJanela();
    $('pacientes-busca').addEventListener('input', desenharListaDePacientes);
    window.addEventListener('hashchange', navegar);

    // Sessão aberta nesta aba: vai direto ao sistema.
    if (ler('pro_acesso')) {
      comSessao('GET', '/api/v1/pro/eu').then(function (r) {
        if (r.ok) entrarNoSistema(r.dados.conta);
        else { limparSessao(); navegar(); }
      });
    } else {
      navegar();
    }
  }

  function entrarNoSistema(dados) {
    conta = dados;
    mostrarConta(dados);
    // Conta nova ainda não escolheu "quem é" na Minha equipe: pergunta antes.
    if (dados.vinculada === false) { perguntarVinculo(); return; }
    abrirSistema();
  }

  function abrirSistema() {
    escolhendoVinculo = false;
    carregarPacientes().then(function () {
      var rota = rotaDaUrl();
      if (DO_SISTEMA.indexOf(rota) < 0 && DO_PACIENTE.indexOf(rota) < 0) ir('inicio');
      else navegar();
    });
  }

  function mostrarConta(dados) {
    conta = dados;
    var rotulo = ESPECIALIDADES.filter(function (e) { return e[0] === dados.especialidade; })[0];
    var profissao = rotulo ? rotulo[1] : dados.especialidade;
    var registro = dados.registro.conselho + ' ' + dados.registro.numero + '/' + dados.registro.uf;

    $('lateral-avatar').textContent = iniciais(dados.nome);
    $('lateral-nome').textContent = dados.nome;
    $('lateral-especialidade').textContent = registro;
    $('inicio-ola').textContent = 'Olá, ' + dados.nome;

    $('conta-avatar').textContent = iniciais(dados.nome);
    $('conta-nome').textContent = dados.nome;
    $('conta-especialidade').textContent = profissao;
    $('conta-registro').textContent = registro;
    $('conta-email').textContent = dados.email;
    // O Lympha não confere o registro: o selo só existe se alguém marcou a
    // conta como verificada.
    $('conta-verificacao').hidden = dados.verificacao !== 'verificado';

    var perfil = $('form-perfil');
    perfil.elements.nome.value = dados.nome;
    perfil.elements.telefone.value = dados.telefone;
    perfil.elements.instituicao.value = dados.instituicao || '';
    perfil.elements.uf.value = dados.uf;
    carregarMunicipios(dados.uf, perfil.elements.municipioIbge, dados.municipioIbge);
  }

  // ---------- pacientes

  var NIVEIS = {
    ver: 'Só ver',
    ver_inserir: 'Ver e inserir',
    ver_inserir_atualizar: 'Ver, inserir e atualizar'
  };

  function podeInserir(p) { return p === 'ver_inserir' || p === 'ver_inserir_atualizar'; }
  function podeAtualizar(p) { return p === 'ver_inserir_atualizar'; }

  function seloDeNivel(permissao) {
    return el('span', 'selo n-' + permissao, NIVEIS[permissao] || '');
  }

  function carregarPacientes() {
    aviso('aviso-pacientes', '');
    return comSessao('GET', '/api/v1/pro/pacientes').then(function (r) {
      if (!r.ok) {
        pacientes = [];
        pacienteAtual = null;
        aviso('aviso-pacientes', mensagemDe(r), 'erro');
        return;
      }
      pacientes = r.dados.pacientes || [];
      // O paciente escolhido pode ter mudado o nível ou retirado o acesso.
      var id = pacienteAtual ? pacienteAtual.id : ler('pro_paciente');
      pacienteAtual = pacientes.filter(function (p) { return p.id === id; })[0] || null;
      if (!pacienteAtual) {
        try { sessionStorage.removeItem('pro_paciente'); } catch (e) { /* nada */ }
      }
    });
  }

  function selecionarPaciente(p, rota) {
    if (!pacienteAtual || pacienteAtual.id !== p.id) { filtroDeMembro = null; filtroDeSessao = 'todas'; }
    pacienteAtual = p;
    guardar('pro_paciente', p.id);
    var atual = rotaDaUrl();
    ir(rota || (DO_PACIENTE.indexOf(atual) >= 0 ? atual : 'resumo'));
  }

  function linhaDePaciente(p) {
    var li = el('li');
    var b = el('button', 'linha-paciente');
    b.type = 'button';
    b.appendChild(avatar(p.nome));
    b.appendChild(el('b', '', p.nome));
    b.appendChild(seloDeNivel(p.permissao));
    b.appendChild(icone('seta'));
    b.addEventListener('click', function () { selecionarPaciente(p, 'resumo'); });
    li.appendChild(b);
    return li;
  }

  function blocoVazio(nomeIcone, titulo, texto) {
    var v = el('div', 'vazio');
    v.appendChild(icone(nomeIcone));
    v.appendChild(el('b', '', titulo));
    if (texto) v.appendChild(el('span', '', texto));
    return v;
  }

  function desenharInicio() {
    $('kpi-total').textContent = pacientes.length;
    $('kpi-inserir').textContent = pacientes.filter(function (p) { return podeInserir(p.permissao); }).length;
    $('kpi-atualizar').textContent = pacientes.filter(function (p) { return podeAtualizar(p.permissao); }).length;

    var alvo = $('inicio-pacientes');
    alvo.textContent = '';
    if (!pacientes.length) {
      alvo.appendChild(blocoVazio('pacientes', 'Nenhum paciente ainda', 'Quando um paciente autorizar você pelo app, ele aparece aqui.'));
      return;
    }
    var ul = el('ul', 'lista-linhas');
    pacientes.slice(0, 6).forEach(function (p) { ul.appendChild(linhaDePaciente(p)); });
    alvo.appendChild(ul);
  }

  function desenharPacientes() {
    $('pacientes-total').textContent = pacientes.length === 1
      ? '1 paciente autorizou o seu acesso.'
      : pacientes.length + ' pacientes autorizaram o seu acesso.';
    desenharListaDePacientes();
  }

  function desenharListaDePacientes() {
    var termo = semAcento($('pacientes-busca').value.trim());
    var lista = pacientes.filter(function (p) { return semAcento(p.nome).indexOf(termo) >= 0; });
    var alvo = $('pacientes-lista');
    alvo.textContent = '';
    if (!lista.length) {
      alvo.appendChild(pacientes.length
        ? blocoVazio('busca', 'Ninguém com esse nome', 'Confira a grafia e tente de novo.')
        : blocoVazio('pacientes', 'Nenhum paciente ainda', 'Quando um paciente autorizar você pelo app, ele aparece aqui.'));
      return;
    }
    var ul = el('ul', 'lista-linhas');
    lista.forEach(function (p) { ul.appendChild(linhaDePaciente(p)); });
    alvo.appendChild(ul);
  }

  // ---------- seletor de paciente (menu lateral)

  function iniciarSeletor() {
    $('seletor-botao').addEventListener('click', function () {
      if ($('seletor-painel').hidden) abrirSeletor(); else fecharSeletor();
    });
    $('seletor-busca').addEventListener('input', desenharOpcoes);
    $('seletor-busca').addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown') {
        var primeiro = $('seletor-lista').querySelector('button');
        if (primeiro) { ev.preventDefault(); primeiro.focus(); }
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        var unico = $('seletor-lista').querySelector('button');
        if (unico) unico.click();
      }
    });
    $('seletor-lista').addEventListener('keydown', function (ev) {
      var botoes = Array.prototype.slice.call($('seletor-lista').querySelectorAll('button'));
      var i = botoes.indexOf(document.activeElement);
      if (ev.key === 'ArrowDown' && botoes[i + 1]) { ev.preventDefault(); botoes[i + 1].focus(); }
      if (ev.key === 'ArrowUp') { ev.preventDefault(); (botoes[i - 1] || $('seletor-busca')).focus(); }
    });
    $('seletor').addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { fecharSeletor(); $('seletor-botao').focus(); }
    });
    document.addEventListener('click', function (ev) {
      if (!$('seletor').contains(ev.target) && !(ev.target.closest && ev.target.closest('.menu-item.inativo'))) fecharSeletor();
    });
  }

  function abrirSeletor() {
    $('area-logada').classList.add('menu-aberto');
    $('seletor-painel').hidden = false;
    $('seletor-botao').setAttribute('aria-expanded', 'true');
    $('seletor-busca').value = '';
    desenharOpcoes();
    $('seletor-busca').focus();
  }

  function fecharSeletor() {
    $('seletor-painel').hidden = true;
    $('seletor-botao').setAttribute('aria-expanded', 'false');
  }

  function desenharOpcoes() {
    var termo = semAcento($('seletor-busca').value.trim());
    var lista = pacientes.filter(function (p) { return semAcento(p.nome).indexOf(termo) >= 0; });
    var ul = $('seletor-lista');
    ul.textContent = '';
    if (!lista.length) {
      ul.appendChild(el('li', 'seletor-vazio', pacientes.length ? 'Ninguém com esse nome.' : 'Nenhum paciente ainda.'));
      return;
    }
    lista.forEach(function (p) {
      var li = el('li');
      var b = el('button');
      b.type = 'button';
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', pacienteAtual && pacienteAtual.id === p.id ? 'true' : 'false');
      b.appendChild(avatar(p.nome));
      b.appendChild(el('span', '', p.nome));
      b.addEventListener('click', function () { fecharSeletor(); selecionarPaciente(p); });
      li.appendChild(b);
      ul.appendChild(li);
    });
  }

  function desenharSeletor() {
    var p = pacienteAtual;
    $('seletor-avatar').textContent = p ? iniciais(p.nome) : '?';
    $('seletor-avatar').className = 'avatar' + (p ? '' : ' sem-paciente');
    $('seletor-nome').textContent = p ? p.nome : 'Selecionar paciente';
    $('seletor-nivel').textContent = p ? (NIVEIS[p.permissao] || '') : (pacientes.length + (pacientes.length === 1 ? ' disponível' : ' disponíveis'));
  }

  // ---------- dados do paciente

  var MEMBROS = {
    perna_direita: 'Perna direita',
    perna_esquerda: 'Perna esquerda',
    braco_direito: 'Braço direito',
    braco_esquerdo: 'Braço esquerdo',
    cabeca_pescoco: 'Cabeça e pescoço',
    torax: 'Tórax',
    abdomen: 'Abdômen',
    genital_feminino: 'Região genital',
    genital_masculino: 'Região genital'
  };
  // A ordem das páginas do app, de cima para baixo do corpo.
  var ORDEM_MEMBROS = ['cabeca_pescoco', 'torax', 'braco_direito', 'braco_esquerdo', 'abdomen', 'genital_feminino', 'genital_masculino', 'perna_direita', 'perna_esquerda'];

  var METODOS = { fita: 'Fita', fotos: 'Fotos', '3d': '3D' };

  // Vêm como intensidade: nenhum, leve, moderado ou forte.
  var INTENSIDADES = { peso: 'Sensação de peso', inchaco: 'Inchaço', dorAoToque: 'Dor ao toque' };
  var SINAIS = {
    roxos: 'Roxos', afundaAoApertar: 'Afunda ao apertar', peleEndurecida: 'Pele endurecida',
    fissuras: 'Fissuras', micose: 'Micose', micoseUnha: 'Micose na unha', feridas: 'Feridas',
    linforreia: 'Linforreia', febre: 'Febre', vermelhidao: 'Vermelhidão', calorNoMembro: 'Calor no membro'
  };

  var PONTOS = { pe: 'Pé', tornozelo: 'Tornozelo', mao: 'Mão', punho: 'Punho' };

  // O nome curto do app: "Axilar", "8 D".
  function rotuloDoPonto(codigo) {
    var doApp = window.LymphaDesenho && window.LymphaDesenho.rotulo(codigo);
    if (doApp) return doApp;
    if (PONTOS[codigo]) return PONTOS[codigo];
    var cm = /^(\d+)cm$/.exec(codigo);
    if (cm) return cm[1] + ' cm';
    var texto = codigo.replace(/_/g, ' ');
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  // Sem `registradoPor`, o dado é do próprio paciente.
  function quemRegistrou(item) {
    var quem = item.registradoPor && item.registradoPor.nome ? item.registradoPor.nome : 'Paciente';
    if (item.atualizadoPor && item.atualizadoPor.nome) quem += ' · corrigido por ' + item.atualizadoPor.nome;
    return quem;
  }

  function sintomasDoDia(i) {
    var lista = [];
    Object.keys(INTENSIDADES).forEach(function (k) {
      if (i[k] && i[k] !== 'nenhum') lista.push(INTENSIDADES[k] + ': ' + i[k]);
    });
    Object.keys(SINAIS).forEach(function (k) {
      if (i[k] === true) lista.push(SINAIS[k]);
    });
    return lista;
  }

  function caminhoDoPaciente(fim) {
    return '/api/v1/pro/pacientes/' + pacienteAtual.id + '/' + fim;
  }

  function desenharPaciente(rota) {
    var p = pacienteAtual;
    $('paciente-avatar').textContent = iniciais(p.nome);
    $('paciente-nome').textContent = p.nome;
    $('paciente-sub').textContent = 'Seu acesso: ' + (NIVEIS[p.permissao] || '');
    aviso('aviso-paciente', '');

    var acao = $('paciente-acao');
    var acoesNovas = {
      perimetria: ['Nova medição', novaPerimetria],
      peso: ['Novo peso', novoPeso],
      consultas: ['Marcar consulta', function () { janelaDeConsulta(null); }],
      sessoes: ['Registrar sessão', function () { janelaDeSessao(null); }],
      malhas: ['Nova malha', function () { janelaDeMalha(null); }]
    };
    var podeNovo = podeInserir(p.permissao) && !!acoesNovas[rota];
    acao.hidden = !podeNovo;
    if (podeNovo) {
      acao.textContent = '';
      acao.appendChild(icone('mais'));
      acao.appendChild(document.createTextNode(acoesNovas[rota][0]));
      acao.onclick = acoesNovas[rota][1];
    }

    var alvo = $('conteudo-paciente');
    alvo.textContent = '';
    alvo.appendChild(el('div', 'bloco carregando', 'Carregando...'));

    var meu = desenho;
    if (rota === 'resumo') {
      Promise.all([
        comSessao('GET', caminhoDoPaciente('pesagens')),
        comSessao('GET', caminhoDoPaciente('perimetrias')),
        comSessao('GET', caminhoDoPaciente('sintomas'))
      ]).then(function (rs) {
        if (meu !== desenho) return;
        var falha = rs.filter(function (r) { return !r.ok; })[0];
        if (falha) return falhouAoLer(falha);
        alvo.textContent = '';
        desenharResumo(alvo, rs[0].dados.pesagens || [], rs[1].dados.perimetrias || [], rs[2].dados.sintomas || []);
      });
      return;
    }

    if (rota === 'quadro' || rota === 'consultas') {
      comSessao('GET', caminhoDoPaciente(rota)).then(function (r) {
        if (meu !== desenho) return;
        if (!r.ok) return falhouAoLer(r);
        alvo.textContent = '';
        if (rota === 'quadro') desenharQuadro(alvo, r.dados.quadro || {});
        else desenharConsultas(alvo, r.dados.consultas || []);
      });
      return;
    }

    if (rota === 'sessoes' || rota === 'malhas') {
      // O quadro só marca as regiões no formulário; sem ele, a tela funciona igual.
      Promise.all([
        rota === 'sessoes' ? comSessao('GET', caminhoDoPaciente('sessoes')) : null,
        comSessao('GET', caminhoDoPaciente('malhas')),
        comSessao('GET', caminhoDoPaciente('quadro'))
      ]).then(function (rs) {
        if (meu !== desenho) return;
        var principal = rota === 'sessoes' ? rs[0] : rs[1];
        if (!principal.ok) return falhouAoLer(principal);
        alvo.textContent = '';
        meuCadastroId = principal.dados.euId || null;
        malhasDoPaciente = rs[1].ok ? rs[1].dados.malhas || [] : [];
        regioesDoQuadro = rs[2].ok ? regioesDasCondicoes(rs[2].dados.quadro) : null;
        if (rota === 'sessoes') {
          sessoesDoPaciente = rs[0].dados.sessoes || [];
          sessoesVisiveis = 20;
          desenharSessoes(alvo, sessoesDoPaciente);
        } else {
          desenharMalhas(alvo, malhasDoPaciente);
        }
      });
      return;
    }

    var fim = { perimetria: 'perimetrias', peso: 'pesagens', sintomas: 'sintomas' }[rota];
    // A perimetria também lê o quadro, para mostrar quais regiões estão nele.
    // Se o quadro falhar, as medidas aparecem do mesmo jeito, só sem a marca.
    Promise.all([
      comSessao('GET', caminhoDoPaciente(fim)),
      rota === 'perimetria' ? comSessao('GET', caminhoDoPaciente('quadro')) : null
    ]).then(function (rs) {
      var r = rs[0];
      if (meu !== desenho) return;
      if (!r.ok) return falhouAoLer(r);
      alvo.textContent = '';
      var itens = r.dados[fim] || [];
      if (rota === 'perimetria') {
        ladosAfetados = r.dados.ladosAfetados || {};
        regioesDoQuadro = rs[1] && rs[1].ok ? regioesDasCondicoes(rs[1].dados.quadro) : null;
      }
      if (rota === 'perimetria') desenharPerimetria(alvo, itens);
      if (rota === 'peso') desenharPeso(alvo, itens);
      if (rota === 'sintomas') desenharSintomas(alvo, itens);
    });
  }

  // ---------- quadro clínico

  var REGIOES = {
    cabeca_pescoco: 'Cabeça e pescoço', torax: 'Tórax', braco_direito: 'Braço direito',
    braco_esquerdo: 'Braço esquerdo', abdomen: 'Abdômen', genital: 'Região genital',
    perna_direita: 'Perna direita', perna_esquerda: 'Perna esquerda',
    pernas: 'As duas pernas', bracos: 'Os dois braços'
  };
  var DIAGNOSTICOS = { linfedema: 'Linfedema', lipedema: 'Lipedema' };
  var ORIGENS = { primario: 'Primário', secundario: 'Secundário' };
  var CAUSAS = {
    cirurgia: 'Cirurgia', linfonodos: 'Retirada de linfonodos', radioterapia: 'Radioterapia',
    cancer: 'Tratamento de câncer', erisipela: 'Erisipelas de repetição', trauma: 'Trauma ou acidente',
    venosa: 'Problema venoso', obesidade: 'Obesidade', outra: 'Outra'
  };
  var ROMANOS = ['0', 'I', 'II', 'III', 'IV', 'V'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  function mesAno(codigo) {
    var p = String(codigo || '').split('-');
    return p.length === 2 ? MESES[Number(p[1]) - 1] + ' de ' + p[0] : '';
  }

  function textoDoEstagio(e) {
    if (!e) return '';
    var partes = [];
    if (e.isl !== undefined && e.isl !== null) partes.push('ISL ' + ROMANOS[e.isl]);
    if (e.tipoDeLipedema) partes.push('Tipo ' + ROMANOS[e.tipoDeLipedema]);
    if (e.estagioDeLipedema) partes.push('Estágio ' + e.estagioDeLipedema);
    return partes.join(' · ');
  }

  function chipsDeRegioes(regioes) {
    var c = el('div', 'chips-regioes');
    (regioes || []).forEach(function (r) { c.appendChild(el('span', 'chip-regiao', REGIOES[r] || r)); });
    return c;
  }

  function fatos(lista) {
    var d = el('dl', 'fatos');
    lista.forEach(function (x) {
      if (!x[1]) return;
      var linha = el('div');
      linha.appendChild(el('dt', '', x[0]));
      linha.appendChild(el('dd', '', x[1]));
      d.appendChild(linha);
    });
    return d;
  }

  function desenharQuadro(alvo, quadro) {
    var condicoes = quadro.condicoes || [], erisipelas = quadro.erisipelas || [];
    var altera = podeAtualizar(pacienteAtual.permissao);
    var insere = podeInserir(pacienteAtual.permissao);
    regioesDoQuadro = regioesDasCondicoes(quadro);
    if (!condicoes.length && !erisipelas.length && !insere) {
      var vazio = el('div', 'bloco');
      vazio.appendChild(blocoVazio('quadro', 'Quadro ainda não preenchido', 'O paciente registra o diagnóstico e as erisipelas no app.'));
      alvo.appendChild(vazio);
      return;
    }
    if (!condicoes.length) {
      var semDiagnostico = el('div', 'bloco');
      semDiagnostico.appendChild(blocoVazio('quadro', 'Nenhum diagnóstico registrado', 'O paciente registra o diagnóstico no app.'));
      alvo.appendChild(semDiagnostico);
    }

    var grade = el('div', 'grade-quadro');
    condicoes.forEach(function (c) {
      var corpo = el('div');
      corpo.appendChild(chipsDeRegioes(c.regioes));
      var causa = c.causa === 'outra' && c.causaDetalhe ? c.causaDetalhe : CAUSAS[c.causa];
      var estagio = textoDoEstagio(c.estagio);
      corpo.appendChild(fatos([
        ['Desde', mesAno(c.desde)],
        ['Origem', ORIGENS[c.origem]],
        ['Causa', causa],
        ['Estágio informado', estagio],
        ['Informado em', c.estagioInformadoEm ? dataBr(c.estagioInformadoEm) : ''],
        ['Alterado por', c.atualizadoPor ? c.atualizadoPor.nome : '']
      ]));
      if (c.observacao) corpo.appendChild(el('p', 'nota-quadro', c.observacao));
      var titulo = (c.diagnosticos || []).map(function (d) { return DIAGNOSTICOS[d] || d; }).join(' e ');
      var bloco = cartao(titulo, '', corpo);
      if (altera) bloco.querySelector('.cartao-topo').appendChild(botaoAlterar('Alterar ' + titulo, function () { janelaDaCondicao(c); }));
      grade.appendChild(bloco);
    });
    alvo.appendChild(grade);

    var ordenadas = erisipelas.slice().sort(function (a, b) { return String(b.quando).localeCompare(String(a.quando)); });
    var blocoErisipelas = cartao('Erisipelas', ordenadas.length === 1 ? '1 episódio' : ordenadas.length + ' episódios',
      ordenadas.length
        ? tabela([{ titulo: 'Quando', classe: 'fixa' }, { titulo: 'Onde' }, { titulo: 'Internação' }, { titulo: 'Observação' }, { titulo: 'Registrado por', classe: 'quem' }]
              .concat(altera ? [{ titulo: '', classe: 'acao' }] : []),
            ordenadas.map(function (e) {
              var linha = [mesAno(e.quando), (e.regioes || []).map(function (r) { return REGIOES[r] || r; }).join(', ') || '—', e.internou ? 'Sim' : 'Não', e.observacao || '—', quemRegistrou(e)];
              if (altera) linha.push(botaoAlterar('Alterar o episódio de ' + mesAno(e.quando), function () { janelaDaErisipela(e); }));
              return linha;
            }))
        : blocoVazio('quadro', 'Nenhum episódio registrado'),
      !!ordenadas.length);
    if (insere) {
      var topoErisipelas = blocoErisipelas.querySelector('.cartao-topo');
      var acoesErisipelas = el('div', 'cartao-acoes');
      acoesErisipelas.appendChild(topoErisipelas.querySelector('small'));
      var adicionar = el('button', 'link-acao', '+ Adicionar erisipela');
      adicionar.type = 'button';
      adicionar.addEventListener('click', function () { janelaDaErisipela(null); });
      acoesErisipelas.appendChild(adicionar);
      topoErisipelas.appendChild(acoesErisipelas);
    }
    alvo.appendChild(blocoErisipelas);
    alvo.appendChild(el('p', 'kpi-nota', altera
      ? 'O paciente vê no app quem fez a última alteração.'
      : 'Este paciente não liberou a alteração dos dados dele.'));
  }

  // Os mesmos cartões do app: um por parte do corpo, e braços e pernas perguntam o lado.
  var regioesDoQuadro = [];
  var REGIOES_NA_ORDEM = ['cabeca_pescoco', 'torax', 'braco_direito', 'braco_esquerdo', 'abdomen', 'genital', 'perna_direita', 'perna_esquerda'];
  var GRUPOS_DE_REGIAO = [
    { nome: 'Cabeça e pescoço', regioes: ['cabeca_pescoco'] },
    { nome: 'Tórax', regioes: ['torax'] },
    {
      nome: 'Braços', regioes: ['braco_direito', 'braco_esquerdo'],
      pergunta: 'Em qual braço?', soDireito: 'Só no braço direito', soEsquerdo: 'Só no braço esquerdo', osDois: 'Nos dois braços',
      resumoDireito: 'Só o direito', resumoEsquerdo: 'Só o esquerdo', resumoDosDois: 'Os dois', desmarcar: 'Não tem nos braços'
    },
    { nome: 'Abdômen', regioes: ['abdomen'] },
    { nome: 'Região genital', regioes: ['genital'] },
    {
      nome: 'Pernas', regioes: ['perna_direita', 'perna_esquerda'],
      pergunta: 'Em qual perna?', soDireito: 'Só na perna direita', soEsquerdo: 'Só na perna esquerda', osDois: 'Nas duas pernas',
      resumoDireito: 'Só a direita', resumoEsquerdo: 'Só a esquerda', resumoDosDois: 'As duas', desmarcar: 'Não tem nas pernas'
    }
  ];

  var EXPLICACAO_DA_ORIGEM = {
    primario: 'De nascença, devido a uma má-formação do sistema linfático. Pode se manifestar na infância, na adolescência ou na fase adulta.',
    secundario: 'Consequência de algum fator que afetou o sistema linfático (cirurgias, radioterapia, infecções recorrentes, traumas ou queimaduras).'
  };

  // O bonequinho do app, de frente: o lado direito dele fica à esquerda do desenho.
  function bonecoDeRegiao(destaque, forte) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-1 -1 42 62');
    svg.setAttribute('aria-hidden', 'true');
    var cheia = forte ? '#5B6BD6' : '#B9AEE6';
    function cor(r) { return destaque.indexOf(r) >= 0 ? cheia : '#EFEAFB'; }
    function borda(r) { return destaque.indexOf(r) >= 0 ? cheia : '#B3AACF'; }
    function forma(nome, atributos) {
      var n = document.createElementNS(NS, nome);
      Object.keys(atributos).forEach(function (k) { n.setAttribute(k, atributos[k]); });
      svg.appendChild(n);
    }
    function membro(x1, y1, x2, y2, largura, r) {
      var linha = { x1: x1, y1: y1, x2: x2, y2: y2, 'stroke-linecap': 'round' };
      forma('line', Object.assign({ stroke: borda(r), 'stroke-width': largura + 1.6 }, linha));
      forma('line', Object.assign({ stroke: cor(r), 'stroke-width': largura }, linha));
    }
    function peca(nome, atributos, r) {
      forma(nome, Object.assign({ fill: cor(r), stroke: borda(r), 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, atributos));
    }
    [[-1, 'braco_direito', 'perna_direita'], [1, 'braco_esquerdo', 'perna_esquerda']].forEach(function (x) {
      membro(20 + 9.5 * x[0], 17.5, 20 + 13 * x[0], 36.5, 4.2, x[1]);
      membro(20 + 4.5 * x[0], 43.5, 20 + 4.2 * x[0], 57.5, 5.4, x[2]);
    });
    peca('polygon', { points: '12.4,36 27.6,36 27,41 20,44 13,41' }, 'genital');
    peca('polygon', { points: '12,27 28,27 27.6,36 12.4,36' }, 'abdomen');
    peca('path', { d: 'M11 27V19.2Q11 15.2 15 15.2H25Q29 15.2 29 19.2V27Z' }, 'torax');
    peca('rect', { x: 18, y: 11, width: 4, height: 4.4 }, 'cabeca_pescoco');
    peca('circle', { cx: 20, cy: 6.2, r: 5 }, 'cabeca_pescoco');
    return svg;
  }

  function resumoDoLado(grupo, escolhidas) {
    if (!grupo.pergunta || !escolhidas.length) return '';
    if (escolhidas.length === 2) return grupo.resumoDosDois;
    return escolhidas[0] === grupo.regioes[0] ? grupo.resumoDireito : grupo.resumoEsquerdo;
  }

  // A folha do app que pergunta o lado. Fica por cima da janela do formulário.
  function perguntarLado(grupo, atuais, aoEscolher) {
    var folha = el('dialog', 'janela folha-lado');
    folha.setAttribute('aria-label', grupo.pergunta);
    var corpo = el('div', 'folha-corpo');
    corpo.appendChild(el('h2', '', grupo.pergunta));
    corpo.appendChild(el('p', 'ajuda-campo', 'O boneco está de frente para você: o lado direito dele fica à sua esquerda.'));

    function escolher(lista) { aoEscolher(lista); folha.close(); }

    [[[grupo.regioes[0]], grupo.soDireito], [[grupo.regioes[1]], grupo.soEsquerdo], [grupo.regioes, grupo.osDois]].forEach(function (x) {
      var marcada = atuais.length === x[0].length && x[0].every(function (r) { return atuais.indexOf(r) >= 0; });
      var b = el('button', 'opcao-lado' + (marcada ? ' marcada' : ''));
      b.type = 'button';
      b.setAttribute('aria-pressed', marcada ? 'true' : 'false');
      b.appendChild(bonecoDeRegiao(x[0], true));
      b.appendChild(el('span', '', x[1]));
      b.appendChild(el('i', 'marca-redonda'));
      b.addEventListener('click', function () { escolher(x[0]); });
      corpo.appendChild(b);
    });
    corpo.appendChild(el('p', 'ajuda-campo', 'Mesmo que seja de um lado só, medir o outro também ajuda a equipe a comparar.'));

    if (atuais.length) {
      var tirar = el('button', 'link-acao tirar-lado', grupo.desmarcar);
      tirar.type = 'button';
      tirar.addEventListener('click', function () { escolher([]); });
      corpo.appendChild(tirar);
    }
    var voltar = el('button', 'link-acao', 'Voltar');
    voltar.type = 'button';
    voltar.addEventListener('click', function () { folha.close(); });
    corpo.appendChild(voltar);

    folha.appendChild(corpo);
    folha.addEventListener('click', function (ev) { if (ev.target === folha) folha.close(); });
    folha.addEventListener('close', function () { folha.remove(); });
    $('janela').parentNode.appendChild(folha);
    folha.showModal();
  }

  // `noDiagnostico` só informa, como no app: um ponto no cartão, sem marcar nada.
  function campoDeRegioes(titulo, ajuda, marcados, noDiagnostico) {
    var escolhidas = regioesSeparadas(marcados);
    var campo = el('div', 'campo-regioes');
    campo.setAttribute('role', 'group');
    campo.setAttribute('aria-label', titulo);
    campo.appendChild(el('span', 'titulo-campo', titulo));
    if (ajuda) campo.appendChild(el('p', 'ajuda-campo', ajuda));
    var grade = el('div', 'grade-regioes');
    campo.appendChild(grade);

    function trocarGrupo(grupo, novas) {
      escolhidas = escolhidas.filter(function (r) { return grupo.regioes.indexOf(r) < 0; }).concat(novas);
      desenhar();
    }

    function desenhar() {
      grade.textContent = '';
      GRUPOS_DE_REGIAO.forEach(function (grupo) {
        var doGrupo = grupo.regioes.filter(function (r) { return escolhidas.indexOf(r) >= 0; });
        var marcada = doGrupo.length > 0;
        var lado = resumoDoLado(grupo, doGrupo);
        var temDiagnostico = (noDiagnostico || []).some(function (r) { return grupo.regioes.indexOf(r) >= 0; });
        var b = el('button', 'cartao-regiao' + (marcada ? ' marcada' : ''));
        b.type = 'button';
        b.setAttribute('aria-pressed', marcada ? 'true' : 'false');
        b.setAttribute('aria-label', grupo.nome + (lado ? ': ' + lado : '') + (temDiagnostico ? ': no diagnóstico' : ''));
        b.appendChild(bonecoDeRegiao(marcada ? doGrupo : grupo.regioes, marcada));
        b.appendChild(el('b', '', grupo.nome));
        b.appendChild(el('small', '', lado || ' '));
        if (temDiagnostico) b.appendChild(el('i', 'ponto-diagnostico'));
        if (marcada) b.appendChild(el('i', 'marca-regiao'));
        b.addEventListener('click', function () {
          if (grupo.pergunta) perguntarLado(grupo, doGrupo, function (novas) { trocarGrupo(grupo, novas); });
          else trocarGrupo(grupo, marcada ? [] : grupo.regioes);
        });
        grade.appendChild(b);
      });
    }
    desenhar();
    return { no: campo, valores: function () { return escolhidas.slice(); } };
  }

  // Uma opção com título e explicação, como no app. Tocar de novo limpa: é opcional.
  function escolhaExplicada(titulo, opcoes, atual, aoMudar) {
    var valor = atual || '';
    var campo = el('div', 'campo-explicado');
    campo.setAttribute('role', 'group');
    campo.setAttribute('aria-label', titulo);
    campo.appendChild(el('span', 'titulo-campo', titulo));
    var botoes = opcoes.map(function (x) {
      var b = el('button', 'opcao-explicada');
      b.type = 'button';
      b.appendChild(el('i', 'radio-opcao'));
      var textos = el('span');
      textos.appendChild(el('b', '', x[1]));
      textos.appendChild(el('small', '', x[2]));
      b.appendChild(textos);
      b.addEventListener('click', function () {
        valor = valor === x[0] ? '' : x[0];
        pintar();
        aoMudar();
      });
      campo.appendChild(b);
      return { no: b, codigo: x[0] };
    });
    function pintar() {
      botoes.forEach(function (x) {
        x.no.classList.toggle('marcada', x.codigo === valor);
        x.no.setAttribute('aria-pressed', x.codigo === valor ? 'true' : 'false');
      });
    }
    pintar();
    return { no: campo, valor: function () { return valor; } };
  }

  function botaoAlterar(descricao, aoClicar) {
    var b = el('button', 'link-acao', 'Alterar');
    b.type = 'button';
    b.setAttribute('aria-label', descricao);
    b.addEventListener('click', aoClicar);
    return b;
  }

  // Registros antigos guardam "as duas pernas" num código só.
  function regioesSeparadas(regioes) {
    var saida = [];
    (regioes || []).forEach(function (r) {
      if (r === 'pernas') saida.push('perna_direita', 'perna_esquerda');
      else if (r === 'bracos') saida.push('braco_direito', 'braco_esquerdo');
      else saida.push(r);
    });
    return saida;
  }

  function regioesDasCondicoes(quadro) {
    var todas = regioesSeparadas(((quadro && quadro.condicoes) || []).reduce(function (t, c) { return t.concat(c.regioes || []); }, []));
    return REGIOES_NA_ORDEM.filter(function (r) { return todas.indexOf(r) >= 0; });
  }

  // O quadro tem uma região genital só; a perimetria separa por sexo.
  function regiaoDoMembro(membro) { return /^genital/.test(membro) ? 'genital' : membro; }
  function membroNoQuadro(membro) { return (regioesDoQuadro || []).indexOf(regiaoDoMembro(membro)) >= 0; }

  function faixaDoQuadro(itens) {
    var faixa = el('div', 'faixa-quadro');
    faixa.appendChild(el('span', 'faixa-quadro-titulo', 'No quadro do paciente'));
    if (!regioesDoQuadro.length) {
      faixa.appendChild(el('span', 'faixa-quadro-vazia', 'Nenhuma região registrada'));
      return faixa;
    }
    regioesDoQuadro.forEach(function (r) {
      var medida = itens.some(function (i) { return regiaoDoMembro(i.membro) === r; });
      var chip = el('span', 'chip-regiao' + (medida ? '' : ' sem-medida'), REGIOES[r]);
      if (!medida) chip.appendChild(el('small', '', ' · sem medição'));
      faixa.appendChild(chip);
    });
    return faixa;
  }

  function grupoDeMarcas(titulo, opcoes, marcados, aoMudar) {
    var grupo = el('fieldset', 'grupo-marcas');
    grupo.appendChild(el('legend', '', titulo));
    var lista = el('div', 'marcas');
    var entradas = opcoes.map(function (x) {
      var rotulo = el('label', 'marca');
      var i = el('input');
      i.type = 'checkbox';
      i.value = x[0];
      i.checked = marcados.indexOf(x[0]) >= 0;
      if (aoMudar) i.addEventListener('change', aoMudar);
      rotulo.appendChild(i);
      rotulo.appendChild(el('span', '', x[1]));
      lista.appendChild(rotulo);
      return i;
    });
    grupo.appendChild(lista);
    return {
      no: grupo,
      valores: function () { return entradas.filter(function (i) { return i.checked; }).map(function (i) { return i.value; }); }
    };
  }

  function escolhaDe(opcoes, atual, aoMudar) {
    var s = el('select');
    var nada = el('option', '', 'Não informado');
    nada.value = '';
    s.appendChild(nada);
    opcoes.forEach(function (x) {
      var o = el('option', '', x[1]);
      o.value = String(x[0]);
      if (atual !== undefined && atual !== null && String(atual) === String(x[0])) o.selected = true;
      s.appendChild(o);
    });
    if (aoMudar) s.addEventListener('change', aoMudar);
    return s;
  }

  function paresDe(mapa) { return Object.keys(mapa).map(function (k) { return [k, mapa[k]]; }); }

  function entradaDeMes(inicial) {
    var m = el('input');
    m.type = 'month';
    m.value = inicial || '';
    m.max = hojeIso().slice(0, 7);
    return m;
  }

  function exibir(no, sim) { no.style.display = sim ? '' : 'none'; }

  function janelaDaCondicao(c) {
    var estagio = c.estagio || {};
    var diagnosticos = grupoDeMarcas('Diagnóstico', paresDe(DIAGNOSTICOS), c.diagnosticos || [], ajustar);
    var regioes = campoDeRegioes('Onde tem', 'Marque as regiões onde este diagnóstico se aplica.', c.regioes);
    var desde = entradaDeMes(c.desde);

    var origem = escolhaExplicada('Origem (opcional)', Object.keys(ORIGENS).map(function (k) {
      return [k, ORIGENS[k], EXPLICACAO_DA_ORIGEM[k]];
    }), c.origem, ajustar);
    var causa = escolhaDe(paresDe(CAUSAS), c.causa, ajustar);
    var detalhe = el('input'); detalhe.maxLength = 500; detalhe.value = c.causaDetalhe || '';
    var campoCausa = rotulado('Causa', causa);
    var campoDetalhe = rotulado('Qual foi a causa', detalhe);
    var blocoOrigem = el('div', 'bloco-origem');
    blocoOrigem.appendChild(origem.no);
    blocoOrigem.appendChild(campoCausa);
    blocoOrigem.appendChild(campoDetalhe);

    var isl = escolhaDe([0, 1, 2, 3].map(function (n) { return [n, 'ISL ' + ROMANOS[n]]; }), estagio.isl, ajustar);
    var tipo = escolhaDe([1, 2, 3, 4, 5].map(function (n) { return [n, 'Tipo ' + ROMANOS[n]]; }), estagio.tipoDeLipedema, ajustar);
    var grau = escolhaDe([1, 2, 3, 4].map(function (n) { return [n, 'Estágio ' + n]; }), estagio.estagioDeLipedema, ajustar);
    var campoIsl = rotulado('Estágio do linfedema', isl);
    var campoTipo = rotulado('Tipo de lipedema', tipo);
    var campoGrau = rotulado('Estágio do lipedema', grau);
    var linhaEstagio = el('div', 'duas');
    linhaEstagio.appendChild(campoTipo);
    linhaEstagio.appendChild(campoGrau);

    var informado = entradaDeData(c.estagioInformadoEm ? String(c.estagioInformadoEm).slice(0, 10) : '');
    var campoInformado = rotulado('Estágio informado em', informado);
    var observacao = el('textarea'); observacao.rows = 2; observacao.value = c.observacao || '';

    function temLinfedema() { return diagnosticos.valores().indexOf('linfedema') >= 0; }
    function temLipedema() { return diagnosticos.valores().indexOf('lipedema') >= 0; }
    function secundario() { return temLinfedema() && origem.valor() === 'secundario'; }
    function causaOutra() { return secundario() && causa.value === 'outra'; }

    function estagioEscolhido() {
      var e = {};
      if (temLinfedema() && isl.value !== '') e.isl = Number(isl.value);
      if (temLipedema() && tipo.value !== '') e.tipoDeLipedema = Number(tipo.value);
      if (temLipedema() && grau.value !== '') e.estagioDeLipedema = Number(grau.value);
      return Object.keys(e).length ? e : null;
    }

    // Só aparece o que vale para o diagnóstico marcado, como no app.
    function ajustar() {
      exibir(blocoOrigem, temLinfedema());
      exibir(campoCausa, secundario());
      exibir(campoDetalhe, causaOutra());
      exibir(campoIsl, temLinfedema());
      exibir(linhaEstagio, temLipedema());
      exibir(campoInformado, !!estagioEscolhido());
    }

    abrirJanela('Alterar quadro', 'Salvar alteração',
      [diagnosticos.no, regioes.no, rotulado('Desde quando', desde), blocoOrigem, campoIsl, linhaEstagio, campoInformado, rotulado('Observação', observacao)],
      function () {
        var escolhidos = diagnosticos.valores(), onde = regioes.valores();
        if (!escolhidos.length) return 'Marque ao menos um diagnóstico.';
        if (!onde.length) return 'Marque ao menos uma região do corpo.';
        if (causaOutra() && !detalhe.value.trim()) return 'Descreva a outra causa.';
        var e = estagioEscolhido();
        return comSessao('PUT', caminhoDoPaciente('quadro/condicoes/' + c.id), {
          diagnosticos: escolhidos,
          regioes: onde,
          desde: desde.value || null,
          origem: temLinfedema() ? origem.valor() || null : null,
          causa: secundario() ? causa.value || null : null,
          causaDetalhe: causaOutra() ? detalhe.value.trim() : null,
          estagio: e,
          estagioInformadoEm: e ? informado.value || null : null,
          observacao: observacao.value.trim() || null
        });
      });
    ajustar();
  }

  // Sem `e`, é um episódio novo.
  function janelaDaErisipela(e) {
    var quando = entradaDeMes(e ? e.quando : '');
    var regioes = campoDeRegioes('Onde foi (opcional)', '', e ? e.regioes : [], regioesDoQuadro);
    var internou = grupoDeMarcas('Internação', [['sim', 'Precisou internar']], e && e.internou ? ['sim'] : []);
    var observacao = el('textarea'); observacao.rows = 2; observacao.value = (e && e.observacao) || '';

    abrirJanela(e ? 'Alterar erisipela' : 'Adicionar erisipela', e ? 'Salvar alteração' : 'Adicionar erisipela',
      [rotulado('Quando foi', quando), regioes.no, internou.no, rotulado('Observação', observacao)],
      function () {
        if (!quando.value) return 'Informe o mês e o ano do episódio.';
        var corpo = {
          quando: quando.value,
          regioes: regioes.valores(),
          internou: internou.valores().length > 0,
          observacao: observacao.value.trim() || null
        };
        return e
          ? comSessao('PUT', caminhoDoPaciente('quadro/erisipelas/' + e.id), corpo)
          : comSessao('POST', caminhoDoPaciente('quadro/erisipelas'), corpo);
      });
  }

  // ---------- consultas

  var DURACOES = [15, 30, 45, 60, 90, 120];
  var agendaDoPaciente = [];

  function doisDigitos(n) { return (n < 10 ? '0' : '') + n; }
  function diaLocal(d) { return d.getFullYear() + '-' + doisDigitos(d.getMonth() + 1) + '-' + doisDigitos(d.getDate()); }
  function horaLocal(d) { return doisDigitos(d.getHours()) + ':' + doisDigitos(d.getMinutes()); }
  function fimDe(c) { return new Date(new Date(c.inicioEm).getTime() + (c.duracaoMin || 60) * 60000); }
  function faixaDeHora(c) { return horaLocal(new Date(c.inicioEm)) + ' – ' + horaLocal(fimDe(c)); }

  function cartaoDeConsulta(c, jaFoi) {
    var inicio = new Date(c.inicioEm);
    var linha = el('li', 'consulta' + (c.minha ? ' minha' : '') + (jaFoi ? ' passada' : ''));

    var quando = el('div', 'consulta-quando');
    quando.appendChild(el('b', '', doisDigitos(inicio.getDate())));
    quando.appendChild(el('span', '', MESES[inicio.getMonth()].slice(0, 3) + ' ' + inicio.getFullYear()));
    linha.appendChild(quando);

    var meio = el('div', 'consulta-meio');
    var topo = el('div', 'consulta-topo');
    topo.appendChild(el('b', '', faixaDeHora(c) + (c.duracaoMin ? '' : ' (estimado)')));
    topo.appendChild(el('span', c.minha ? 'selo-consulta sua' : 'selo-consulta', c.minha ? 'Sua consulta' : 'Horário ocupado'));
    meio.appendChild(topo);
    meio.appendChild(el('span', 'consulta-quem', c.minha
      ? (c.modalidade === 'online' ? 'Online' : 'Presencial') + (c.onde ? ' · ' + c.onde : '')
      : (c.profissional || 'Profissional fora da equipe') + (c.especialidade ? ' · ' + c.especialidade : '')));
    if (c.motivo) meio.appendChild(el('span', 'consulta-motivo', c.motivo));
    if (c.observacao) meio.appendChild(el('span', 'consulta-quem', c.observacao));
    if (c.minha) {
      var autor = c.atualizadoPor ? 'Remarcada por ' + c.atualizadoPor.nome : c.registradoPor ? 'Marcada por ' + c.registradoPor.nome : 'Marcada pelo paciente';
      meio.appendChild(el('span', 'consulta-autor', autor));
    }
    linha.appendChild(meio);

    if (c.minha && !jaFoi && podeAtualizar(pacienteAtual.permissao)) {
      var alterar = el('button', 'link-acao', 'Alterar');
      alterar.type = 'button';
      alterar.setAttribute('aria-label', 'Alterar a consulta de ' + inicio.toLocaleDateString('pt-BR'));
      alterar.addEventListener('click', function () { janelaDeConsulta(c); });
      linha.appendChild(alterar);
    }
    return linha;
  }

  function listaDeConsultas(itens, jaFoi) {
    var l = el('ul', 'lista-consultas');
    itens.forEach(function (c) { l.appendChild(cartaoDeConsulta(c, jaFoi)); });
    return l;
  }

  function desenharConsultas(alvo, itens) {
    agendaDoPaciente = itens;
    var agora = Date.now();
    var proximas = itens.filter(function (c) { return fimDe(c).getTime() >= agora; })
      .sort(function (a, b) { return new Date(a.inicioEm) - new Date(b.inicioEm); });
    var anteriores = itens.filter(function (c) { return fimDe(c).getTime() < agora; })
      .sort(function (a, b) { return new Date(b.inicioEm) - new Date(a.inicioEm); });

    alvo.appendChild(cartao('Próximas consultas', proximas.length === 1 ? '1 marcada' : proximas.length + ' marcadas',
      proximas.length
        ? listaDeConsultas(proximas, false)
        : blocoVazio('agenda', 'Nenhuma consulta marcada', podeInserir(pacienteAtual.permissao) ? 'Use "Marcar consulta" para o retorno ou a próxima consulta.' : '')));
    if (anteriores.length) alvo.appendChild(cartao('Consultas anteriores', String(anteriores.length), listaDeConsultas(anteriores.slice(0, 20), true)));
    alvo.appendChild(el('p', 'kpi-nota', 'Você vê o horário de todas as consultas. Os detalhes das de outros profissionais ficam reservados.'));
  }

  // A consulta que bate com o horário pedido, se houver.
  function choqueNaAgenda(inicio, duracaoMin, propria) {
    var fim = inicio.getTime() + duracaoMin * 60000;
    return agendaDoPaciente.filter(function (c) {
      if (propria && c.id === propria.id) return false;
      return inicio.getTime() < fimDe(c).getTime() && new Date(c.inicioEm).getTime() < fim;
    })[0] || null;
  }

  function janelaDeConsulta(atual) {
    var inicial = atual ? new Date(atual.inicioEm) : null;
    var dia = el('input'); dia.type = 'date'; dia.min = hojeIso(); dia.value = inicial ? diaLocal(inicial) : '';
    var hora = el('input'); hora.type = 'time'; hora.step = 300; hora.value = inicial ? horaLocal(inicial) : '';
    var linha1 = el('div', 'duas');
    linha1.appendChild(rotulado('Dia', dia));
    linha1.appendChild(rotulado('Horário', hora));

    var duracao = el('select');
    var escolhida = atual && atual.duracaoMin ? atual.duracaoMin : 60;
    DURACOES.concat(DURACOES.indexOf(escolhida) < 0 ? [escolhida] : []).sort(function (a, b) { return a - b; }).forEach(function (m) {
      var o = el('option', '', m + ' minutos'); o.value = m; if (m === escolhida) o.selected = true; duracao.appendChild(o);
    });
    var modalidade = el('select');
    [['presencial', 'Presencial'], ['online', 'Online']].forEach(function (x) {
      var o = el('option', '', x[1]); o.value = x[0]; if (atual && atual.modalidade === x[0]) o.selected = true; modalidade.appendChild(o);
    });
    var linha2 = el('div', 'duas');
    linha2.appendChild(rotulado('Duração', duracao));
    linha2.appendChild(rotulado('Modalidade', modalidade));

    var onde = el('input'); onde.maxLength = 200; onde.placeholder = 'Endereço, sala ou link'; onde.value = (atual && atual.onde) || '';
    var motivo = el('input'); motivo.maxLength = 120; motivo.placeholder = 'Retorno, reavaliação...'; motivo.value = (atual && atual.motivo) || '';
    var observacao = el('textarea'); observacao.rows = 2; observacao.value = (atual && atual.observacao) || '';

    var doDia = el('div', 'agenda-do-dia');

    function instante() {
      if (!dia.value || !hora.value) return null;
      var d = new Date(dia.value + 'T' + hora.value + ':00');
      return isNaN(d.getTime()) ? null : d;
    }

    function atualizar() {
      doDia.textContent = '';
      if (dia.value) {
        var doMesmoDia = agendaDoPaciente.filter(function (c) {
          return diaLocal(new Date(c.inicioEm)) === dia.value && !(atual && c.id === atual.id);
        }).sort(function (a, b) { return new Date(a.inicioEm) - new Date(b.inicioEm); });
        doDia.appendChild(el('b', '', doMesmoDia.length ? 'Já marcado neste dia' : 'Nenhuma outra consulta neste dia'));
        doMesmoDia.forEach(function (c) {
          doDia.appendChild(el('span', '', faixaDeHora(c) + ' · ' + (c.minha ? 'sua consulta' : (c.profissional || 'outro profissional'))));
        });
      }
      var i = instante();
      var choque = i && choqueNaAgenda(i, Number(duracao.value), atual);
      aviso('aviso-janela', choque ? 'Esse horário bate com a consulta das ' + faixaDeHora(choque) + '.' : '', 'erro');
    }
    [dia, hora, duracao].forEach(function (x) { x.addEventListener('change', atualizar); x.addEventListener('input', atualizar); });

    abrirJanela(atual ? 'Alterar consulta' : 'Marcar consulta', atual ? 'Salvar alteração' : 'Marcar consulta',
      [linha1, doDia, linha2, rotulado('Onde', onde), rotulado('Motivo', motivo), rotulado('Observação', observacao)],
      function () {
        var i = instante();
        if (!i) return 'Informe o dia e o horário da consulta.';
        if (i.getTime() <= Date.now()) return 'Escolha uma data e hora que ainda não passaram.';
        var choque = choqueNaAgenda(i, Number(duracao.value), atual);
        if (choque) return 'Esse horário bate com a consulta das ' + faixaDeHora(choque) + '.';
        var corpo = {
          inicioEm: i.toISOString(),
          duracaoMin: Number(duracao.value),
          modalidade: modalidade.value,
          onde: onde.value.trim() || null,
          motivo: motivo.value.trim() || null,
          observacao: observacao.value.trim() || null
        };
        return atual
          ? comSessao('PUT', caminhoDoPaciente('consultas/' + atual.id), corpo)
          : comSessao('POST', caminhoDoPaciente('consultas'), corpo);
      });
    atualizar();
    dia.focus();
  }

  // ---------- sessões de tratamento e malhas

  var TIPOS_DE_SESSAO = [
    ['drenagem', 'Drenagem linfática'], ['massagem', 'Massagem/Terapia Manual'], ['massagem_eletrica', 'Massagem elétrica'],
    ['bandagem', 'Enfaixamento compressivo'], ['velcro', 'Dispositivos de velcro'],
    ['malha', 'Malha de compressão'], ['exercicio', 'Exercício'], ['pressoterapia', 'Pressoterapia'], ['plataforma_vibratoria', 'Plataforma vibratória'],
    ['cuidados_pele', 'Cuidados com a pele'], ['curativo', 'Curativo'], ['cirurgia', 'Cirurgia'],
    ['laser', 'Laser/LED'], ['onda_choque', 'Terapia por Onda de Choque'], ['psicoterapia', 'Psicoterapia'], ['outro', 'Outro']
  ];
  // O mesmo atendimento se marca de uma vez. Ficam de fora os que têm perguntas
  // próprias (exercício, curativo, cirurgia, outro), a psicoterapia e a malha,
  // que é o uso do dia, uma vez por dia, sem lugar nem quem atendeu.
  var SESSOES_JUNTAS = ['drenagem', 'massagem', 'massagem_eletrica', 'bandagem', 'velcro', 'pressoterapia', 'plataforma_vibratoria', 'cuidados_pele', 'laser', 'onda_choque'];
  var COMPRESSAO_DO_ATENDIMENTO = {
    bandagem: ['Enfaixamento: quanto tempo ficou', 'O que conta é quanto tempo a faixa ficou no corpo, e não quanto tempo levou para enfaixar.', 'Diga quanto tempo ficou enfaixado.'],
    velcro: ['Velcro: quanto tempo usou', 'O que conta é quanto tempo o velcro ficou no corpo, e não quanto tempo levou para colocar.', 'Diga quanto tempo usou o velcro.']
  };
  var SESSOES_SEM_DURACAO = ['bandagem', 'velcro', 'malha', 'cuidados_pele', 'curativo'];
  var SESSOES_SEM_REGIAO = ['exercicio', 'psicoterapia'];
  var MODALIDADES = [['natacao', 'Natação'], ['caminhada', 'Caminhada'], ['pilates', 'Pilates'], ['yoga', 'Yoga'], ['musculacao', 'Musculação'], ['bicicleta', 'Bicicleta'], ['outros', 'Outros']];
  var CURATIVOS = [['troca', 'Troca de curativo'], ['limpeza', 'Limpeza da ferida'], ['desbridamento', 'Desbridamento'], ['pomada', 'Pomada ou creme'], ['compressivo', 'Curativo compressivo'], ['outros', 'Outros']];
  var CIRURGIAS = [['lipoaspiracao', 'Lipoaspiração'], ['analv', 'Anastomose linfático-venosa'], ['transplante_linfonodo', 'Transplante de linfonodo'], ['outra', 'Outra']];
  var USOS = [['dia_todo', 'O dia todo', 'Do acordar ao dormir'], ['parte_do_dia', 'Parte do dia', 'Algumas horas'], ['noturno', 'Noturno', 'Só durante a noite'], ['nao_usei', 'Não usou', 'Ficou sem compressão']];
  var LOCAIS = { casa: 'Em casa', clinica: 'Na clínica', hospital: 'No hospital', academia: 'Na academia', ar_livre: 'Ao ar livre' };
  var SENTIMENTOS = [[1, 'Bem pior'], [2, 'Pior'], [3, 'Igual'], [4, 'Melhor'], [5, 'Bem melhor']];
  // Os mesmos ícones do app, com o nome que têm lá.
  var ICONES_DE_SESSAO = {
    drenagem: 'waves_rounded', massagem: 'back_hand_outlined', massagem_eletrica: 'bolt_rounded', bandagem: 'line_style_rounded',
    velcro: 'link_rounded', plataforma_vibratoria: 'vibration_rounded', malha: 'checkroom_rounded',
    exercicio: 'directions_walk_rounded', pressoterapia: 'air_rounded', cuidados_pele: 'spa_outlined', curativo: 'healing_outlined',
    cirurgia: 'local_hospital_outlined', laser: 'flare_rounded', onda_choque: 'graphic_eq_rounded', psicoterapia: 'psychology_outlined', outro: 'more_horiz_rounded'
  };
  var ICONES_DE_MODALIDADE = {
    natacao: 'pool_rounded', caminhada: 'directions_walk_rounded', pilates: 'accessibility_new_rounded', yoga: 'self_improvement_rounded',
    musculacao: 'fitness_center_rounded', bicicleta: 'directions_bike_rounded', outros: 'more_horiz_rounded'
  };
  var ICONES_DE_CURATIVO = {
    troca: 'change_circle_outlined', limpeza: 'clean_hands_outlined', desbridamento: 'content_cut_rounded',
    pomada: 'opacity_rounded', compressivo: 'compress_rounded', outros: 'more_horiz_rounded'
  };
  var ICONES_DE_CIRURGIA = {
    lipoaspiracao: 'content_cut_rounded', analv: 'merge_type_rounded', transplante_linfonodo: 'change_circle_outlined', outra: 'more_horiz_rounded'
  };
  var ICONES_DE_LOCAL = {
    casa: 'home_outlined', clinica: 'medical_services_outlined', hospital: 'local_hospital_outlined',
    academia: 'fitness_center_rounded', ar_livre: 'park_outlined'
  };
  var ICONES_DE_TECELAGEM = { circular: 'all_inclusive_rounded', plana: 'design_services_outlined', velcro: 'link_rounded' };
  var ICONES_DO_USO = { dia_todo: 'wb_sunny_outlined', parte_do_dia: 'schedule_rounded', noturno: 'bedtime_outlined', nao_usei: 'do_not_disturb_on_outlined' };
  var FRACAO_DO_USO = { dia_todo: 1, parte_do_dia: 0.5, noturno: 0.5, nao_usei: 0 };
  var SEM_A_COMPRESSAO = { malha: 'Ficou sem a malha', velcro: 'Ficou sem o velcro', bandagem: 'Ficou sem a faixa' };
  var MINUTOS_COMUNS = [[30, '30 min'], [45, '45 min'], [60, '1 h'], [90, '1h30']];

  // As respostas do tempo de uso de [tipo], com o anel que se enche como no
  // app. O noturno é do enfaixamento e do velcro; a malha não o tem.
  function usosComAnel(tipo) {
    return USOS.filter(function (u) { return u[0] !== 'noturno' || tipo !== 'malha'; }).map(function (u) {
      return [u[0], u[1], u[0] === 'nao_usei' ? SEM_A_COMPRESSAO[tipo] || u[2] : u[2], function (marcada) {
        var anel = el('span', 'anel-uso' + (marcada ? ' marcado' : '') + (u[0] === 'nao_usei' ? ' neutro' : ''));
        anel.style.setProperty('--fracao', FRACAO_DO_USO[u[0]]);
        anel.appendChild(iconeDoApp(marcada ? 'check_rounded' : ICONES_DO_USO[u[0]]));
        return anel;
      }];
    });
  }

  var CARINHAS = {
    1: ['sentiment_very_dissatisfied', '#D1435B'], 2: ['sentiment_dissatisfied', '#E8912D'], 3: ['sentiment_neutral', '#6E7191'],
    4: ['sentiment_satisfied', '#3BA88F'], 5: ['sentiment_very_satisfied', '#3BA88F']
  };

  function iconeDoApp(nome) {
    var estilo = /_outlined$/.test(nome) ? 'contorno' : /_rounded$/.test(nome) ? 'redondo' : 'cheio';
    var i = el('span', 'icone-app ' + estilo, nome.replace(/_(outlined|rounded)$/, ''));
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function comIcones(lista, icones) {
    return lista.map(function (x) {
      return [x[0], x[1], '', function () { return iconeDoApp(icones[x[0]]); }];
    });
  }

  // O lugar, num círculo que se enche quando marcado, como no app.
  function comIconeEmCirculo(lista, icones, comVisto) {
    return lista.map(function (x) {
      return [x[0], x[1], x[2] || '', function (marcada) {
        var c = el('span', 'circulo-icone' + (marcada ? ' marcado' : ''));
        c.appendChild(iconeDoApp(icones[x[0]]));
        if (comVisto && marcada) {
          var visto = iconeDoApp('check_circle_rounded');
          visto.classList.add('visto-circulo');
          c.appendChild(visto);
        }
        return c;
      }];
    });
  }

  function comCarinhas(lista) {
    return lista.map(function (x) {
      return [x[0], x[1], '', function (marcada) {
        var c = el('span', 'carinha' + (marcada ? ' marcada' : ''));
        c.style.setProperty('--cor-carinha', CARINHAS[x[0]][1]);
        c.appendChild(iconeDoApp(CARINHAS[x[0]][0]));
        return c;
      }];
    });
  }

  var PECAS = [
    ['meia_joelho', 'Meia até o joelho'], ['meia_coxa', 'Meia até a coxa'], ['meia_calca', 'Meia-calça'], ['bermuda', 'Bermuda'],
    ['legging', 'Legging'], ['bracadeira', 'Braçadeira'], ['luva', 'Luva de mão'], ['luva_pe', 'Luva de pé'],
    ['colete', 'Colete ou sutiã'], ['mascara', 'Máscara ou mentoneira'], ['outra', 'Outra']
  ];
  var COMPRESSOES = [['15_20', '15–20', 'suave'], ['18_23', '18–23', 'Antitrombo'], ['20_30', '20–30', 'média'], ['30_40', '30–40', 'alta'], ['40_50', '40–50', 'extra-alta']];
  var COMPRESSOES_ANTIGAS = { ccl1: 'Classe 1 (CCL 1) · 18–21 mmHg', ccl2: 'Classe 2 (CCL 2) · 23–32 mmHg', ccl3: 'Classe 3 (CCL 3) · 34–46 mmHg', ccl4: 'Classe 4 (CCL 4) · 49 mmHg ou mais' };
  var TECELAGENS = [['circular', 'Circular', 'Sem costura'], ['plana', 'Plana', 'Sob medida'], ['velcro', 'Velcro', 'Ajustável']];
  var COBERTURA_DA_PECA = {
    meia_joelho: [[.22, .76, .78, 1]], meia_coxa: [[.22, .58, .78, 1]], meia_calca: [[.22, .47, .78, 1]], bermuda: [[.22, .47, .78, .8]],
    legging: [[.22, .47, .78, .95]], bracadeira: [[0, .19, .22, .52], [.78, .19, 1, .52]], luva: [[0, .5, .22, .62], [.78, .5, 1, .62]],
    luva_pe: [[.22, .9, .5, 1], [.5, .9, .78, 1]], colete: [[.22, .19, .78, .45]], mascara: [[.3, 0, .7, .22]]
  };

  var sessoesDoPaciente = [];
  var malhasDoPaciente = [];
  var meuCadastroId = null;
  var filtroDeSessao = 'todas';
  var sessoesVisiveis = 20;
  var idDoDesenho = 0;

  function rotuloDe(lista, codigo) {
    var achado = lista.filter(function (x) { return x[0] === codigo; })[0];
    return achado ? achado[1] : '';
  }

  function tituloDaSessao(s) {
    var nome = rotuloDe(TIPOS_DE_SESSAO, s.tipo) || 'Sessão';
    var qual = '';
    if (s.tipo === 'exercicio') qual = s.modalidade === 'outros' ? s.tipoDetalhe : rotuloDe(MODALIDADES, s.modalidade);
    if (s.tipo === 'curativo') qual = s.tipoCurativo === 'outros' ? s.tipoDetalhe : rotuloDe(CURATIVOS, s.tipoCurativo);
    if (s.tipo === 'cirurgia') qual = s.tipoCirurgia === 'outra' ? s.tipoDetalhe : rotuloDe(CIRURGIAS, s.tipoCirurgia);
    if (s.tipo === 'outro') return s.tipoDetalhe || nome;
    return qual ? nome + ' · ' + qual : nome;
  }

  function duracaoEmTexto(min) {
    if (!min) return '';
    if (min < 60) return min + ' min';
    return Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + (min % 60) : '');
  }

  function nomesDasRegioes(regioes) {
    return (regioes || []).map(function (r) { return REGIOES[r] || r; }).join(', ');
  }

  function autoria(item, feminino) {
    var fim = feminino ? 'a' : 'o';
    var texto = item.registradoPor && item.registradoPor.nome
      ? 'Registrad' + fim + ' por ' + item.registradoPor.nome
      : 'Registrad' + fim + ' pelo paciente';
    if (item.atualizadoPor && item.atualizadoPor.nome) texto += ' · corrigid' + fim + ' por ' + item.atualizadoPor.nome;
    return texto;
  }

  function blocoDaData(iso) {
    var p = String(iso).slice(0, 10).split('-');
    var b = el('div', 'consulta-quando');
    b.appendChild(el('b', '', p[2]));
    b.appendChild(el('span', '', MESES[Number(p[1]) - 1].slice(0, 3) + ' ' + p[0]));
    return b;
  }

  function linhaDaSessao(s) {
    var li = el('li', 'consulta registro' + (s.uso === 'nao_usei' ? ' passada' : ''));
    li.appendChild(blocoDaData(s.data));
    var meio = el('div', 'consulta-meio');
    var topo = el('div', 'consulta-topo');
    topo.appendChild(el('b', '', tituloDaSessao(s)));
    var sentiu = rotuloDe(SENTIMENTOS, s.comoSeSentiu);
    if (sentiu) topo.appendChild(el('span', 'selo-consulta', sentiu));
    meio.appendChild(topo);
    var uso = rotuloDe(USOS, s.uso);
    var horas = s.periodoHoras ? String(s.periodoHoras).replace('.', ',') + ' h' : '';
    var local = LOCAIS[s.local] ? LOCAIS[s.local] + (s.localNome ? ' · ' + s.localNome : '') : '';
    var quem = s.profissional || (s.sozinho ? 'Sozinho(a)' : '');
    var nomesDeMalha = (s.malhas || []).map(function (id) {
      var m = malhasDoPaciente.filter(function (x) { return x.id === id; })[0];
      return m ? tituloDaMalha(m) : '';
    }).filter(Boolean).join(', ');
    var detalhes = [uso, horas, duracaoEmTexto(s.duracaoMin), local, quem, nomesDasRegioes(s.regioes), nomesDeMalha].filter(Boolean).join(' · ');
    if (detalhes) meio.appendChild(el('span', 'consulta-quem', detalhes));
    if (s.observacao) meio.appendChild(el('span', 'consulta-motivo', s.observacao));
    meio.appendChild(el('span', 'consulta-autor', autoria(s, true)));
    li.appendChild(meio);
    if (podeAtualizar(pacienteAtual.permissao)) {
      li.appendChild(botaoAlterar('Alterar ' + tituloDaSessao(s) + ' de ' + dataBr(s.data), function () { janelaDeSessao(s); }));
    }
    return li;
  }

  function desenharSessoes(alvo, itens) {
    if (!itens.length) {
      var vazio = el('div', 'bloco');
      vazio.appendChild(blocoVazio('sessao', 'Nenhuma sessão registrada', podeInserir(pacienteAtual.permissao) ? 'Use "Registrar sessão" para lançar o atendimento.' : ''));
      alvo.appendChild(vazio);
      return;
    }
    var presentes = TIPOS_DE_SESSAO.filter(function (t) { return itens.some(function (s) { return s.tipo === t[0]; }); });
    if (filtroDeSessao !== 'todas' && !presentes.some(function (t) { return t[0] === filtroDeSessao; })) filtroDeSessao = 'todas';

    // Só os tipos que o paciente já registrou, cada um com o ícone do app e
    // quantos registros tem.
    var filtros = el('div', 'filtros-sessao');
    filtros.setAttribute('role', 'group');
    filtros.setAttribute('aria-label', 'Filtrar sessões');
    [['todas', 'Todas']].concat(presentes).forEach(function (t) {
      var quantos = t[0] === 'todas' ? itens.length : itens.filter(function (s) { return s.tipo === t[0]; }).length;
      var b = el('button', 'chip-sessao');
      b.type = 'button';
      b.setAttribute('aria-pressed', t[0] === filtroDeSessao ? 'true' : 'false');
      var circulo = el('span', 'chip-icone');
      circulo.appendChild(iconeDoApp(t[0] === 'todas' ? 'apps_rounded' : ICONES_DE_SESSAO[t[0]]));
      b.appendChild(circulo);
      b.appendChild(el('span', 'chip-nome', t[1]));
      b.appendChild(el('span', 'chip-conta', String(quantos)));
      b.addEventListener('click', function () {
        filtroDeSessao = t[0];
        sessoesVisiveis = 20;
        alvo.textContent = '';
        desenharSessoes(alvo, itens);
      });
      filtros.appendChild(b);
    });
    alvo.appendChild(filtros);

    var doFiltro = itens.filter(function (s) { return filtroDeSessao === 'todas' || s.tipo === filtroDeSessao; });
    var lista = el('ul', 'lista-consultas');
    doFiltro.slice(0, sessoesVisiveis).forEach(function (s) { lista.appendChild(linhaDaSessao(s)); });
    var corpo = el('div');
    corpo.appendChild(lista);
    if (doFiltro.length > sessoesVisiveis) {
      var mais = el('button', 'link-acao ver-mais', 'Ver mais sessões');
      mais.type = 'button';
      mais.addEventListener('click', function () {
        sessoesVisiveis += 20;
        alvo.textContent = '';
        desenharSessoes(alvo, itens);
      });
      corpo.appendChild(mais);
    }
    alvo.appendChild(cartao('Sessões de tratamento', doFiltro.length === 1 ? '1 registro' : doFiltro.length + ' registros', corpo));
  }

  // Grupo de opções em peças. Tocar de novo limpa, salvo quando é obrigatório.
  function escolhaEmPecas(titulo, opcoes, atual, aoMudar, classe, obrigatoria) {
    var valor = atual === undefined || atual === null ? '' : String(atual);
    var campo = el('div', 'campo-pecas');
    campo.setAttribute('role', 'group');
    campo.setAttribute('aria-label', titulo);
    campo.appendChild(el('span', 'titulo-campo', titulo));
    var grade = el('div', 'grade-pecas ' + (classe || ''));
    campo.appendChild(grade);
    var botoes = [];

    function pintar() {
      botoes.forEach(function (x) {
        var marcada = x.codigo === valor;
        x.no.classList.toggle('marcada', marcada);
        x.no.setAttribute('aria-pressed', marcada ? 'true' : 'false');
        if (x.desenho) {
          x.lugar.textContent = '';
          x.lugar.appendChild(x.desenho(marcada));
        }
      });
    }

    function montar(lista) {
      grade.textContent = '';
      botoes = lista.map(function (x) {
        var codigo = String(x[0]);
        var b = el('button', 'peca-escolha');
        b.type = 'button';
        var lugar = null;
        if (x[3]) { lugar = el('span', 'peca-desenho'); b.appendChild(lugar); }
        b.appendChild(el('b', '', x[1]));
        if (x[2]) b.appendChild(el('small', '', x[2]));
        b.addEventListener('click', function () {
          valor = valor === codigo && !obrigatoria ? '' : codigo;
          pintar();
          if (aoMudar) aoMudar();
        });
        grade.appendChild(b);
        return { no: b, codigo: codigo, desenho: x[3], lugar: lugar };
      });
      if (!botoes.some(function (x) { return x.codigo === valor; })) valor = '';
      pintar();
    }
    montar(opcoes);

    return {
      no: campo,
      valor: function () { return valor; },
      limpar: function () { valor = ''; pintar(); },
      trocarOpcoes: montar
    };
  }

  function barrasDaCompressao(nivel, total) {
    return function (marcada) {
      var b = el('span', 'barras-compressao' + (marcada ? ' marcada' : ''));
      for (var i = 1; i <= total; i++) {
        var barra = el('i', i <= nivel ? 'acesa' : '');
        barra.style.height = (6 + i * 3.5) + 'px';
        b.appendChild(barra);
      }
      return b;
    };
  }

  // O corpo do app, de frente, com a parte que a peça cobre pintada.
  function desenhoDaPeca(codigo, marcada) {
    if (codigo === 'outra') return el('span', 'peca-outra', '?');
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 66 100');
    svg.setAttribute('aria-hidden', 'true');
    var id = 'corpo-peca-' + (++idDoDesenho);

    function no(nome, atributos, pai) {
      var n = document.createElementNS(NS, nome);
      Object.keys(atributos).forEach(function (k) { n.setAttribute(k, atributos[k]); });
      (pai || svg).appendChild(n);
      return n;
    }
    function corpo(pai, cor) {
      var g = no('g', { fill: cor }, pai);
      no('ellipse', { cx: 33, cy: 8.5, rx: 11.2, ry: 8.5 }, g);
      no('rect', { x: 27.7, y: 15, width: 10.6, height: 6 }, g);
      [[.23, .19, .77, .56, .14], [.03, .2, .2, .52, .08], [.8, .2, .97, .52, .08], [.24, .52, .49, .98, .1], [.51, .52, .76, .98, .1]].forEach(function (r) {
        no('rect', { x: r[0] * 66, y: r[1] * 100, width: (r[2] - r[0]) * 66, height: (r[3] - r[1]) * 100, rx: r[4] * 66 }, g);
      });
      no('ellipse', { cx: 7.6, cy: 55.5, rx: 6.3, ry: 5.5 }, g);
      no('ellipse', { cx: 58.4, cy: 55.5, rx: 6.3, ry: 5.5 }, g);
      return g;
    }

    corpo(svg, marcada ? 'rgba(91,107,214,.2)' : '#E7E3EF');
    var defs = no('defs', {});
    var recorte = no('clipPath', { id: id }, defs);
    (COBERTURA_DA_PECA[codigo] || []).forEach(function (r) {
      no('rect', { x: r[0] * 66, y: r[1] * 100, width: (r[2] - r[0]) * 66, height: (r[3] - r[1]) * 100 }, recorte);
    });
    var coberta = no('g', { 'clip-path': 'url(#' + id + ')' });
    corpo(coberta, marcada ? '#5B6BD6' : '#9AA4E6');
    return svg;
  }

  function selecaoDeProfissional(item, opcoesFixas, padrao) {
    var s = el('select');
    var opcoes = opcoesFixas.slice();
    if (meuCadastroId) opcoes.push([meuCadastroId, 'Você' + (conta && conta.nome ? ' (' + conta.nome + ')' : '')]);
    if (item && item.profissional && item.profissionalId !== meuCadastroId) opcoes.push([item.profissionalId, item.profissional]);
    opcoes.forEach(function (x) {
      var o = el('option', '', x[1]);
      o.value = x[0];
      s.appendChild(o);
    });
    s.value = padrao;
    if (s.selectedIndex < 0) s.value = '';
    return s;
  }

  function janelaDeSessao(s) {
    var tipo = s ? s.tipo : 'drenagem';
    var juntos = [];
    // Dois grupos, cada um com um subtítulo discreto: os do atendimento, que
    // se marcam juntos, e os que se registram um por vez.
    var campoTipo = el('div', 'campo-pecas');
    campoTipo.setAttribute('role', 'group');
    campoTipo.setAttribute('aria-label', 'O que foi feito');
    campoTipo.appendChild(el('span', 'titulo-campo', 'O que foi feito'));
    function grupoDeTipos(classe, nomeDoIcone, titulo, selo) {
      var grupo = el('div', 'grupo-tipos ' + classe);
      var cabeca = el('div', 'cabeca-grupo');
      var circulo = el('span', 'icone-grupo');
      circulo.appendChild(iconeDoApp(nomeDoIcone));
      cabeca.appendChild(circulo);
      cabeca.appendChild(el('b', '', titulo));
      var pilula = el('span', 'selo-grupo', selo);
      cabeca.appendChild(pilula);
      grupo.appendChild(cabeca);
      var grade = el('div', 'grade-pecas colunas-3');
      grupo.appendChild(grade);
      campoTipo.appendChild(grupo);
      return { grade: grade, selo: pilula };
    }
    var grupoJuntos = grupoDeTipos('juntos', 'checklist_rounded', 'No mesmo atendimento', 'pode marcar vários');
    var grupoSozinhos = grupoDeTipos('sozinhos', 'radio_button_checked_rounded', 'Um de cada vez', 'registro separado');
    var gradeJuntos = grupoJuntos.grade;
    var gradeSozinhos = grupoSozinhos.grade;

    var botoesDeTipo = TIPOS_DE_SESSAO.map(function (t) {
      var b = el('button', 'peca-escolha');
      b.type = 'button';
      var desenhoDoTipo = el('span', 'peca-desenho');
      desenhoDoTipo.appendChild(iconeDoApp(ICONES_DE_SESSAO[t[0]]));
      b.appendChild(desenhoDoTipo);
      b.appendChild(el('b', '', t[1]));
      b.addEventListener('click', function () { tocarTipo(t[0]); });
      if (SESSOES_JUNTAS.indexOf(t[0]) >= 0) {
        var visto = iconeDoApp('check_circle_rounded');
        visto.classList.add('visto-canto');
        b.appendChild(visto);
        gradeJuntos.appendChild(b);
      } else {
        gradeSozinhos.appendChild(b);
      }
      return { no: b, codigo: t[0] };
    });

    var detalhe = el('input'); detalhe.maxLength = 120; detalhe.value = (s && s.tipoDetalhe) || '';
    var campoDetalhe = rotulado('O que foi feito', detalhe);
    var modalidade = escolhaEmPecas('Qual exercício (opcional)', comIcones(MODALIDADES, ICONES_DE_MODALIDADE), s && s.modalidade, ajustar, 'colunas-3');
    var curativo = escolhaEmPecas('O que foi feito no curativo (opcional)', comIcones(CURATIVOS, ICONES_DE_CURATIVO), s && s.tipoCurativo, ajustar, 'colunas-3');
    var cirurgia = escolhaEmPecas('Qual cirurgia (opcional)', comIcones(CIRURGIAS, ICONES_DE_CIRURGIA), s && s.tipoCirurgia, ajustar, 'colunas-2');
    var data = entradaDeData(s ? s.data : hojeIso());

    var padraoQuem = s ? (s.sozinho ? 'sozinho' : s.profissionalId || '') : meuCadastroId || '';
    var comQuem = selecaoDeProfissional(s, [['', 'Não informar'], ['sozinho', 'O paciente fez sozinho(a)']], padraoQuem);
    var campoQuem = rotulado('Com quem (opcional)', comQuem);

    var uso = escolhaEmPecas('Quanto tempo usou a malha', usosComAnel('malha'), s && s.tipo === 'malha' ? s.uso : null, ajustar, 'colunas-3 tempo-de-uso', true);
    var ajudaUso = el('p', 'ajuda-campo');
    var emUso = (malhasDoPaciente || []).filter(function (m) { return !m.aposentadaEm || (s && (s.malhas || []).indexOf(m.id) >= 0); });
    var marcadasDeMalha = s ? (s.malhas || []) : (emUso.length === 1 ? [emUso[0].id] : []);
    var qualMalha = grupoDeMarcas('Qual malha (opcional)', emUso.map(function (m) { return [m.id, tituloDaMalha(m)]; }), marcadasDeMalha);

    var usosDaCompressao = {};
    var caixaUsos = el('div', 'usos-compressao');
    var duracoes = {};
    var tituloDuracoes = el('span', 'titulo-campo', 'Quanto tempo (opcional)');
    var ajudaDuracoes = el('p', 'ajuda-campo', 'Toque num tempo só se quiser registrar. Tocar de novo desmarca.');
    var caixaDuracoes = el('div', 'duracoes');
    var blocoDuracoes = el('div', 'campo-duracoes');
    blocoDuracoes.appendChild(tituloDuracoes);
    blocoDuracoes.appendChild(ajudaDuracoes);
    blocoDuracoes.appendChild(caixaDuracoes);
    var periodo = entradaDecimal('periodo', s && s.periodoHoras ? s.periodoHoras : undefined, '8');
    var campoPeriodo = rotulado('Período (horas, opcional)', periodo);
    var local = escolhaEmPecas('Onde (opcional)', locaisDoTipo(tipo), s && s.local, ajustar, 'colunas-4');
    var localNome = el('input'); localNome.maxLength = 80; localNome.value = (s && s.localNome) || '';
    var campoLocalNome = rotulado('Qual hospital ou clínica (opcional)', localNome);
    var regioes = campoDeRegioes('Regiões atendidas (opcional)', '', s ? s.regioes : [], regioesDoQuadro || []);
    var sentiu = escolhaEmPecas('Como o paciente se sentiu depois (opcional)', comCarinhas(SENTIMENTOS), s && s.comoSeSentiu, null, 'colunas-5 escala-sentir');
    var observacao = el('textarea'); observacao.rows = 2; observacao.value = (s && s.observacao) || '';

    function locaisDoTipo(t) {
      var codigos = t === 'cirurgia' ? ['clinica', 'hospital'] : t === 'exercicio' ? ['casa', 'clinica', 'academia', 'ar_livre'] : ['casa', 'clinica'];
      return comIconeEmCirculo(codigos.map(function (c) { return [c, LOCAIS[c]]; }), ICONES_DE_LOCAL);
    }
    function marcados() { return [tipo].concat(juntos); }
    function comDuracao(t) { return SESSOES_SEM_DURACAO.indexOf(t) < 0; }
    function comUso() { return tipo === 'malha'; }
    function compressoesMarcadas() { return marcados().filter(function (t) { return COMPRESSAO_DO_ATENDIMENTO[t]; }); }
    function usoDe(t) { return t === 'malha' ? uso.valor() : usosDaCompressao[t] ? usosDaCompressao[t].valor() : null; }

    function desenharUsos() {
      var lista = compressoesMarcadas();
      Object.keys(usosDaCompressao).forEach(function (t) { if (lista.indexOf(t) < 0) delete usosDaCompressao[t]; });
      caixaUsos.textContent = '';
      lista.forEach(function (t) {
        if (!usosDaCompressao[t]) {
          usosDaCompressao[t] = escolhaEmPecas(COMPRESSAO_DO_ATENDIMENTO[t][0], usosComAnel(t), s && s.tipo === t ? s.uso : null, null, 'colunas-4 tempo-de-uso', true);
        }
        caixaUsos.appendChild(usosDaCompressao[t].no);
        caixaUsos.appendChild(el('p', 'ajuda-campo', COMPRESSAO_DO_ATENDIMENTO[t][1]));
      });
    }
    function precisaDetalhe() {
      return tipo === 'outro' || (tipo === 'exercicio' && modalidade.valor() === 'outros') ||
        (tipo === 'curativo' && curativo.valor() === 'outros') || (tipo === 'cirurgia' && cirurgia.valor() === 'outra');
    }
    function pedeNomeDoLocal() { return tipo === 'cirurgia' && !!local.valor(); }

    function tocarTipo(tocado) {
      var junta = !s && SESSOES_JUNTAS.indexOf(tocado) >= 0 && SESSOES_JUNTAS.indexOf(tipo) >= 0;
      if (junta) {
        if (tocado === tipo) {
          if (!juntos.length) return;
          tipo = juntos.shift();
        } else if (juntos.indexOf(tocado) >= 0) {
          juntos.splice(juntos.indexOf(tocado), 1);
        } else {
          juntos.push(tocado);
        }
      } else if (tocado !== tipo) {
        tipo = tocado;
        juntos = [];
        detalhe.value = '';
        modalidade.limpar();
        curativo.limpar();
        cirurgia.limpar();
        uso.limpar();
        usosDaCompressao = {};
        periodo.value = '';
        localNome.value = '';
        local.trocarOpcoes(locaisDoTipo(tipo));
        uso.trocarOpcoes(usosComAnel('malha'));
      }
      ajustar();
    }

    // Uma linha por tratamento, com os atalhos do app (30 min, 45 min, 1 h,
    // 1h30) e "Outra" para digitar. Nada marcado é tempo não informado.
    function desenharDuracoes() {
      var lista = marcados().filter(comDuracao);
      Object.keys(duracoes).forEach(function (t) { if (lista.indexOf(t) < 0) delete duracoes[t]; });
      caixaDuracoes.textContent = '';
      exibir(blocoDuracoes, lista.length > 0);
      lista.forEach(function (t) {
        if (!duracoes[t]) {
          var d = el('input');
          d.type = 'number'; d.min = 1; d.max = 600; d.step = 1; d.placeholder = 'minutos';
          d.setAttribute('aria-label', 'Minutos de ' + rotuloDe(TIPOS_DE_SESSAO, t));
          var inicial = s && s.tipo === t && s.duracaoMin ? s.duracaoMin : null;
          if (inicial) d.value = inicial;
          duracoes[t] = { campo: d, livre: !!inicial && !MINUTOS_COMUNS.some(function (m) { return m[0] === inicial; }) };
        }
        caixaDuracoes.appendChild(linhaDeDuracao(t, duracoes[t]));
      });
    }

    function linhaDeDuracao(t, estado) {
      var linha = el('div', 'linha-duracao');
      var nome = el('div', 'linha-duracao-nome');
      var circulo = el('span', 'circulo-icone pequeno');
      circulo.appendChild(iconeDoApp(ICONES_DE_SESSAO[t]));
      nome.appendChild(circulo);
      nome.appendChild(el('b', '', rotuloDe(TIPOS_DE_SESSAO, t)));
      linha.appendChild(nome);

      var pilulas = el('div', 'pilulas-duracao');
      function pilula(rotulo, marcada, tocar) {
        var p = el('button', 'pilula' + (marcada ? ' marcada' : ''), rotulo);
        p.type = 'button';
        p.setAttribute('aria-pressed', marcada ? 'true' : 'false');
        p.addEventListener('click', tocar);
        pilulas.appendChild(p);
      }
      MINUTOS_COMUNS.forEach(function (m) {
        var marcada = !estado.livre && estado.campo.value === String(m[0]);
        pilula(m[1], marcada, function () {
          estado.livre = false;
          estado.campo.value = marcada ? '' : String(m[0]);
          desenharDuracoes();
        });
      });
      pilula('Outra', estado.livre, function () {
        estado.livre = !estado.livre;
        estado.campo.value = '';
        desenharDuracoes();
        if (estado.livre) estado.campo.focus();
      });
      linha.appendChild(pilulas);
      if (estado.livre) {
        var livre = el('div', 'minutos-livres');
        livre.appendChild(estado.campo);
        livre.appendChild(el('span', '', 'min'));
        linha.appendChild(livre);
      }
      return linha;
    }

    function ajustar() {
      botoesDeTipo.forEach(function (x) {
        var marcado = marcados().indexOf(x.codigo) >= 0;
        x.no.classList.toggle('marcada', marcado);
        x.no.setAttribute('aria-pressed', marcado ? 'true' : 'false');
      });
      // Na alteração é uma sessão só: a nota de marcar vários não vale.
      var quantos = marcados().filter(function (t) { return SESSOES_JUNTAS.indexOf(t) >= 0; }).length;
      // O selo conta os marcados; cada um vira uma sessão ao registrar.
      exibir(grupoJuntos.selo, !s);
      grupoJuntos.selo.textContent = quantos > 1 ? quantos + ' marcados' : 'pode marcar vários';
      grupoJuntos.selo.classList.toggle('ativo', quantos > 1);
      grupoJuntos.selo.title = quantos > 1 ? 'Cada um fica registrado como uma sessão' : '';
      exibir(modalidade.no, tipo === 'exercicio');
      exibir(curativo.no, tipo === 'curativo');
      exibir(cirurgia.no, tipo === 'cirurgia');
      exibir(campoDetalhe, precisaDetalhe());
      exibir(campoQuem, tipo !== 'malha');
      exibir(uso.no, comUso());
      exibir(ajudaUso, comUso());
      ajudaUso.textContent = 'A malha é o uso do dia inteiro, e não uma sessão: um registro por dia.';
      exibir(qualMalha.no, tipo === 'malha' && uso.valor() !== 'nao_usei' && !!uso.valor() && emUso.length > 0);
      exibir(campoPeriodo, marcados().indexOf('bandagem') >= 0);
      exibir(local.no, tipo !== 'malha');
      exibir(campoLocalNome, pedeNomeDoLocal());
      exibir(regioes.no, SESSOES_SEM_REGIAO.indexOf(tipo) < 0);
      desenharUsos();
      desenharDuracoes();
    }

    function corpoDe(t, horas) {
      var quem = comQuem.value;
      var bruto = duracoes[t] ? duracoes[t].campo.value.trim() : '';
      return {
        data: data.value,
        tipo: t,
        tipoDetalhe: precisaDetalhe() ? detalhe.value.trim() : null,
        modalidade: t === 'exercicio' ? modalidade.valor() || null : null,
        tipoCurativo: t === 'curativo' ? curativo.valor() || null : null,
        tipoCirurgia: t === 'cirurgia' ? cirurgia.valor() || null : null,
        duracaoMin: comDuracao(t) && bruto ? Number(bruto) : null,
        uso: t === 'malha' || COMPRESSAO_DO_ATENDIMENTO[t] ? usoDe(t) : null,
        periodoHoras: t === 'bandagem' ? horas : null,
        malhas: t === 'malha' && uso.valor() !== 'nao_usei'
          ? (emUso.length || !s ? qualMalha.valores() : (s.malhas || []))
          : [],
        local: t !== 'malha' ? local.valor() || null : null,
        localNome: pedeNomeDoLocal() ? localNome.value.trim() || null : null,
        profissionalId: t !== 'malha' && quem && quem !== 'sozinho' ? quem : null,
        sozinho: t !== 'malha' && quem === 'sozinho',
        regioes: SESSOES_SEM_REGIAO.indexOf(t) < 0 ? regioes.valores() : (s && s.tipo === t ? s.regioes || [] : []),
        comoSeSentiu: sentiu.valor() ? Number(sentiu.valor()) : null,
        observacao: observacao.value.trim() || null
      };
    }

    abrirJanela(s ? 'Alterar sessão' : 'Registrar sessão', s ? 'Salvar alteração' : 'Registrar',
      [campoTipo, campoDetalhe, modalidade.no, curativo.no, cirurgia.no, rotulado('Quando foi', data), campoQuem, uso.no, ajudaUso,
        qualMalha.no, caixaUsos, blocoDuracoes, campoPeriodo, local.no, campoLocalNome, regioes.no, sentiu.no, rotulado('Observação (opcional)', observacao)],
      function () {
        if (!data.value) return 'Informe o dia da sessão.';
        if (precisaDetalhe() && !detalhe.value.trim()) return 'Diga o que foi feito.';
        if (comUso() && !uso.valor()) return 'Diga quanto tempo usou a malha.';
        var semUso = compressoesMarcadas().filter(function (t) { return !usoDe(t); })[0];
        if (semUso) return COMPRESSAO_DO_ATENDIMENTO[semUso][2];
        var lista = marcados();
        for (var i = 0; i < lista.length; i++) {
          var bruto = duracoes[lista[i]] ? duracoes[lista[i]].campo.value.trim() : '';
          var minutos = Number(bruto);
          if (bruto && (minutos < 1 || minutos > 600 || minutos !== Math.round(minutos))) return 'Confira a duração: entre 1 e 600 minutos.';
        }
        var horas = null;
        if (lista.indexOf('bandagem') >= 0 && periodo.value.trim()) {
          horas = lerNumero(periodo.value);
          if (horas === null || horas < .5 || horas > 24 || horas * 2 !== Math.round(horas * 2)) return 'Informe as horas de 0,5 a 24, de meia em meia hora.';
        }
        if (s) return comSessao('PUT', caminhoDoPaciente('sessoes/' + s.id), corpoDe(tipo, horas));

        // Um registro por tipo. Se um falhar, os já gravados saem da marcação.
        var restantes = lista.slice();
        function proxima() {
          if (!restantes.length) return { ok: true };
          return comSessao('POST', caminhoDoPaciente('sessoes'), corpoDe(restantes[0], horas)).then(function (r) {
            if (!r.ok) {
              tipo = restantes[0];
              juntos = restantes.slice(1);
              ajustar();
              return r;
            }
            restantes.shift();
            return proxima();
          });
        }
        return Promise.resolve(proxima());
      });
    ajustar();
  }

  function isoDe(d) { return d.getFullYear() + '-' + doisDigitos(d.getMonth() + 1) + '-' + doisDigitos(d.getDate()); }

  function somarMeses(iso, meses) {
    var p = iso.split('-').map(Number);
    var ultimoDia = new Date(p[0], p[1] - 1 + meses + 1, 0).getDate();
    return isoDe(new Date(p[0], p[1] - 1 + meses, Math.min(p[2], ultimoDia)));
  }

  function menosDias(iso, dias) {
    var p = iso.split('-').map(Number);
    return isoDe(new Date(p[0], p[1] - 1, p[2] - dias));
  }

  function textoDasRegioes(regioes) {
    var r = regioesSeparadas(regioes), partes = [];
    function par(a, b, dois) {
      var temA = r.indexOf(a) >= 0, temB = r.indexOf(b) >= 0;
      if (temA && temB) partes.push(dois);
      else if (temA) partes.push(REGIOES[a]);
      else if (temB) partes.push(REGIOES[b]);
    }
    if (r.indexOf('cabeca_pescoco') >= 0) partes.push(REGIOES.cabeca_pescoco);
    if (r.indexOf('torax') >= 0) partes.push(REGIOES.torax);
    par('braco_direito', 'braco_esquerdo', 'Os dois braços');
    if (r.indexOf('abdomen') >= 0) partes.push(REGIOES.abdomen);
    if (r.indexOf('genital') >= 0) partes.push(REGIOES.genital);
    par('perna_direita', 'perna_esquerda', 'As duas pernas');
    return partes.join(', ');
  }

  function tituloDaMalha(m) {
    var nome = m.peca === 'outra' ? m.pecaDetalhe || 'Outra' : rotuloDe(PECAS, m.peca) || 'Malha';
    var onde = textoDasRegioes(m.regioes);
    return onde ? nome + ' · ' + onde : nome;
  }

  function compressaoEmTexto(codigo) {
    if (COMPRESSOES_ANTIGAS[codigo]) return COMPRESSOES_ANTIGAS[codigo];
    var c = COMPRESSOES.filter(function (x) { return x[0] === codigo; })[0];
    return c ? c[1] + ' mmHg (' + c[2] + ')' : '';
  }

  function linhaDaMalha(m) {
    var hoje = hojeIso();
    var aguardando = !m.compradaEm && !m.aposentadaEm;
    var troca = m.compradaEm ? somarMeses(m.compradaEm, m.trocarEmMeses || 6) : '';
    var vencida = !aguardando && !m.aposentadaEm && hoje >= troca;
    var medirJa = !aguardando && !m.aposentadaEm && !vencida && hoje >= menosDias(troca, 14);
    var li = el('li', 'consulta registro' + (m.aposentadaEm ? ' passada' : '') + (vencida ? ' vencida' : ''));
    var desenho = el('span', 'malha-desenho');
    desenho.appendChild(desenhoDaPeca(m.peca, !m.aposentadaEm));
    li.appendChild(desenho);

    var meio = el('div', 'consulta-meio');
    meio.appendChild(el('b', '', tituloDaMalha(m)));
    var marca = [m.marca, m.modelo].filter(Boolean).join(' ');
    var detalhes = [compressaoEmTexto(m.compressao), rotuloDe(TECELAGENS, m.tecelagem), m.tamanho ? 'tam. ' + m.tamanho : '', marca,
      m.profissional ? 'Prescrita por ' + m.profissional : '', m.compradaEm ? 'desde ' + dataBr(m.compradaEm) : ''].filter(Boolean).join(' · ');
    meio.appendChild(el('span', 'consulta-quem', detalhes));
    var situacao = m.aposentadaEm ? 'Fora de uso desde ' + dataBr(m.aposentadaEm)
      : aguardando ? 'Prescrita, aguardando compra · a troca conta a partir da compra, que o paciente informa no app'
        : vencida ? 'Passou do prazo de troca em ' + dataBr(troca)
          : 'Trocar em ' + dataBr(troca) + (medirJa ? ' · medir antes de comprar a próxima' : '');
    meio.appendChild(el('span', 'situacao-malha' + (vencida ? ' erro' : medirJa ? ' atencao' : aguardando ? ' aguardando' : ''), situacao));
    if (m.observacao) meio.appendChild(el('span', 'consulta-motivo', m.observacao));
    meio.appendChild(el('span', 'consulta-autor', autoria(m, true)));
    li.appendChild(meio);
    if (podeAtualizar(pacienteAtual.permissao)) {
      li.appendChild(botaoAlterar('Alterar ' + tituloDaMalha(m), function () { janelaDeMalha(m); }));
    }
    return li;
  }

  function desenharMalhas(alvo, itens) {
    if (!itens.length) {
      var vazio = el('div', 'bloco');
      vazio.appendChild(blocoVazio('malha', 'Nenhuma malha cadastrada', podeInserir(pacienteAtual.permissao) ? 'Use "Nova malha" para colocar a malha que o paciente deve usar.' : ''));
      alvo.appendChild(vazio);
      return;
    }
    function lista(grupo) {
      var l = el('ul', 'lista-consultas');
      grupo.forEach(function (m) { l.appendChild(linhaDaMalha(m)); });
      return l;
    }
    var aguardando = itens.filter(function (m) { return !m.aposentadaEm && !m.compradaEm; });
    var emUso = itens.filter(function (m) { return !m.aposentadaEm && m.compradaEm; });
    var fora = itens.filter(function (m) { return m.aposentadaEm; });
    if (aguardando.length) {
      alvo.appendChild(cartao('Aguardando compra', aguardando.length === 1 ? '1 malha' : aguardando.length + ' malhas', lista(aguardando)));
    }
    alvo.appendChild(cartao('Em uso', emUso.length === 1 ? '1 malha' : emUso.length + ' malhas',
      emUso.length ? lista(emUso) : blocoVazio('malha', 'Nenhuma malha em uso')));
    if (fora.length) alvo.appendChild(cartao('Fora de uso', fora.length === 1 ? '1 malha' : fora.length + ' malhas', lista(fora)));
  }

  function janelaDeMalha(m) {
    var peca = escolhaEmPecas('Que peça é', PECAS.map(function (x) {
      return [x[0], x[1], '', function (marcada) { return desenhoDaPeca(x[0], marcada); }];
    }), m && m.peca, ajustar, 'colunas-3 com-desenho', true);
    var detalhe = el('input'); detalhe.maxLength = 120; detalhe.placeholder = 'Tornozeleira, cinta...'; detalhe.value = (m && m.pecaDetalhe) || '';
    var campoDetalhe = rotulado('Qual é a peça', detalhe);
    var regioes = campoDeRegioes('Onde o paciente usa', 'Uma meia-calça pega as duas pernas.', m ? m.regioes : [], regioesDoQuadro || []);

    var opcoesDeCompressao = COMPRESSOES.map(function (x, i) { return [x[0], x[1], x[2], barrasDaCompressao(i + 1, COMPRESSOES.length)]; });
    if (m && COMPRESSOES_ANTIGAS[m.compressao]) opcoesDeCompressao.push([m.compressao, COMPRESSOES_ANTIGAS[m.compressao], 'cadastrada antes']);
    var compressao = escolhaEmPecas('Compressão em mmHg (opcional)', opcoesDeCompressao, m && m.compressao, null, 'colunas-5');
    var tecelagem = escolhaEmPecas('Tecelagem (opcional)', comIconeEmCirculo(TECELAGENS, ICONES_DE_TECELAGEM, true), m && m.tecelagem, null, 'colunas-3 tecelagem');

    var tamanho = el('input'); tamanho.maxLength = 30; tamanho.placeholder = 'M, 3, sob medida...'; tamanho.value = (m && m.tamanho) || '';
    var marca = el('input'); marca.maxLength = 60; marca.value = (m && m.marca) || '';
    var modelo = el('input'); modelo.maxLength = 60; modelo.value = (m && m.modelo) || '';
    var linhaMarca = el('div', 'duas');
    linhaMarca.appendChild(rotulado('Marca (opcional)', marca));
    linhaMarca.appendChild(rotulado('Modelo (opcional)', modelo));

    // Malha nova do portal é receita: o paciente ainda vai comprar, e o prazo
    // de troca só começa quando ele informa a compra no app.
    var situacaoDaCompra = escolhaEmPecas('Situação', [
      ['aguardando', 'Prescrita, aguardando compra', 'o paciente informa a compra no app'],
      ['comprada', 'Já comprada', 'informe desde quando usa']
    ], m && !m.compradaEm ? 'aguardando' : m ? 'comprada' : 'aguardando', ajustar, 'colunas-2', true);
    var inicio = entradaDeData(m && m.compradaEm ? String(m.compradaEm).slice(0, 10) : hojeIso());
    var campoInicio = rotulado('Início do uso', inicio);
    var meses = el('select');
    for (var i = 1; i <= 24; i++) {
      var o = el('option', '', i === 1 ? '1 mês' : i + ' meses');
      o.value = i;
      meses.appendChild(o);
    }
    meses.value = String((m && m.trocarEmMeses) || 6);
    var linhaDatas = el('div', 'duas');
    linhaDatas.appendChild(campoInicio);
    linhaDatas.appendChild(rotulado('Trocar a cada', meses));
    var previa = el('p', 'previa-troca');
    [inicio, meses].forEach(function (x) { x.addEventListener('change', ajustar); x.addEventListener('input', ajustar); });

    var prescritor = selecaoDeProfissional(m, [['', 'Não informado']], m ? m.profissionalId || '' : meuCadastroId || '');
    var saida = entradaDeData(m && m.aposentadaEm ? String(m.aposentadaEm).slice(0, 10) : '');
    var campoSaida = rotulado('Parou de usar em (opcional)', saida);
    var observacao = el('textarea'); observacao.rows = 2; observacao.placeholder = 'Orientações de uso...'; observacao.value = (m && m.observacao) || '';

    function ajustar() {
      exibir(campoDetalhe, peca.valor() === 'outra');
      var comprada = situacaoDaCompra.valor() === 'comprada';
      exibir(campoInicio, comprada);
      exibir(campoSaida, comprada);
      if (!comprada) { previa.textContent = 'A troca será contada a partir do dia em que o paciente informar a compra no app.'; return; }
      if (!inicio.value) { previa.textContent = 'Informe o início do uso para calcular a troca.'; return; }
      var troca = somarMeses(inicio.value, Number(meses.value));
      previa.textContent = 'Troca em ' + dataBr(troca) + '. O app avisa o paciente em ' + dataBr(menosDias(troca, 14)) + ' para medir de novo, e no dia da troca.';
    }

    var campos = [peca.no, campoDetalhe, regioes.no, compressao.no, tecelagem.no, rotulado('Tamanho (opcional)', tamanho), linhaMarca, situacaoDaCompra.no, linhaDatas, previa,
      rotulado('Quem prescreveu (opcional)', prescritor)];
    if (m) campos.push(campoSaida);
    campos.push(rotulado('Observação (opcional)', observacao));

    abrirJanela(m ? 'Alterar malha' : 'Nova malha', m ? 'Salvar alteração' : 'Adicionar malha', campos, function () {
      var qual = peca.valor(), onde = regioes.valores();
      if (!qual) return 'Escolha que peça é a malha.';
      if (qual === 'outra' && detalhe.value.trim().length < 2) return 'Diga que peça é a malha.';
      if (!onde.length) return 'Escolha onde o paciente usa a malha.';
      var comprada = situacaoDaCompra.valor() === 'comprada';
      if (comprada && !inicio.value) return 'Informe o início do uso.';
      if (comprada && saida.value && saida.value < inicio.value) return 'O fim do uso não pode vir antes do início.';
      var corpo = {
        peca: qual,
        pecaDetalhe: qual === 'outra' ? detalhe.value.trim() : null,
        regioes: onde,
        tecelagem: tecelagem.valor() || null,
        compressao: compressao.valor() || null,
        tamanho: tamanho.value.trim() || null,
        marca: marca.value.trim() || null,
        modelo: modelo.value.trim() || null,
        compradaEm: comprada ? inicio.value : null,
        trocarEmMeses: Number(meses.value),
        profissionalId: prescritor.value || null,
        aposentadaEm: m && comprada ? saida.value || null : null,
        observacao: observacao.value.trim() || null
      };
      return m
        ? comSessao('PUT', caminhoDoPaciente('malhas/' + m.id), corpo)
        : comSessao('POST', caminhoDoPaciente('malhas'), corpo);
    });
    ajustar();
  }

  function falhouAoLer(r) {
    $('conteudo-paciente').textContent = '';
    aviso('aviso-paciente', mensagemDe(r), 'erro');
    // 404 aqui é acesso retirado: atualiza a lista e o menu.
    if (r.status === 404) {
      carregarPacientes().then(function () { if (!pacienteAtual) ir('pacientes'); });
    }
  }

  function kpi(nomeIcone, rotulo, valorTexto, unidade, nota) {
    var c = el('div', 'bloco kpi');
    var r = el('span', 'kpi-rotulo');
    r.appendChild(icone(nomeIcone));
    r.appendChild(document.createTextNode(rotulo));
    c.appendChild(r);
    var v = el('span', 'kpi-valor', valorTexto);
    if (unidade) v.appendChild(el('small', '', unidade));
    c.appendChild(v);
    c.appendChild(el('span', 'kpi-nota', nota));
    return c;
  }

  function cartao(titulo, nota, corpo, semPadding) {
    var c = el('div', 'bloco');
    var topo = el('div', 'cartao-topo');
    topo.appendChild(el('h2', '', titulo));
    if (nota) topo.appendChild(el('small', '', nota));
    c.appendChild(topo);
    if (semPadding) { c.appendChild(corpo); return c; }
    var dentro = el('div', 'cartao-corpo');
    dentro.appendChild(corpo);
    c.appendChild(dentro);
    return c;
  }

  function variacaoDoPeso(atual, anterior) {
    if (!anterior) return 'Primeiro registro';
    var d = Math.round((atual.pesoKg - anterior.pesoKg) * 1000) / 1000;
    if (d === 0) return 'Igual a ' + dataBr(anterior.data);
    return (d > 0 ? '+' : '−') + decimal(Math.abs(d)) + ' kg desde ' + dataBr(anterior.data);
  }

  function desenharResumo(alvo, pesagens, perimetrias, sintomas) {
    if (!pesagens.length && !perimetrias.length && !sintomas.length) {
      var c = el('div', 'bloco');
      c.appendChild(blocoVazio('resumo', 'Sem registros ainda', 'Quando houver medições, peso ou sintomas, o resumo aparece aqui.'));
      alvo.appendChild(c);
      return;
    }

    var kpis = el('div', 'grade-kpi');
    var p0 = pesagens[0];
    kpis.appendChild(p0
      ? kpi('peso', 'Peso atual', decimal(p0.pesoKg), 'kg', variacaoDoPeso(p0, pesagens[1]))
      : kpi('peso', 'Peso atual', '—', '', 'Sem registro'));

    var m0 = perimetrias[0];
    if (m0) {
      var doDia = perimetrias.filter(function (m) { return m.data === m0.data; }).length;
      kpis.appendChild(kpi('regua', 'Última perimetria', dataBr(m0.data), '', doDia === 1 ? '1 região medida' : doDia + ' regiões medidas'));
    } else {
      kpis.appendChild(kpi('regua', 'Última perimetria', '—', '', 'Sem registro'));
    }

    var s0 = sintomas[0];
    kpis.appendChild(s0
      ? kpi('sintomas', 'Última dor relatada', String(s0.dor), 'de 10', 'Em ' + dataBr(s0.data))
      : kpi('sintomas', 'Última dor relatada', '—', '', 'Sem registro'));
    alvo.appendChild(kpis);

    var grade = el('div', 'grade-2');
    grade.appendChild(cartao('Evolução do peso', pesagens.length ? pesagens.length + ' registros' : '', pesagens.length > 1
      ? graficoDePeso(pesagens)
      : blocoVazio('peso', 'Poucos registros', 'O gráfico aparece a partir de duas pesagens.')));

    var quadro = el('div');
    if (s0) {
      var lista = sintomasDoDia(s0);
      var chips = el('div', 'chips');
      lista.forEach(function (t) { chips.appendChild(el('span', 'chip', t)); });
      quadro.appendChild(lista.length ? chips : el('p', 'kpi-nota', 'Nenhum sinal marcado neste dia.'));
      if (s0.observacao) {
        var obs = el('p', '', s0.observacao);
        obs.style.marginTop = '12px';
        quadro.appendChild(obs);
      }
    } else {
      quadro.appendChild(blocoVazio('sintomas', 'Sem sintomas registrados'));
    }
    grade.appendChild(cartao('Últimos sintomas', s0 ? dataBr(s0.data) : '', quadro));
    alvo.appendChild(grade);
  }

  // Linha de 2px, grade discreta e a leitura exata na passagem do mouse. As
  // tabelas das abas são a versão acessível dos mesmos números.
  var COR_SERIE_1 = '#5b6bd6', COR_SERIE_2 = '#c94f9b';

  function pontosDoGrafico(itens, valorDe) {
    return itens.map(function (i) {
      return { t: Date.parse(String(i.data).slice(0, 10) + 'T00:00:00Z'), v: valorDe(i), data: i.data };
    }).filter(function (p) { return typeof p.v === 'number'; })
      .sort(function (a, b) { return a.t - b.t; });
  }

  function graficoDePeso(itens) {
    return graficoDeLinhas([{
      nome: 'Peso', cor: COR_SERIE_1,
      pontos: pontosDoGrafico(itens, function (i) { return i.pesoKg; })
    }], 'kg');
  }

  // series: [{ nome, cor, tracejada, pontos: [{ t, v, data }] }]
  function graficoDeLinhas(series, unidade) {
    var todos = [];
    series.forEach(function (serie) { todos = todos.concat(serie.pontos); });
    todos.sort(function (a, b) { return a.t - b.t; });

    var fora = el('div', 'grafico-fora');
    if (series.length > 1) {
      var legenda = el('div', 'grafico-legenda');
      series.forEach(function (serie) {
        var item = el('span');
        var traco = el('i');
        traco.style.borderTop = '2px ' + (serie.tracejada ? 'dashed ' : 'solid ') + serie.cor;
        item.appendChild(traco);
        item.appendChild(document.createTextNode(serie.nome));
        legenda.appendChild(item);
      });
      fora.appendChild(legenda);
    }

    var caixa = el('div', 'grafico');
    caixa.setAttribute('role', 'img');
    caixa.setAttribute('aria-label', series.map(function (serie) {
      var a = serie.pontos[0], b = serie.pontos[serie.pontos.length - 1];
      return serie.nome + ': de ' + comUnidade(a.v, unidade) + ' em ' + dataBr(a.data) + ' para ' + comUnidade(b.v, unidade) + ' em ' + dataBr(b.data);
    }).join('. ') + '.');
    fora.appendChild(caixa);
    var dica = el('div', 'grafico-dica');
    dica.hidden = true;
    var NS = 'http://www.w3.org/2000/svg';

    function s(tag, atributos, texto) {
      var n = document.createElementNS(NS, tag);
      Object.keys(atributos).forEach(function (k) { n.setAttribute(k, atributos[k]); });
      if (texto !== undefined) n.textContent = texto;
      return n;
    }

    var largura = 0;
    function desenhar() {
      var w = caixa.clientWidth;
      if (!w || w === largura) return;
      largura = w;
      var antigo = caixa.querySelector('svg');
      if (antigo) antigo.remove();

      var h = 240, m = { e: 42, d: 14, c: 12, b: 26 };
      var valores = todos.map(function (p) { return p.v; });
      var min = Math.min.apply(null, valores), max = Math.max.apply(null, valores);
      var passo = unidade === 'grau' ? 1 : [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(function (x) { return (max - min) / x <= 4; })[0] || 2000;
      var baixo = Math.floor(min / passo + 1e-9) * passo, alto = Math.ceil(max / passo - 1e-9) * passo;
      if (alto - baixo < 1e-9) { baixo -= passo; alto += passo; }
      if (unidade === 'grau') { baixo = 1; alto = 3; }
      var t0 = todos[0].t, t1 = todos[todos.length - 1].t;
      function x(t) { return t1 === t0 ? (m.e + w - m.d) / 2 : m.e + (t - t0) / (t1 - t0) * (w - m.e - m.d); }
      function y(v) { return m.c + (alto - v) / (alto - baixo) * (h - m.c - m.b); }

      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true' });
      for (var n = 0; baixo + n * passo <= alto + 1e-9; n++) {
        var v = baixo + n * passo;
        svg.appendChild(s('line', { x1: m.e, x2: w - m.d, y1: y(v), y2: y(v), stroke: '#e7e3ef', 'stroke-width': 1 }));
        svg.appendChild(s('text', { x: m.e - 8, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#6e7191' }, decimal(v)));
      }
      [[todos[0], 'start'], [todos[todos.length - 1], 'end']].forEach(function (par) {
        svg.appendChild(s('text', { x: x(par[0].t), y: h - 7, 'text-anchor': par[1], 'font-size': 11, fill: '#6e7191' }, dataBr(par[0].data)));
      });

      var guia = s('line', { y1: m.c, y2: h - m.b, stroke: '#6e7191', 'stroke-width': 1, visibility: 'hidden' });
      svg.appendChild(guia);
      var marcas = series.map(function (serie) {
        var atributos = {
          d: serie.pontos.map(function (p, i) { return (i ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(' '),
          fill: 'none', stroke: serie.cor, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
        };
        if (serie.tracejada) atributos['stroke-dasharray'] = '6 5';
        svg.appendChild(s('path', atributos));
        // Pontos só quando são poucos: com muitos, viram ruído em cima da linha.
        if (serie.pontos.length <= 16) {
          serie.pontos.forEach(function (p) {
            svg.appendChild(s('circle', { cx: x(p.t), cy: y(p.v), r: 3.5, fill: serie.cor, stroke: '#fff', 'stroke-width': 1.5 }));
          });
        }
        var ultimo = serie.pontos[serie.pontos.length - 1];
        svg.appendChild(s('circle', { cx: x(ultimo.t), cy: y(ultimo.v), r: 4.5, fill: serie.cor, stroke: '#fff', 'stroke-width': 2 }));
        var marca = s('circle', { r: 5, fill: serie.cor, stroke: '#fff', 'stroke-width': 2, visibility: 'hidden' });
        return marca;
      });
      marcas.forEach(function (marca) { svg.appendChild(marca); });

      svg.addEventListener('pointermove', function (ev) {
        var px = ev.clientX - svg.getBoundingClientRect().left;
        var perto = todos[0];
        todos.forEach(function (p) { if (Math.abs(x(p.t) - px) < Math.abs(x(perto.t) - px)) perto = p; });
        var cx = x(perto.t);
        guia.setAttribute('x1', cx); guia.setAttribute('x2', cx); guia.setAttribute('visibility', 'visible');

        dica.textContent = '';
        dica.appendChild(el('div', 'grafico-dica-data', dataBr(perto.data)));
        series.forEach(function (serie, i) {
          var noDia = serie.pontos.filter(function (p) { return p.t === perto.t; }).pop();
          if (!noDia) { marcas[i].setAttribute('visibility', 'hidden'); return; }
          marcas[i].setAttribute('cx', cx);
          marcas[i].setAttribute('cy', y(noDia.v));
          marcas[i].setAttribute('visibility', 'visible');
          var linha = el('div');
          if (series.length > 1) linha.appendChild(document.createTextNode(serie.nome + ': '));
          linha.appendChild(el('b', '', comUnidade(noDia.v, unidade)));
          dica.appendChild(linha);
        });
        dica.hidden = false;
        dica.style.left = Math.max(80, Math.min(w - 80, cx)) + 'px';
      });
      svg.addEventListener('pointerleave', function () {
        guia.setAttribute('visibility', 'hidden');
        marcas.forEach(function (marca) { marca.setAttribute('visibility', 'hidden'); });
        dica.hidden = true;
      });
      caixa.insertBefore(svg, dica);
    }

    caixa.appendChild(dica);
    if (window.ResizeObserver) new ResizeObserver(desenhar).observe(caixa);
    else requestAnimationFrame(desenhar);
    return fora;
  }

  // Pé e tornozelo (mão e punho) primeiro; depois os pontos de baixo para cima.
  // O nome completo, para o título do gráfico e a dica da coluna.
  function longoDoPonto(codigo) {
    return (window.LymphaDesenho && window.LymphaDesenho.longo(codigo)) || rotuloDoPonto(codigo);
  }

  // O estadiamento é um grau de 1 a 3, e não uma medida em cm.
  function medidaEmTexto(codigo, n) {
    return codigo === 'labios_grau' ? 'Grau ' + n : decimal(n, 1);
  }

  function comUnidade(v, unidade) {
    return unidade === 'grau' ? 'Grau ' + v : decimal(v) + ' ' + unidade;
  }

  function ordemDoPonto(codigo, i) {
    var doApp = window.LymphaDesenho && window.LymphaDesenho.ordem(codigo);
    if (doApp !== null && doApp !== undefined && doApp !== false) return 1000 + doApp;
    if (codigo === 'pe' || codigo === 'mao') return -2;
    if (codigo === 'tornozelo' || codigo === 'punho') return -1;
    var cm = /^(\d+)cm$/.exec(codigo);
    return cm ? Number(cm[1]) : 1000 + i;
  }

  function celula(tr, conteudo, classe, cabecalho) {
    var c = el(cabecalho ? 'th' : 'td', classe);
    if (conteudo && conteudo.nodeType) c.appendChild(conteudo);
    else c.textContent = conteudo === undefined || conteudo === null ? '' : conteudo;
    tr.appendChild(c);
  }

  // colunas: [{titulo, classe}]; linhas: listas de células.
  function tabela(colunas, linhas) {
    var rolagem = el('div', 'tabela-rolagem');
    var t = el('table', 'tabela');
    var topo = el('thead');
    var cab = el('tr');
    colunas.forEach(function (c) {
      celula(cab, c.titulo, c.classe, true);
      if (c.dica) cab.lastChild.title = c.dica;
    });
    topo.appendChild(cab);
    t.appendChild(topo);
    var corpo = el('tbody');
    linhas.forEach(function (l) {
      var tr = el('tr');
      l.forEach(function (v, i) { celula(tr, v, colunas[i].classe); });
      corpo.appendChild(tr);
    });
    t.appendChild(corpo);
    rolagem.appendChild(t);
    return rolagem;
  }

  function botaoCorrigir(aoClicar) {
    var b = el('button', 'link-acao', 'Corrigir');
    b.type = 'button';
    b.addEventListener('click', aoClicar);
    return b;
  }

  var LADO_OPOSTO = {
    perna_direita: 'perna_esquerda', perna_esquerda: 'perna_direita',
    braco_direito: 'braco_esquerdo', braco_esquerdo: 'braco_direito'
  };
  var filtroDePonto = null;

  // ---------- volumetria: a mesma conta do app (lympha_comum/volume_do_membro)
  // Cada trecho entre dois pontos é um tronco de cone. O pé e a mão ficam de
  // fora, e só se calcula enquanto não há ponto pulado.

  function tipoDoMembro(membro) {
    return /^perna/.test(membro) ? 'perna' : /^braco/.test(membro) ? 'braco' : null;
  }

  function referenciaDe(tipo) { return tipo === 'perna' ? 'tornozelo' : 'punho'; }

  function circunferenciaEm(medidas, tipo, cm) {
    return medidas[cm === 0 ? referenciaDe(tipo) : cm + 'cm'];
  }

  function alcanceDoVolume(item, tipo) {
    var medidas = item.medidasCm || {}, passo = item.intervaloCm;
    if (!passo || circunferenciaEm(medidas, tipo, 0) === undefined) return null;
    var cm = 0;
    while (circunferenciaEm(medidas, tipo, cm + passo) !== undefined) cm += passo;
    return cm === 0 ? null : cm;
  }

  function troncoDeCone(c1, c2, altura) {
    return altura * (c1 * c1 + c1 * c2 + c2 * c2) / (12 * Math.PI);
  }

  function volumeAte(item, tipo, ateCm) {
    var alcance = alcanceDoVolume(item, tipo);
    if (alcance === null || ateCm <= 0 || alcance < ateCm) return null;
    var medidas = item.medidasCm, passo = item.intervaloCm, ml = 0;
    for (var baixo = 0; baixo < ateCm; baixo += passo) {
      var embaixo = circunferenciaEm(medidas, tipo, baixo);
      var emCima = circunferenciaEm(medidas, tipo, baixo + passo);
      var altura = Math.min(passo, ateCm - baixo);
      ml += troncoDeCone(embaixo, embaixo + (emCima - embaixo) * altura / passo, altura);
    }
    return ml;
  }

  // O alcance da medição mais recente que permite calcular: todas as linhas
  // vão até essa altura, porque trechos diferentes do membro não se comparam.
  function alcanceMaisRecente(medicoes, tipo) {
    for (var i = 0; i < medicoes.length; i++) {
      var a = alcanceDoVolume(medicoes[i], tipo);
      if (a !== null) return a;
    }
    return null;
  }

  function mililitros(v) { return Math.round(v).toLocaleString('pt-BR'); }

  // Qual lado tem diagnóstico, quando é um só: { perna: código, braco: código }.
  var ladosAfetados = {};

  // As diferenças de cada dia com os dois lados medidos do mesmo jeito, da mais
  // recente para a mais antiga (ComparacaoDosLados.doPar, no app).
  function diferencasEntreLados(membro, itens, tipo) {
    var oposto = LADO_OPOSTO[membro];
    var direito = /direit/.test(membro) ? membro : oposto, esquerdo = direito === membro ? oposto : membro;
    var lista = [];
    itens.filter(function (i) { return i.membro === direito; }).forEach(function (d) {
      var metodo = d.metodo || 'fita';
      var e = itens.filter(function (i) { return i.membro === esquerdo && i.data === d.data && (i.metodo || 'fita') === metodo; })[0];
      if (!e) return;
      var ad = alcanceDoVolume(d, tipo), ae = alcanceDoVolume(e, tipo);
      if (ad === null || ae === null) return;
      var ate = Math.min(ad, ae), vd = volumeAte(d, tipo, ate), ve = volumeAte(e, tipo, ate);
      if (!(vd > 0 && ve > 0)) return;
      lista.push({ data: d.data, metodo: metodo, ate: ate, direito: vd, esquerdo: ve });
    });
    return lista.sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : 0; });
  }

  // Com lado afetado, o excesso dele sobre o outro (pode ser negativo). Sem,
  // quanto o maior passa do menor.
  function porcentoDaDiferenca(x, afetado) {
    var maior, menor;
    if (afetado) {
      var noDireito = /direit/.test(afetado);
      maior = noDireito ? x.direito : x.esquerdo;
      menor = noDireito ? x.esquerdo : x.direito;
    } else {
      maior = Math.max(x.direito, x.esquerdo);
      menor = Math.min(x.direito, x.esquerdo);
    }
    return (maior - menor) / menor * 100;
  }

  // Só com um lado afetado, e só se ele estiver maior.
  function gravidadeDoExcesso(p, afetado) {
    if (!afetado || p <= 0) return null;
    return p < 20 ? 'leve' : p <= 40 ? 'moderado' : 'grave';
  }

  function umaCasa(n) {
    return n.toFixed(1).replace('.', ',');
  }

  function fraseDaDiferenca(x, tipo, afetado) {
    var p = porcentoDaDiferenca(x, afetado);
    var perna = tipo === 'perna';
    var maiorDireito = afetado ? /direit/.test(afetado) : x.direito >= x.esquerdo;
    var nome = perna ? 'Perna ' + (maiorDireito ? 'direita' : 'esquerda') : 'Braço ' + (maiorDireito ? 'direito' : 'esquerdo');
    if (afetado && p <= 0) return nome + ' sem excesso de volume';
    if (Math.abs(p) < 0.05) return 'Os dois lados com o mesmo volume';
    var outro = perna ? 'a ' + (maiorDireito ? 'esquerda' : 'direita') : 'o ' + (maiorDireito ? 'esquerdo' : 'direito');
    return nome + ' ' + umaCasa(p) + '% maior que ' + outro;
  }

  // O resumo da comparação: a frase, a faixa de gravidade e a tendência.
  function resumoDaComparacao(membro, itens, tipo) {
    var afetado = ladosAfetados[tipo] || null;
    var lista = diferencasEntreLados(membro, itens, tipo);
    var faixa = el('div', 'faixa-comparacao');
    if (!lista.length) {
      faixa.appendChild(el('span', '', tipo === 'perna'
        ? 'Meça as pernas no mesmo dia para ver a diferença de volume entre elas.'
        : 'Meça os braços no mesmo dia para ver a diferença de volume entre eles.'));
      return faixa;
    }

    var atual = lista[0];
    var p = porcentoDaDiferenca(atual, afetado);
    var gravidade = gravidadeDoExcesso(p, afetado);
    var titulo = el('div', 'comparacao-titulo');
    titulo.appendChild(el('b', '', fraseDaDiferenca(atual, tipo, afetado)));
    if (gravidade) titulo.appendChild(el('span', 'selo-gravidade g-' + gravidade, gravidade));
    faixa.appendChild(titulo);
    faixa.appendChild(el('span', '', 'Em ' + dataBr(atual.data) + ', ' + (tipo === 'perna' ? 'do tornozelo' : 'do punho') + ' aos ' + atual.ate + ' cm · direito ' + mililitros(atual.direito) + ' ml · esquerdo ' + mililitros(atual.esquerdo) + ' ml'));
    if (afetado) faixa.appendChild(el('span', '', 'Lado com diagnóstico: ' + MEMBROS[afetado].toLowerCase()));

    // A tendência só entre diferenças medidas do mesmo jeito.
    var anterior = lista.slice(1).filter(function (x) { return x.metodo === atual.metodo; })[0];
    if (anterior) {
      var antes = porcentoDaDiferenca(anterior, afetado), mudou = p - antes;
      var linha = el('span', 'comparacao-tendencia');
      var igual = Math.abs(mudou) < 0.05;
      linha.appendChild(el('b', igual ? 't-igual' : mudou < 0 ? 't-desce' : 't-sobe', igual
        ? '= igual'
        : (mudou < 0 ? '↓ ' : '↑ ') + umaCasa(Math.abs(mudou)) + (Math.abs(mudou) >= 2 ? ' pontos' : ' ponto')));
      linha.appendChild(document.createTextNode(' desde ' + dataBr(anterior.data) + ' (' + umaCasa(antes) + '%)'));
      faixa.appendChild(linha);
    }
    if (gravidade) {
      faixa.appendChild(el('span', 'comparacao-nota', 'Faixa informativa (até 20% leve, até 40% moderado). Não substitui a avaliação clínica.'));
    }
    return faixa;
  }

  // Desenha a volumetria dentro de [corpo] e devolve a nota do título.
  function desenharVolume(corpo, membro, itens, aoMudar) {
    var tipo = tipoDoMembro(membro), oposto = LADO_OPOSTO[membro];
    var deste = itens.filter(function (i) { return i.membro === membro; });
    var doOutro = itens.filter(function (i) { return i.membro === oposto; });
    var alcance = alcanceMaisRecente(deste, tipo), alcanceOutro = alcanceMaisRecente(doOutro, tipo);

    if (alcance === null) {
      corpo.appendChild(blocoVazio('regua', 'Sem volume para calcular', 'Para calcular o volume, meça ' + (tipo === 'perna' ? 'o tornozelo' : 'o punho') + ' e os pontos acima dele, sem pular nenhum.'));
      return '';
    }

    if (alcanceOutro !== null) {
      var marca = el('label', 'comparar');
      var caixa = el('input');
      caixa.type = 'checkbox';
      caixa.checked = compararLados;
      caixa.addEventListener('change', function () { compararLados = caixa.checked; aoMudar(); });
      marca.appendChild(caixa);
      marca.appendChild(document.createTextNode('Comparar com ' + MEMBROS[oposto].toLowerCase()));
      corpo.appendChild(marca);
    }

    // Comparando, os dois lados vão até a mesma altura.
    var comparando = compararLados && alcanceOutro !== null;
    var ate = comparando ? Math.min(alcance, alcanceOutro) : alcance;

    if (comparando) {
      corpo.appendChild(resumoDaComparacao(membro, itens, tipo));
    }

    function comVolume(lista) {
      return lista.map(function (i) { return { item: i, ml: volumeAte(i, tipo, ate) }; })
        .filter(function (x) { return x.ml !== null; });
    }
    function serie(lista) {
      return lista.map(function (x) {
        return { t: Date.parse(String(x.item.data).slice(0, 10) + 'T00:00:00Z'), v: Math.round(x.ml), data: x.item.data };
      }).sort(function (a, b) { return a.t - b.t; });
    }

    var linhas = comVolume(deste);
    var series = [{ nome: MEMBROS[membro], cor: COR_SERIE_1, pontos: serie(linhas) }];
    if (comparando) {
      var outras = comVolume(doOutro);
      if (outras.length) series.push({ nome: MEMBROS[oposto], cor: COR_SERIE_2, tracejada: true, pontos: serie(outras) });
    }
    var total = series.reduce(function (n, x) { return n + x.pontos.length; }, 0);
    corpo.appendChild(total > 1
      ? graficoDeLinhas(series, 'ml')
      : blocoVazio('regua', 'Só uma medição completa', 'O gráfico aparece a partir de duas medições.'));

    var tabelaVolume = linhas.map(function (x, n) {
      var anterior = linhas[n + 1];
      var d = anterior ? Math.round(x.ml) - Math.round(anterior.ml) : null;
      return [dataBr(x.item.data), mililitros(x.ml), celulaDeVariacao(d, 'ml'), 'de ' + x.item.intervaloCm + ' em ' + x.item.intervaloCm + ' cm', METODOS[x.item.metodo] || 'Fita'];
    });
    corpo.appendChild(tabela([
      { titulo: 'Data', classe: 'fixa' }, { titulo: 'Volume (ml)', classe: 'num' },
      { titulo: 'Variação (ml)', classe: 'num' }, { titulo: 'Medido' }, { titulo: 'Método' }
    ], tabelaVolume));

    var fora = deste.length - linhas.length;
    if (fora > 0) {
      corpo.appendChild(el('p', 'kpi-nota', fora === 1
        ? 'Uma medição não chega aos ' + ate + ' cm sem pular ponto e ficou fora do volume.'
        : fora + ' medições não chegam aos ' + ate + ' cm sem pular ponto e ficaram fora do volume.'));
    }

    var nota = 'Do ' + (tipo === 'perna' ? 'tornozelo' : 'punho') + ' até ' + ate + ' cm';
    if (linhas.length > 1) {
      var dt = Math.round(linhas[0].ml) - Math.round(linhas[linhas.length - 1].ml);
      nota += ' · ' + (dt > 0 ? '+' : dt < 0 ? '−' : '') + mililitros(Math.abs(dt)) + ' ml no período';
    }
    return nota;
  }

  var compararLados = true;

  function pontosEmOrdem(medicoes) {
    var vistos = [];
    medicoes.forEach(function (i) {
      Object.keys(i.medidasCm || {}).forEach(function (k) { if (vistos.indexOf(k) < 0) vistos.push(k); });
    });
    var ordem = {};
    vistos.forEach(function (k, n) { ordem[k] = ordemDoPonto(k, n); });
    return vistos.sort(function (a, b) { return ordem[a] - ordem[b]; });
  }

  function desenharPerimetria(alvo, itens) {
    if (regioesDoQuadro) alvo.appendChild(faixaDoQuadro(itens));
    if (!itens.length) {
      var v = el('div', 'bloco');
      v.appendChild(blocoVazio('regua', 'Nenhuma medição ainda', podeInserir(pacienteAtual.permissao) ? 'Use "Nova medição" para registrar a primeira.' : ''));
      alvo.appendChild(v);
      return;
    }

    var presentes = ORDEM_MEMBROS.filter(function (m) { return itens.some(function (i) { return i.membro === m; }); });
    if (presentes.indexOf(filtroDeMembro) < 0) filtroDeMembro = presentes.filter(membroNoQuadro)[0] || presentes[0];

    var filtros = el('div', 'filtros');
    var areaGrafico = el('div');
    var areaTabela = el('div');
    presentes.forEach(function (m) {
      var noQuadro = membroNoQuadro(m);
      var b = el('button', 'filtro' + (noQuadro ? ' no-quadro' : ''), MEMBROS[m]);
      b.type = 'button';
      if (noQuadro) {
        b.title = 'Esta região está no quadro do paciente';
        b.setAttribute('aria-label', MEMBROS[m] + ', no quadro do paciente');
      }
      b.setAttribute('aria-pressed', m === filtroDeMembro ? 'true' : 'false');
      b.addEventListener('click', function () {
        filtroDeMembro = m;
        Array.prototype.forEach.call(filtros.children, function (f) { f.setAttribute('aria-pressed', f === b ? 'true' : 'false'); });
        desenharRegiao();
      });
      filtros.appendChild(b);
    });

    function desenharRegiao() {
      desenharEvolucao();
      desenharTabela();
    }

    function desenharEvolucao() {
      areaGrafico.textContent = '';
      var doMembro = itens.filter(function (i) { return i.membro === filtroDeMembro; });
      var vistos = pontosEmOrdem(doMembro);
      var temVolume = !!tipoDoMembro(filtroDeMembro);
      if (filtroDePonto === 'volume' ? !temVolume : vistos.indexOf(filtroDePonto) < 0) {
        filtroDePonto = vistos.filter(function (k) { return k === 'tornozelo' || k === 'punho'; })[0] || vistos[0];
      }
      var ponto = filtroDePonto;
      function valorDoPonto(i) { return (i.medidasCm || {})[ponto]; }

      var corpo = el('div', 'evolucao');
      var chips = el('div', 'filtros filtros-pontos');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', 'Ponto de medida');
      if (temVolume) {
        var botaoVolume = el('button', 'filtro filtro-volume', 'Volume');
        botaoVolume.type = 'button';
        botaoVolume.title = 'Volume ' + (tipoDoMembro(filtroDeMembro) === 'perna' ? 'da perna' : 'do braço') + ', em ml';
        botaoVolume.setAttribute('aria-pressed', ponto === 'volume' ? 'true' : 'false');
        botaoVolume.addEventListener('click', function () { filtroDePonto = 'volume'; desenharEvolucao(); });
        chips.appendChild(botaoVolume);
      }
      vistos.forEach(function (k) {
        var b = el('button', 'filtro', rotuloDoPonto(k));
        b.type = 'button';
        b.title = longoDoPonto(k);
        b.setAttribute('aria-pressed', k === ponto ? 'true' : 'false');
        b.addEventListener('click', function () { filtroDePonto = k; desenharEvolucao(); });
        chips.appendChild(b);
      });
      corpo.appendChild(chips);

      if (ponto === 'volume') {
        var notaDoVolume = desenharVolume(corpo, filtroDeMembro, itens, desenharEvolucao);
        areaGrafico.appendChild(cartao('Volume ' + (tipoDoMembro(filtroDeMembro) === 'perna' ? 'da perna' : 'do braço'), notaDoVolume, corpo));
        return;
      }

      var principal = pontosDoGrafico(doMembro, valorDoPonto);
      var unidade = ponto === 'labios_grau' ? 'grau' : 'cm';
      var oposto = LADO_OPOSTO[filtroDeMembro];
      var doOutroLado = oposto ? pontosDoGrafico(itens.filter(function (i) { return i.membro === oposto; }), valorDoPonto) : [];
      var nomeDeste = MEMBROS[filtroDeMembro], nomeDoOutro = oposto ? MEMBROS[oposto] : '';

      // No rosto e no grande lábio, o outro lado é outro ponto da mesma região.
      var lado = /_(d|e)$/.exec(ponto);
      if (!oposto && lado) {
        var pontoOposto = ponto.slice(0, -1) + (lado[1] === 'd' ? 'e' : 'd');
        doOutroLado = pontosDoGrafico(doMembro, function (i) { return (i.medidasCm || {})[pontoOposto]; });
        nomeDeste = lado[1] === 'd' ? 'Lado direito' : 'Lado esquerdo';
        nomeDoOutro = lado[1] === 'd' ? 'Lado esquerdo' : 'Lado direito';
      }

      if (doOutroLado.length) {
        var marca = el('label', 'comparar');
        var caixa = el('input');
        caixa.type = 'checkbox';
        caixa.checked = compararLados;
        caixa.addEventListener('change', function () { compararLados = caixa.checked; desenharEvolucao(); });
        marca.appendChild(caixa);
        marca.appendChild(document.createTextNode('Comparar com ' + nomeDoOutro.toLowerCase()));
        corpo.appendChild(marca);
      }

      var series = [];
      if (principal.length) series.push({ nome: nomeDeste, cor: COR_SERIE_1, pontos: principal });
      if (compararLados && doOutroLado.length) {
        series.push({ nome: nomeDoOutro, cor: COR_SERIE_2, tracejada: true, pontos: doOutroLado });
      }

      var nota = '';
      if (principal.length > 1) {
        var inicio = principal[0].v, fim = principal[principal.length - 1].v;
        if (unidade === 'grau') {
          nota = 'Grau ' + inicio + ' → Grau ' + fim;
        } else {
          var d = Math.round((fim - inicio) * 10) / 10;
          nota = decimal(inicio, 1) + ' → ' + decimal(fim, 1) + ' cm (' + (d > 0 ? '+' : d < 0 ? '−' : '') + decimal(Math.abs(d), 1) + ' cm)';
        }
      }
      var pontosNoTotal = series.reduce(function (n, x) { return n + x.pontos.length; }, 0);
      corpo.appendChild(pontosNoTotal > 1
        ? graficoDeLinhas(series, unidade)
        : blocoVazio('regua', 'Só uma medição neste ponto', 'O gráfico aparece a partir de duas medições.'));
      areaGrafico.appendChild(cartao('Evolução · ' + longoDoPonto(ponto), nota, corpo));
    }

    function desenharTabela() {
      areaTabela.textContent = '';
      var doMembro = itens.filter(function (i) { return i.membro === filtroDeMembro; });
      var vistos = pontosEmOrdem(doMembro);

      var corrige = podeAtualizar(pacienteAtual.permissao);
      var colunas = [{ titulo: 'Data', classe: 'fixa' }]
        .concat(vistos.map(function (k) { return { titulo: rotuloDoPonto(k), dica: longoDoPonto(k), classe: 'num' }; }))
        .concat([{ titulo: 'Método' }, { titulo: 'Registrado por', classe: 'quem' }]);
      if (corrige) colunas.push({ titulo: '', classe: 'acao' });

      var linhas = doMembro.map(function (i) {
        var l = [dataBr(i.data)];
        vistos.forEach(function (k) {
          var n = (i.medidasCm || {})[k];
          l.push(n === undefined ? '—' : medidaEmTexto(k, n));
        });
        l.push(METODOS[i.metodo] || 'Fita');
        l.push(quemRegistrou(i));
        // Medição por câmera é só do paciente corrigir.
        if (corrige) l.push(i.metodo && i.metodo !== 'fita' ? 'Só o paciente' : botaoCorrigir(function () { corrigirPerimetria(i); }));
        return l;
      });
      areaTabela.appendChild(cartao('Medidas em centímetros', doMembro.length + (doMembro.length === 1 ? ' medição' : ' medições'), tabela(colunas, linhas), true));
    }

    alvo.appendChild(filtros);
    alvo.appendChild(areaGrafico);
    alvo.appendChild(areaTabela);
    desenharRegiao();
  }

  // Como no app: seta verde quando desce, vermelha quando sobe.
  function celulaDeVariacao(d, unidade) {
    if (d === null) return '—';
    var tipo = d < 0 ? 'desce' : d > 0 ? 'sobe' : 'igual';
    var caixa = el('span', 'variacao ' + tipo);
    caixa.setAttribute('aria-label', (d < 0 ? 'Desceu ' : d > 0 ? 'Subiu ' : 'Manteve ') + decimal(Math.abs(d)) + ' ' + (unidade || 'kg'));
    var seta = el('i', '', d < 0 ? '↓' : d > 0 ? '↑' : '=');
    seta.setAttribute('aria-hidden', 'true');
    caixa.appendChild(seta);
    caixa.appendChild(document.createTextNode(decimal(Math.abs(d))));
    return caixa;
  }

  function desenharPeso(alvo, itens) {
    if (!itens.length) {
      var v = el('div', 'bloco');
      v.appendChild(blocoVazio('peso', 'Nenhuma pesagem ainda', podeInserir(pacienteAtual.permissao) ? 'Use "Novo peso" para registrar a primeira.' : ''));
      alvo.appendChild(v);
      return;
    }
    if (itens.length > 1) alvo.appendChild(cartao('Evolução do peso', itens.length + ' registros', graficoDePeso(itens)));

    var corrige = podeAtualizar(pacienteAtual.permissao);
    var colunas = [{ titulo: 'Data', classe: 'fixa' }, { titulo: 'Peso (kg)', classe: 'num' }, { titulo: 'Variação (kg)', classe: 'num' }, { titulo: 'Registrado por', classe: 'quem' }];
    if (corrige) colunas.push({ titulo: '', classe: 'acao' });
    var linhas = itens.map(function (i, n) {
      var anterior = itens[n + 1];
      var d = anterior ? Math.round((i.pesoKg - anterior.pesoKg) * 1000) / 1000 : null;
      var l = [dataBr(i.data), decimal(i.pesoKg, 1), celulaDeVariacao(d), quemRegistrou(i)];
      if (corrige) l.push(botaoCorrigir(function () { corrigirPeso(i); }));
      return l;
    });
    alvo.appendChild(cartao('Histórico', '', tabela(colunas, linhas), true));
  }

  function desenharSintomas(alvo, itens) {
    if (!itens.length) {
      var v = el('div', 'bloco');
      v.appendChild(blocoVazio('sintomas', 'Nenhum sintoma registrado'));
      alvo.appendChild(v);
      return;
    }
    var linhas = itens.map(function (i) {
      var dor = el('span', 'dor');
      dor.appendChild(document.createTextNode(String(i.dor)));
      var barra = el('i');
      barra.style.setProperty('--v', (i.dor * 10) + '%');
      dor.appendChild(barra);
      var chips = el('div', 'chips');
      sintomasDoDia(i).forEach(function (t) { chips.appendChild(el('span', 'chip', t)); });
      return [dataBr(i.data), dor, chips, i.observacao || ''];
    });
    alvo.appendChild(cartao('Diário de sintomas', itens.length + ' dias', tabela(
      [{ titulo: 'Data', classe: 'fixa' }, { titulo: 'Dor (0 a 10)' }, { titulo: 'Sintomas e sinais' }, { titulo: 'Observação' }],
      linhas
    ), true));
  }

  // ---------- janela de registro e correção

  var aoSalvarJanela = null;

  function iniciarJanela() {
    function fechar() { $('janela').close(); }
    $('janela-x').addEventListener('click', fechar);
    $('janela-cancelar').addEventListener('click', fechar);
    $('janela-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!aoSalvarJanela) return;
      aviso('aviso-janela', '');
      var pedido = aoSalvarJanela();
      if (typeof pedido === 'string') { aviso('aviso-janela', pedido, 'erro'); return; }
      var botao = $('janela-salvar');
      botao.disabled = true;
      pedido.then(function (r) {
        botao.disabled = false;
        if (r.ok) { fechar(); navegar(); return; }
        aviso('aviso-janela', mensagemDe(r), 'erro');
      });
    });
  }

  function abrirJanela(titulo, textoBotao, campos, salvar) {
    $('janela-titulo').textContent = titulo;
    $('janela-salvar').textContent = textoBotao;
    $('janela-salvar').disabled = false;
    aviso('aviso-janela', '');
    var alvo = $('janela-campos');
    alvo.textContent = '';
    campos.forEach(function (c) { alvo.appendChild(c); });
    aoSalvarJanela = salvar;
    $('janela').showModal();
  }

  function rotulado(texto, input) {
    var r = el('label', '', texto);
    r.appendChild(input);
    return r;
  }

  function entradaDeData(inicial) {
    var d = el('input');
    d.type = 'date';
    d.value = inicial;
    d.max = hojeIso();
    return d;
  }

  function entradaDecimal(nome, inicial, exemplo) {
    var i = el('input');
    i.name = nome || '';
    i.inputMode = 'decimal';
    i.autocomplete = 'off';
    if (exemplo) i.placeholder = exemplo;
    if (inicial !== undefined) i.value = String(inicial).replace('.', ',');
    return i;
  }

  function textoDoPonto(ponto) {
    return /^\d+cm$/.test(ponto) ? rotuloDoPonto(ponto) : rotuloDoPonto(ponto) + ' (cm)';
  }

  function lerMedidas(entradas) {
    var medidas = {};
    for (var i = 0; i < entradas.length; i++) {
      var bruto = entradas[i].value.trim();
      if (bruto === '') continue;
      var n = lerNumero(bruto);
      if (n === null) return 'Confira as medidas: use números, por exemplo 24,5.';
      medidas[entradas[i].name] = n;
    }
    if (!Object.keys(medidas).length) return 'Informe a medida de ao menos um ponto.';
    return medidas;
  }

  function novoPeso() {
    var data = entradaDeData(hojeIso());
    var peso = entradaDecimal('peso', undefined, '70,5');
    var linha = el('div', 'duas');
    linha.appendChild(rotulado('Data', data));
    linha.appendChild(rotulado('Peso (kg)', peso));
    abrirJanela('Novo peso', 'Registrar peso', [linha], function () {
      var kg = lerNumero(peso.value);
      if (!data.value || !(kg > 0)) return 'Informe a data e o peso, por exemplo 70,5.';
      return comSessao('POST', caminhoDoPaciente('pesagens'), { data: data.value, pesoKg: kg });
    });
    peso.focus();
  }

  function corrigirPeso(item) {
    var data = entradaDeData(String(item.data).slice(0, 10));
    var peso = entradaDecimal('peso', item.pesoKg);
    var linha = el('div', 'duas');
    linha.appendChild(rotulado('Data', data));
    linha.appendChild(rotulado('Peso (kg)', peso));
    abrirJanela('Corrigir peso de ' + dataBr(item.data), 'Salvar correção', [linha], function () {
      var kg = lerNumero(peso.value);
      if (!data.value || !(kg > 0)) return 'Informe a data e o peso, por exemplo 70,5.';
      return comSessao('PUT', caminhoDoPaciente('pesagens/' + item.id), { data: data.value, pesoKg: kg });
    });
  }

  // Pernas e braços vêm com o desenho do app; as outras regiões, com a grade.
  function camposDaMedicao(membro, intervaloCm, valores) {
    var lista = membro.pontosPorIntervalo ? membro.pontosPorIntervalo[intervaloCm] : membro.silhueta ? membro.pontos : null;
    if (lista && window.LymphaDesenho && window.LymphaDesenho.tem(membro.silhueta)) {
      return window.LymphaDesenho.medidor({
        silhueta: membro.silhueta,
        direita: /direit/.test(membro.codigo),
        intervaloCm: intervaloCm,
        pontos: lista,
        valores: valores
      });
    }
    var grade = el('div', 'campos-pontos');
    (lista || Object.keys(valores || {}).length && Object.keys(valores) || membro.pontos).forEach(function (p) {
      grade.appendChild(rotulado(textoDoPonto(p), entradaDecimal(p, valores ? valores[p] : undefined)));
    });
    return grade;
  }

  // O que já foi digitado, para não perder ao trocar a distância.
  function valoresDigitados(area) {
    var valores = {};
    Array.prototype.forEach.call(area.querySelectorAll('input'), function (i) {
      if (i.value.trim()) valores[i.name] = i.value.trim();
    });
    return valores;
  }

  // Os campos vêm do servidor (pontos dependem da idade e do intervalo do
  // paciente), então o site não copia essas regras.
  function novaPerimetria() {
    var botao = $('paciente-acao');
    botao.disabled = true;
    comSessao('GET', caminhoDoPaciente('perimetrias/modelo')).then(function (r) {
      botao.disabled = false;
      if (!r.ok) { aviso('aviso-paciente', mensagemDe(r), 'erro'); return; }
      var membros = (r.dados.membros || []).slice().sort(function (a, b) {
        return ORDEM_MEMBROS.indexOf(a.codigo) - ORDEM_MEMBROS.indexOf(b.codigo);
      });
      if (!membros.length) return;

      var data = entradaDeData(hojeIso());
      var seletor = el('select');
      membros.forEach(function (m) {
        var o = el('option', '', m.nome + (membroNoQuadro(m.codigo) ? ' • no quadro' : ''));
        o.value = m.codigo;
        seletor.appendChild(o);
      });
      var primeiraDoQuadro = membros.filter(function (m) { return membroNoQuadro(m.codigo); })[0];
      if (membros.some(function (m) { return m.codigo === filtroDeMembro; })) seletor.value = filtroDeMembro;
      else if (primeiraDoQuadro) seletor.value = primeiraDoQuadro.codigo;

      var distancias = el('div', 'distancias');
      var pontos = el('div');
      var escolhido = {};

      function membroAtual() { return membros[seletor.selectedIndex]; }

      function desenharCampos(valores) {
        var membro = membroAtual();
        var cm = escolhido[membro.codigo] || membro.intervaloCm;
        pontos.textContent = '';
        var campos = camposDaMedicao(membro, cm, valores);
        pontos.appendChild(campos);
        return campos;
      }

      function desenharDistancias() {
        var membro = membroAtual();
        distancias.textContent = '';
        distancias.hidden = !membro.intervalos;
        if (!membro.intervalos) return;
        var cm = escolhido[membro.codigo] || membro.intervaloCm;
        distancias.appendChild(el('span', 'distancias-rotulo', 'Medir de'));
        membro.intervalos.forEach(function (op) {
          var b = el('button', 'filtro', op + ' em ' + op + ' cm');
          b.type = 'button';
          b.setAttribute('aria-pressed', op === cm ? 'true' : 'false');
          b.addEventListener('click', function () {
            var valores = valoresDigitados(pontos);
            escolhido[membro.codigo] = op;
            desenharDistancias();
            desenharCampos(valores);
            // Ponto que não existe na nova distância não pode sumir calado.
            var perdidos = Object.keys(valores).filter(function (p) {
              return membro.pontosPorIntervalo[op].indexOf(p) < 0;
            });
            aviso('aviso-janela', perdidos.length
              ? 'Estas medidas não existem de ' + op + ' em ' + op + ' cm e foram retiradas: ' + perdidos.map(rotuloDoPonto).join(', ') + '.'
              : '');
          });
          distancias.appendChild(b);
        });
      }

      seletor.addEventListener('change', function () {
        desenharDistancias();
        var novos = desenharCampos();
        aviso('aviso-janela', '');
        if (novos.focar) novos.focar();
      });
      desenharDistancias();
      var inicial = desenharCampos();

      var linha = el('div', 'duas');
      linha.appendChild(rotulado('Data', data));
      linha.appendChild(rotulado('Região medida', seletor));

      abrirJanela('Nova medição', 'Registrar medidas', [linha, distancias, pontos], function () {
        var medidas = lerMedidas(pontos.querySelectorAll('input'));
        if (typeof medidas === 'string') return medidas;
        if (!data.value) return 'Informe a data.';
        var membro = membroAtual();
        filtroDeMembro = membro.codigo;
        var corpo = { data: data.value, membro: membro.codigo, medidasCm: medidas };
        var cm = escolhido[membro.codigo] || membro.intervaloCm;
        if (cm) corpo.intervaloCm = cm;
        return comSessao('POST', caminhoDoPaciente('perimetrias'), corpo);
      });
      if (inicial.focar) inicial.focar();
    });
  }

  // A distância de uma medição gravada não muda. Pernas e braços abrem no
  // desenho quando a distância dela ainda é uma das opções; senão, na grade,
  // só com os pontos que ela já tem.
  function corrigirPerimetria(item) {
    comSessao('GET', caminhoDoPaciente('perimetrias/modelo')).then(function (r) {
      var membro = r.ok ? (r.dados.membros || []).filter(function (m) { return m.codigo === item.membro; })[0] : null;
      var data = entradaDeData(String(item.data).slice(0, 10));
      var pontos = el('div');
      var campos = camposDaMedicao(membro || { pontos: Object.keys(item.medidasCm || {}) }, item.intervaloCm, item.medidasCm || {});
      pontos.appendChild(campos);
      abrirJanela('Corrigir ' + (MEMBROS[item.membro] || item.membro) + ' de ' + dataBr(item.data), 'Salvar correção', [rotulado('Data', data), pontos], function () {
        var medidas = lerMedidas(pontos.querySelectorAll('input'));
        if (typeof medidas === 'string') return medidas;
        if (!data.value) return 'Informe a data.';
        var corpo = { data: data.value, membro: item.membro, medidasCm: medidas };
        if (item.intervaloCm) corpo.intervaloCm = item.intervaloCm;
        return comSessao('PUT', caminhoDoPaciente('perimetrias/' + item.id), corpo);
      });
    });
  }

  // ---------- "você é um destes?"

  var MOTIVOS = {
    ambos: 'Mesmo registro e mesmo e-mail',
    registro: 'Mesmo registro profissional',
    email: 'Mesmo e-mail'
  };

  // Responde "sou este" (id) ou "nenhum" (null).
  function escolherVinculo(profissionalId) {
    aviso('aviso-vinculo', '');
    var corpo = profissionalId ? { profissionalId: profissionalId } : { nenhum: true };
    return comSessao('POST', '/api/v1/pro/vincular', corpo).then(function (r) {
      if (r.ok) { mostrarConta(r.dados.conta); abrirSistema(); return; }
      // Já escolhida em outra aba: segue para o sistema.
      if (r.dados && r.dados.erro && r.dados.erro.codigo === 'conta_ja_vinculada') { abrirSistema(); return; }
      escolhendoVinculo = true;
      aviso('aviso-vinculo', mensagemDe(r), 'erro');
      mostrarPublica('vinculo');
    });
  }

  function perguntarVinculo() {
    comSessao('GET', '/api/v1/pro/candidatos').then(function (r) {
      if (!r.ok || r.dados.vinculada) { abrirSistema(); return; }
      var lista = r.dados.candidatos || [];
      // Nada parecido na equipe de ninguém: não há o que perguntar.
      if (!lista.length) { escolherVinculo(null); return; }

      var ul = $('lista-candidatos');
      ul.textContent = '';
      lista.forEach(function (c) {
        var rotulo = ESPECIALIDADES.filter(function (e) { return e[0] === c.especialidade; })[0];
        var li = el('li');
        li.appendChild(el('b', '', c.nome));
        li.appendChild(el('span', '', (rotulo ? rotulo[1] : '') + ' · ' + c.cidade + '/' + c.uf + ' · ' + c.emailMascarado));
        li.appendChild(el('span', 'motivo', MOTIVOS[c.combina] || ''));
        var botao = el('button', 'botao botao-principal', 'Sou eu');
        botao.type = 'button';
        botao.addEventListener('click', function () {
          botao.disabled = true;
          escolherVinculo(c.id).then(function () { botao.disabled = false; });
        });
        li.appendChild(botao);
        ul.appendChild(li);
      });
      $('nenhum-sou-eu').onclick = function () { escolherVinculo(null); };
      escolhendoVinculo = true;
      mostrarPublica('vinculo');
    });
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
