
document.addEventListener('DOMContentLoaded', () => {
  // --- Seletores defensivos ---
  const canvas = document.getElementById('matrix');
  if (!canvas) {
    console.error('Canvas #matrix não encontrado.');
    return;
  }
  const ctx = canvas.getContext('2d');

  // toggle e icone (procura input existente ou cria warning)
  let toggle = document.getElementById('toggle-tema');
  // Se o toggle não existir, tenta encontrá-lo dentro da nav (caso HTML diferente)
  if (!toggle) {
    toggle = document.querySelector('input[type="checkbox"][id="toggle-tema"]');
  }

  // encontra elemento de ícone (padrão: img com id "icone-tema")
  let iconeImg = document.getElementById('icone-tema');
  // se não existir, tenta encontrar .icone img
  if (!iconeImg) {
    const icSpan = document.querySelector('.icone');
    if (icSpan) {
      iconeImg = icSpan.querySelector('img');
    }
  }

  // se ainda não existir, tenta criar dentro do label do toggle (se existir)
  if (!iconeImg && toggle) {
    const label = document.querySelector(`label[for="${toggle.id}"]`);
    if (label) {
      const spanKnob = label.querySelector('.knob') || label.querySelector('span') || label;
      iconeImg = document.createElement('img');
      iconeImg.id = 'icone-tema';
      iconeImg.alt = 'ícone tema';
      // insere no início do spanKnob para ficar dentro do knob
      spanKnob.insertBefore(iconeImg, spanKnob.firstChild);
    }
  }

  // Se iconeImg não existe ainda, criamos um fallback invisível (não bloqueia)
  if (!iconeImg) {
    console.warn('icone-tema não encontrado — algumas transições visuais podem faltar.');
  }

  // nome (efeito digitar) - se existir
  const nomeEl = document.getElementById('nome');

  // --- imagens (mesma pasta do index.html) ---
  const SOL = 'sol.png';
  const LUA = 'lua.png';
  // preload
  const pre1 = new Image(); pre1.src = SOL;
  const pre2 = new Image(); pre2.src = LUA;

  // --- Matrix state ---
  let fontSize = 16;
  let columns = 0;
  let drops = [];
  let fundoMatrix = "rgba(0,0,0,0.06)";
  let matrixColor = "gradient"; // 'gradient' | 'black'
  let rafId = null;
  let speed = 0.6; // ajuste global (menor = mais lento)
  
  // Utility: aplica transição suave em elementos listados
  function applyTransitionToList(list, transition = 'background 0.35s, color 0.35s, box-shadow 0.35s') {
    list.forEach(el => {
      if (el && el.style) el.style.transition = transition;
    });
  }

  // --- inicializa canvas e drops, considerando devicePixelRatio ---
  function initMatrix() {
    const dpr = window.devicePixelRatio || 1;
    const cssW = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    const cssH = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);

    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    columns = Math.max(1, Math.floor(cssW / fontSize));
    drops = new Array(columns).fill(1);
  }

  // --- desenho da matrix (requestAnimationFrame) ---
  function drawMatrix() {
    // apaga suavemente
    ctx.fillStyle = fundoMatrix;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (matrixColor === 'gradient') {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width / (window.devicePixelRatio || 1), 0);
      gradient.addColorStop(0, "#7c3aed");
      gradient.addColorStop(1, "#00bfff");
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = "#000";
    }

    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i++) {
      const ch = Math.random() > 0.5 ? '0' : '1';
      const x = i * fontSize;
      const y = drops[i] * fontSize;
      ctx.fillText(ch, x, y);

      if (y > window.innerHeight && Math.random() > 0.975) drops[i] = 0;
      drops[i] += speed;
    }

    rafId = window.requestAnimationFrame(drawMatrix);
  }

  function restartMatrix() {
    if (rafId) cancelAnimationFrame(rafId);
    initMatrix();
    rafId = requestAnimationFrame(drawMatrix);
  }

  // --- resize listener ---
  let resizeTimeout;
  window.addEventListener('resize', () => {
    // debounce resize para não reiniciar mil vezes
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // ajuste fontSize em telas pequenas para ficar proporcional
      fontSize = window.innerWidth < 600 ? 12 : 16;
      restartMatrix();
    }, 120);
  });

  // --- typing effect (nome) ---
  if (nomeEl) {
    const texto = nomeEl.textContent.trim();
    nomeEl.textContent = '';
    let idx = 0;
    (function tipe() {
      if (idx < texto.length) {
        nomeEl.textContent += texto.charAt(idx++);
        setTimeout(tipe, 70);
      }
    })();
  }

  // --- aplicar estilos de seções / cabeçalho / cards ---
  function atualizarEstilosDasSecoes(modoClaro) {
    // selecionar elementos
    const sobreTitulo = document.querySelectorAll('.sobre-titulo');
    const projetosTitulo = document.querySelectorAll('.projetos-titulo');
    const contatoTitulo = document.querySelectorAll('.contato-titulo');
    const menuLinks = document.querySelectorAll('.menu-link');
    const caixas = document.querySelectorAll('.sobre-caixa, .projetos-card, .form-caixa');
    const paragrafoProjetos = document.querySelectorAll('.paragrafo-projeto');
    const infoProjeto = document.querySelectorAll('.info-projeto');
    const cabecalho = document.querySelectorAll('.cabecalho');
    const btnForms = document.querySelectorAll('.btn-form');

    // garante transição suave
    applyTransitionToList([...sobreTitulo, ...projetosTitulo, ...contatoTitulo, ...menuLinks, ...caixas, ...paragrafoProjetos, ...infoProjeto, ...cabecalho, ...btnForms]);

    // ajusta cores/tipo para modo claro
    if (modoClaro) {
      sobreTitulo.forEach(e => e.style.color = '#0b0b0b');
      projetosTitulo.forEach(e => e.style.color = '#0b0b0b');
      contatoTitulo.forEach(e => e.style.color = '#0b0b0b');
      menuLinks.forEach(e => e.style.color = '#0b0b0b');

      caixas.forEach(c => {
        c.style.background = 'rgba(255,255,255,0.92)';
        c.style.color = '#111';
        c.style.border = '1px solid rgba(0,0,0,0.08)';
        c.style.boxShadow = '0 8px 30px rgba(0,0,0,0.08)';
      });

      paragrafoProjetos.forEach(p => {
        p.style.color = '#222';
        p.style.opacity = '0.95';
      });

      infoProjeto.forEach(h3 => h3.style.color = '#0b0b0b');

      cabecalho.forEach(h => {
        h.style.color = '#0b1726';
        // ajusta image border se existir
        h.querySelectorAll('img').forEach(img => {
          img.style.border = '4px solid rgba(0,0,0,0.06)';
          img.style.boxShadow = '0 10px 30px rgba(0,0,0,0.06)';
        });
      });

      btnForms.forEach(b => {
        b.style.background = 'linear-gradient(45deg, #3a46edff, #4f46e5)';
        b.style.color = '#fff';
        b.style.boxShadow = '0 8px 30px rgba(124,58,237,0.12)';
      });

      // nav background
      const nav = document.querySelector('.navegacao');
      if (nav) nav.style.backgroundColor = 'rgba(255,255,255,0.9)';
    } else {
      // reseta (remove estilos inline para voltar ao CSS original)
      [...sobreTitulo, ...projetosTitulo, ...contatoTitulo, ...menuLinks, ...paragrafoProjetos, ...infoProjeto].forEach(el => {
        if (el) {
          el.style.color = '';
          el.style.opacity = '';
        }
      });
      caixas.forEach(c => {
        c.style.background = '';
        c.style.color = '';
        c.style.border = '';
        c.style.boxShadow = '';
      });
      cabecalho.forEach(h => {
        h.style.color = '';
        h.querySelectorAll('img').forEach(img => {
          img.style.border = '';
          img.style.boxShadow = '';
        });
      });
      btnForms.forEach(b => {
        b.style.background = '';
        b.style.color = '';
        b.style.boxShadow = '';
      });
      const nav = document.querySelector('.navegacao');
      if (nav) nav.style.backgroundColor = 'rgba(15,23,42,0.8)';
    }
  }

  // --- aplicar tema (e salvar) ---
  function aplicarTema(modoClaro) {
    document.body.classList.toggle('claro', modoClaro);

    if (iconeImg) {
      iconeImg.src = modoClaro ? LUA : SOL;
      iconeImg.alt = modoClaro ? 'Lua' : 'Sol';
      // garante que a imagem esteja visível
      iconeImg.style.display = '';
      iconeImg.style.transition = 'transform 0.4s ease';
      if (modoClaro) iconeImg.style.transform = 'rotate(360deg)'; else iconeImg.style.transform = '';
    }

    canvas.style.background = modoClaro ? 'white' : 'black';
    fundoMatrix = modoClaro ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
    matrixColor = modoClaro ? 'black' : 'gradient';

    // velocidade: claro = mais suave
    speed = modoClaro ? 0.35 : 0.7;

    // cor global fallback
    document.body.style.color = modoClaro ? '#0b1726' : '';

    // atualiza seções/cabeçalho/cards
    atualizarEstilosDasSecoes(modoClaro);

    // salva escolha
    try { localStorage.setItem('modoClaro', modoClaro ? 'true' : 'false'); } catch (e) {}
  }

  // --- inicializa toggle (restaura tema salvo) ---
  (function initToggle() {
    const saved = localStorage.getItem('modoClaro');
    const startClaro = saved === 'true';
    if (toggle) toggle.checked = startClaro;
    aplicarTema(startClaro);

    // se não tiver toggle, cria listener defensivo (não quebra)
    if (toggle) {
      toggle.addEventListener('change', () => aplicarTema(toggle.checked));
    } else {
      console.warn('toggle-tema não encontrado - tema não ficará interativo.');
    }
  })();

  // --- start matrix ---
  // Ajusta fontSize para mobile
  fontSize = window.innerWidth < 600 ? 12 : 16;
  initMatrix();
  drawMatrix();
});

