/* PL recupera prova (28/11/2026): se a conexão com o gerador cair (rede móvel, navegador do Instagram/Facebook,
   tela bloqueada) ou o proxy responder 502/503/504, o gerador termina a prova mesmo assim e guarda a imagem pelo
   código req_id. Em vez de mostrar ALTA DEMANDA, o widget busca a prova pronta por até 3 min. */
window.__plFetchProva = async function (url, fd, repete500) {
  var req = fd.get && fd.get('req_id');
  if (!req) { req = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10); try { fd.append('req_id', req); } catch (_) {} }
  var t0 = Date.now();
  var tr = function (t, m) { try { window.__plTrace && window.__plTrace(t, m, { ms: Date.now() - t0, rede: (navigator.connection || {}).effectiveType || null }); } catch (_) {} };
  var busca = async function () {
    while (Date.now() - t0 < 180000) {
      await new Promise(function (r) { setTimeout(r, 3000); });
      try {
        var r = await fetch('https://n8n.segredosdodrop.com/webhook/pl-prova-resultado', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ req_id: req, inline: 1 }) });
        var d = await r.json();
        if (d && d.pronto && d.data) { var bin = atob(d.data), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return new Blob([arr], { type: d.mime || 'image/png' }); }
      } catch (_) {}
    }
    return null;
  };
  var comoResposta = function (bl) { return { ok: true, status: 200, statusText: 'OK', headers: { get: function () { return 'image/png'; } }, blob: function () { return Promise.resolve(bl); }, json: function () { return Promise.resolve({}); } }; };
  var res;
  try { res = await fetch(url, { method: 'POST', body: fd }); }
  catch (e) {
    var u1 = await busca();
    if (!u1) { tr('motivo da tela de erro', 'gerador: conexao caiu e a prova nao apareceu (' + String((e && e.message) || e) + ')'); throw e; }
    tr('prova recuperada', 'conexao caiu (' + String((e && e.message) || e) + ') - prova buscada pelo codigo');
    return comoResposta(u1);
  }
  if (repete500 && res.status === 500) { tr('gerador 500 - nova tentativa', 'repetindo a prova 1x'); try { res = await fetch(url, { method: 'POST', body: fd }); } catch (e2) { var u0 = await busca(); if (u0) return comoResposta(u0); throw e2; } }
  if (res.status === 502 || res.status === 503 || res.status === 504) {
    var u2 = await busca();
    if (u2) { tr('prova recuperada', 'HTTP ' + res.status + ' - prova buscada pelo codigo'); return comoResposta(u2); }
    tr('motivo da tela de erro', 'gerador: HTTP ' + res.status + ' e a prova nao apareceu');
  } else if (!res.ok && res.status !== 400 && res.status !== 401 && res.status !== 403) {
    tr('motivo da tela de erro', 'gerador: HTTP ' + res.status);
  }
  return res;
};
(function () {
    function toJpeg(file){return new Promise(function(res){try{var img=new Image();var u=URL.createObjectURL(file);img.onload=function(){URL.revokeObjectURL(u);var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h){res(file);return;}var sc=Math.min(1,1280/Math.max(w,h));var cw=Math.round(w*sc),ch=Math.round(h*sc);var c=document.createElement('canvas');c.width=cw;c.height=ch;c.getContext('2d').drawImage(img,0,0,cw,ch);c.toBlob(function(b){res(b||file);},'image/jpeg',0.92);};img.onerror=function(){URL.revokeObjectURL(u);res(file);};img.src=u;}catch(e){res(file);}});}

    function isValidBRPhone(nums) {
        function setErr(msg) {
            var el = document.getElementById('q-phone-error');
            if (el) el.textContent = msg;
        }
        if (nums.length < 10) { setErr('N\u00famero incompleto — informe DDD + n\u00famero'); return false; }
        if (nums.length > 11) { setErr('N\u00famero longo demais'); return false; }
        if (!/^[1-9][1-9]/.test(nums)) { setErr('DDD inv\u00e1lido'); return false; }
        if (nums.length === 11 && nums[2] !== '9') { setErr('Celular deve come\u00e7ar com 9 ap\u00f3s o DDD'); return false; }
        var local = nums.length === 11 ? nums.slice(3) : nums.slice(2);
        if (/^(\d)\1+$/.test(local)) { setErr('N\u00famero n\u00e3o parece real — confira'); return false; }
        if (/(\d)\1{5,}/.test(local)) { setErr('N\u00famero n\u00e3o parece real — confira'); return false; }
        if (/^(?:01234567|12345678|23456789|34567890|98765432|87654321|76543210|0123456789|1234567890)/.test(local)) { setErr('N\u00famero n\u00e3o parece real — confira'); return false; }
        return true;
    }


    // ─── SEO BACKLINK BADGE (mini logo discreto pro crawler do Google) ───
    (function() {
        function injectPLBadge() {
            try {
                if (document.querySelector('.pl-seo-badge')) return;
                var path = window.location.pathname;
                var isProduct = path.includes('/produto/') || path.includes('/produtos/') || path.includes('/products/') || path.includes('/p/') || document.querySelector('meta[property="og:type"][content="product"]');
                if (!isProduct) return;
                var b = document.createElement('div');
                b.className = 'pl-seo-badge';
                b.style.cssText = 'text-align:center;padding:4px 0;margin:0;opacity:0.5;line-height:1;';
                var a = document.createElement('a');
                a.href = 'https://provoulevou.com.br?utm_source=widget&utm_medium=lojista&utm_campaign=madui';
                a.target = '_blank';
                a.rel = 'noopener';
                a.title = 'Provador Virtual com IA por Provou Levou';
                a.style.cssText = 'display:inline-block;text-decoration:none;border:0;outline:0;';
                var img = document.createElement('img');
                img.src = 'https://i.ibb.co/MD3B4FQf/Logo-provou-preto-1.png';
                img.alt = 'Provador Virtual com IA por Provou Levou';
                img.style.cssText = 'height:12px;width:auto;border:0;display:block;';
                a.appendChild(img);
                b.appendChild(a);
                document.body.appendChild(b);
            } catch(e) {}
        }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectPLBadge);
        else injectPLBadge();
        setTimeout(injectPLBadge, 2500);
    })();


    const apiKey = "pl_live_fe5eeec96552b88148c104c106ec51ff7d07e65411e9a11874b66fcf0ea342a7";
    window.PROVOU_LEVOU_API_KEY = apiKey;

    const WEBHOOK_URL = 'https://n8n.segredosdodrop.com/webhook/quantic-materialize';
    const WEBHOOK_CHECK_LIMIT = 'https://n8n.segredosdodrop.com/webhook/madui-check-limit';
    const WEBHOOK_PIX = 'https://n8n.segredosdodrop.com/webhook/cacife-pix';
    const WEBHOOK_PIX_STATUS = 'https://n8n.segredosdodrop.com/webhook/cacife-pix-status';
    const LIMIT_PROVAS = 2;


    // ─── LOCK / UNLOCK SCROLL ────────────────────────────────────────────────────


    let scrollY = 0;


    function lockBodyScroll() {
        scrollY = window.scrollY;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.overflowY = 'scroll';
    }


    function unlockBodyScroll() {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.overflowY = '';
        window.scrollTo(0, scrollY);
    }


    // ─── ESTILOS ──────────────────────────────────────────────────────────────────


    const styles = `
        /* ── Fontes ── */
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

        :root {
            --q-primary: #000000;
            --q-bg: #ffffff;
            --q-border: #000000;
            --q-gray: #fafafa;
            --q-surface: #f7f6f4;
            --q-text: #000000;
            --q-text-light: #888888;
            --q-line: #e8e8e8;
            --q-danger: #cc3333;
            --font-display: 'Bebas Neue', sans-serif;
            --font-body: 'DM Sans', sans-serif;
        }

        /* ── Trigger (selo sobre foto) ── */
        @keyframes q-shake { 0%,50%,100%{transform:rotate(0deg)} 10%,30%{transform:rotate(-10deg)} 20%,40%{transform:rotate(10deg)} }
        .q-btn-trigger-ia {
            position: absolute; top: 40px; right: 15px; z-index: 100;
            background: transparent !important; border: none; padding: 0; cursor: pointer;
            width: 70px; height: 70px;
            display: flex; align-items: center; justify-content: center;
            filter: drop-shadow(0 3px 10px rgba(0,0,0,0.18));
            animation: q-shake 3s infinite;
            pointer-events: auto;
            transition: filter 0.2s, transform 0.2s;
        }
        .q-btn-trigger-ia:hover {
            filter: drop-shadow(0 6px 18px rgba(0,0,0,0.28));
            animation-play-state: paused;
            transform: scale(1.08) !important;
        }
        .q-btn-trigger-ia img { width: 100%; height: 100%; object-fit: contain; }

        /* ── Inline button (acima do comprar) ── */
        .q-btn-inline-provador {
            display: flex; align-items: center; justify-content: center; gap: 8px;
            width: 100%; padding: 14px 16px;
            background: var(--q-bg); color: var(--q-primary);
            border: 1.5px solid var(--q-primary); border-radius: 0;
            font-family: var(--font-body); font-size: 10px; font-weight: 600;
            letter-spacing: 2px; text-transform: uppercase;
            cursor: pointer; transition: background 0.25s, color 0.25s;
            margin-bottom: 10px; box-sizing: border-box;
        }
        .q-btn-inline-provador:hover { background: var(--q-primary); color: var(--q-bg); }

        /* ── Modal overlay ── */
        #q-modal-ia {
            display: none; position: fixed; inset: 0;
            background: rgba(255,255,255,0.96);
            backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
            z-index: 999999;
            align-items: flex-start; justify-content: center;
            font-family: var(--font-body);
            padding: 20px 12px;
        }

        /* ── Card ── */
        .q-card-ia {
            background: var(--q-bg);
            width: 100%; max-width: 460px;
            padding: 0; position: relative;
            color: var(--q-text);
            border: 1.5px solid var(--q-border);
            max-height: 94vh;
            display: flex; flex-direction: column;
            overflow: hidden;
            box-shadow: 0 12px 40px rgba(0,0,0,0.08);
        }

        .q-content-scroll {
            padding: 28px 22px 24px;
            overflow-y: auto;
            flex: 1;
            text-align: center;
        }

        .q-close-ia {
            position: absolute; top: 14px; right: 14px;
            background: transparent; border: none;
            color: var(--q-text); cursor: pointer;
            font-size: 28px; line-height: 1; font-weight: 300;
            z-index: 300; padding: 0; width: 32px; height: 32px;
            display: flex; align-items: center; justify-content: center;
            transition: opacity 0.2s;
        }
        .q-close-ia:hover { opacity: 0.6; }

        /* ── Header (logo + título) ── */
        #q-header-provador {
            margin-bottom: 22px;
            padding-bottom: 18px;
            border-bottom: 1px solid var(--q-line);
        }
        #q-header-provador h1 {
            margin: 0 0 12px 0;
            font-family: var(--font-display);
            font-size: 32px;
            letter-spacing: 4px;
            color: var(--q-primary);
            text-transform: uppercase;
            font-weight: 400;
            line-height: 1;
        }

        /* ── Form ── */
        .q-lead-form {
            margin: 0 0 12px;
            display: flex; flex-direction: column; gap: 14px;
            text-align: left;
        }
        .q-group { flex: 1; }
        .q-group label {
            display: block;
            font-size: 10px; font-weight: 600;
            letter-spacing: 2px; text-transform: uppercase;
            color: var(--q-text-light);
            margin-bottom: 8px;
        }
        .q-input {
            width: 100%;
            padding: 14px 14px; margin: 0;
            background: var(--q-surface);
            border: 1.5px solid transparent;
            border-bottom: 1.5px solid var(--q-line);
            border-radius: 0;
            font-size: 16px !important;
            font-family: var(--font-body); font-weight: 400;
            color: var(--q-text); outline: none;
            -webkit-appearance: none; appearance: none;
            transition: border-color 0.2s, background 0.2s;
            box-sizing: border-box;
        }
        .q-input:focus {
            border-color: var(--q-primary);
            background: var(--q-bg);
        }
        .q-input::placeholder { color: #bbb; }

        .q-status-msg {
            display: none;
            font-size: 11px; color: var(--q-danger);
            font-weight: 500; margin-top: 6px;
            letter-spacing: 0.3px;
        }

        /* ── Size group inline (altura+peso) ── */
        .q-size-group {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
        }

        /* ── Provas restantes counter ── */
        .q-provas-msg:empty { display: none; }
        .q-provas-msg {
            font-size: 13px; margin-top: 10px; letter-spacing: 0.3px;
            color: var(--q-primary); font-weight: 500;
            background: var(--q-surface);
            border: 1px solid var(--q-line);
            border-radius: 6px;
            padding: 10px 14px;
            text-align: center;
            transition: background 0.2s, color 0.2s, border-color 0.2s;
        }
        .q-provas-msg.is-warn {
            color: var(--q-danger);
            background: rgba(204,51,51,0.08);
            border-color: rgba(204,51,51,0.3);
            font-weight: 600;
        }

        /* ── PIX modal step ── */
        #q-step-pix {
            display: none; padding: 28px 22px; text-align: center;
            flex-direction: column; gap: 14px; align-items: stretch;
        }
        #q-step-pix h2 {
            font-family: var(--font-display);
            font-size: 24px; letter-spacing: 3px;
            color: var(--q-primary); text-transform: uppercase;
            font-weight: 400; line-height: 1;
            margin: 0;
        }
        .q-pix-subtitle {
            font-size: 13px; color: var(--q-text-light);
            line-height: 1.5; margin: 0;
        }
        .q-pix-qr {
            background: #fff; padding: 16px;
            display: flex; align-items: center; justify-content: center;
            border: 1.5px solid var(--q-line);
            border-radius: 4px;
            margin: 8px 0;
        }
        .q-pix-qr img {
            width: 200px; height: 200px; display: block;
        }
        .q-pix-copiacola {
            display: flex; gap: 6px; align-items: stretch;
        }
        .q-pix-copiacola input {
            flex: 1; padding: 10px;
            font-family: ui-monospace, monospace; font-size: 11px;
            border: 1.5px solid var(--q-line);
            background: var(--q-surface);
            border-radius: 4px;
            outline: none;
        }
        .q-pix-copiacola button {
            padding: 10px 16px;
            background: var(--q-primary); color: var(--q-bg);
            border: none; border-radius: 4px;
            font-family: var(--font-body); font-size: 11px;
            font-weight: 600; letter-spacing: 1px; text-transform: uppercase;
            cursor: pointer;
        }
        .q-pix-status {
            font-size: 13px; font-weight: 600;
            padding: 12px; border-radius: 4px;
        }
        .q-pix-status.q-pix-waiting {
            background: var(--q-surface); color: var(--q-text-light);
            animation: q-pix-pulse 1.5s infinite ease-in-out;
        }
        .q-pix-status.q-pix-approved {
            background: #e8f5e8; color: #2e7d32;
        }
        @keyframes q-pix-pulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        .q-pix-cancel {
            font-size: 12px; color: var(--q-text-light);
            text-decoration: underline; cursor: pointer;
            margin: 0; text-align: center;
        }

        /* ── Face frame (Cacife-style) ── */
        @keyframes q-frame-pulse { 0%,100%{opacity:0.3} 50%{opacity:0.7} }
        .q-face-frame {
            position: relative; width: 200px; height: 260px;
            margin: 16px auto 18px; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            overflow: hidden; background: var(--q-surface);
            border-radius: 4px;
            transition: transform 0.2s;
        }
        .q-face-frame:hover { transform: scale(1.015); }
        .q-face-frame img {
            width: 100%; height: 100%; object-fit: cover; display: none;
        }
        .q-face-frame img[src]:not([src=""]) { display: block; }
        .q-face-placeholder {
            display: flex; flex-direction: column;
            align-items: center; gap: 8px;
        }
        .q-face-placeholder i { font-size: 80px; color: #d4d4d4; }
        .q-face-corner {
            position: absolute; width: 20px; height: 20px;
            border-color: var(--q-primary); border-style: solid;
            transition: border-color 0.2s;
        }
        .q-face-corner-tl { top: 0; left: 0; border-width: 2px 0 0 2px; }
        .q-face-corner-tr { top: 0; right: 0; border-width: 2px 2px 0 0; }
        .q-face-corner-bl { bottom: 0; left: 0; border-width: 0 0 2px 2px; }
        .q-face-corner-br { bottom: 0; right: 0; border-width: 0 2px 2px 0; }

        /* ── Upload buttons (Cacife-style) ── */
        .q-upload-btns {
            display: grid; grid-template-columns: 1fr 1fr;
            gap: 8px; width: 100%; margin-bottom: 18px;
        }
        .q-upload-btn {
            display: flex; align-items: center; justify-content: center; gap: 7px;
            padding: 12px 8px;
            border: 1.5px solid var(--q-line);
            background: transparent; color: var(--q-primary);
            font-family: var(--font-body); font-size: 12px; font-weight: 500;
            cursor: pointer; transition: border-color 0.2s, background 0.2s;
            border-radius: 4px;
        }
        .q-upload-btn:hover {
            border-color: var(--q-primary);
            background: var(--q-surface);
        }
        .q-upload-btn i { font-size: 16px; }

        /* ── Tips grid ── */
        .q-tips-grid {
            display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
            padding: 14px 0; margin: 14px 0;
            border-top: 1px solid var(--q-line);
            border-bottom: 1px solid var(--q-line);
        }
        .q-tip-item {
            display: flex; flex-direction: column;
            align-items: center; gap: 6px;
            font-size: 9px; font-weight: 600;
            letter-spacing: 1px; text-transform: uppercase;
            color: var(--q-text-light);
        }
        .q-tip-item i { color: var(--q-primary); font-size: 22px; }

        /* ── Buttons ── */
        .q-btn-black {
            background: var(--q-primary); color: var(--q-bg);
            border: 1.5px solid var(--q-primary);
            width: 100%; padding: 16px;
            font-family: var(--font-body); font-weight: 600;
            font-size: 11px; letter-spacing: 2px; text-transform: uppercase;
            cursor: pointer; margin-top: 16px;
            transition: background 0.25s, color 0.25s, transform 0.15s;
        }
        .q-btn-black:not(:disabled):hover {
            background: var(--q-bg); color: var(--q-primary);
        }
        .q-btn-black:disabled {
            background: var(--q-gray); color: #999;
            border-color: var(--q-gray); cursor: not-allowed;
        }

        .q-btn-outline {
            background: transparent; color: var(--q-primary);
            border: 1.5px solid var(--q-primary);
            width: 100%; padding: 14px;
            font-family: var(--font-body); font-weight: 600;
            font-size: 11px; letter-spacing: 2px; text-transform: uppercase;
            cursor: pointer; margin-top: 8px;
            transition: background 0.25s, color 0.25s;
        }
        .q-btn-outline:hover { background: var(--q-primary); color: var(--q-bg); }

        .q-btn-buy {
            background: var(--q-primary); color: var(--q-bg);
            border: 1.5px solid var(--q-primary);
            width: 100%; padding: 18px;
            font-family: var(--font-body); font-weight: 600;
            font-size: 12px; letter-spacing: 2px; text-transform: uppercase;
            cursor: pointer; margin-bottom: 10px;
            transition: background 0.25s, color 0.25s;
        }
        .q-btn-buy:hover { background: var(--q-bg); color: var(--q-primary); }

        /* ── Confirm step ── */
        .q-confirm-box {
            padding: 24px 12px;
            text-align: center;
        }
        #q-step-confirm h2 {
            font-family: var(--font-display);
            font-size: 24px; letter-spacing: 3px;
            text-transform: uppercase; color: var(--q-primary);
            margin: 0 0 14px;
        }

        /* ── Result step ── */
        #q-step-result {
            display: none;
            flex-direction: column;
            gap: 20px; align-items: stretch;
        }
        #q-result-img-col { width: 100%; margin-bottom: 0; }
        #q-result-img-col img {
            width: 100%; max-height: 60vh;
            object-fit: contain; display: block;
        }
        #q-result-actions-col {
            display: flex; flex-direction: column; gap: 8px;
        }
        /* Desktop: imagem à esquerda, recomendação + ações à direita */
        @media (min-width: 720px) {
            #q-step-result {
                flex-direction: row !important;
                align-items: flex-start;
                gap: 28px;
            }
            #q-result-img-col {
                flex: 1 1 55%;
                max-width: 55%;
            }
            #q-result-actions-col {
                flex: 1 1 45%;
                max-width: 45%;
            }
        }
        .q-res-title {
            font-family: var(--font-display);
            font-size: 22px; letter-spacing: 3px;
            text-transform: uppercase; color: var(--q-primary);
            display: block; text-align: center;
            margin: 12px 0 6px;
        }
        .q-res-subtitle {
            font-size: 12px; color: var(--q-text-light);
            letter-spacing: 0.5px; text-align: center;
            margin-bottom: 14px;
        }

        /* ── Recommended size box ── */
        .q-size-result {
            background: var(--q-surface);
            border: 1.5px solid var(--q-line);
            border-radius: 0;
            padding: 18px 14px;
            text-align: center;
            margin: 10px 0;
        }
        .q-size-result label {
            font-size: 10px; font-weight: 600;
            letter-spacing: 2px; text-transform: uppercase;
            color: var(--q-text-light);
            display: block; margin-bottom: 8px;
        }
        #q-size-value {
            font-family: var(--font-display);
            font-size: 56px; letter-spacing: 4px;
            color: var(--q-primary); display: block;
            line-height: 1; font-weight: 400;
        }

        /* ── Loading com transição texto/logo ── */
        @keyframes q-slide { from{transform:translateX(-100%)} to{transform:translateX(100%)} }
        @keyframes q-alt-show { 0%,5%{opacity:0;transform:translateY(6px)} 15%,45%{opacity:1;transform:translateY(0)} 55%,100%{opacity:0;transform:translateY(-6px)} }
        @keyframes q-alt-hide { 0%,55%{opacity:0;transform:translateY(6px)} 65%,95%{opacity:1;transform:translateY(0)} 100%{opacity:0;transform:translateY(-6px)} }
        #q-loading-box {
            display: none; padding: 40px 20px; text-align: center;
            flex-direction: column; align-items: center; justify-content: center;
            min-height: 280px; gap: 22px;
        }
        .q-loading-texts {
            position: relative; height: 38px; width: 100%;
            display: flex; align-items: center; justify-content: center;
            margin-bottom: 8px;
        }
        .q-loading-t1, .q-loading-t2 {
            position: absolute; width: 100%;
            display: flex; align-items: center; justify-content: center; gap: 10px;
        }
        .q-loading-t1 {
            font-family: var(--font-display); font-size: 20px; letter-spacing: 4px;
            text-transform: uppercase; color: var(--q-primary);
            animation: q-alt-show 3.6s ease-in-out infinite;
        }
        .q-loading-t2 {
            animation: q-alt-hide 3.6s ease-in-out infinite;
            text-decoration: none; opacity: 0;
        }
        .q-loading-t2 span {
            font-size: 12px; letter-spacing: 2px; text-transform: uppercase;
            color: var(--q-text-light); font-family: var(--font-body);
        }
        .q-loading-t2 img { height: 22px; width: auto; opacity: 0.85; }
        .q-loading-bar { height: 2px; background: var(--q-line); width: 100%; position: relative; overflow: hidden; }
        .q-loading-bar > div {
            position: absolute; top: 0; left: 0; height: 100%; width: 35%;
            background: var(--q-primary); animation: q-slide 1.4s infinite linear;
        }

        /* ── Badge ── */
        .q-badge-novidade {
            display: inline-block;
            background: var(--q-primary); color: var(--q-bg);
            font-size: 9px; font-weight: 700;
            letter-spacing: 2px; text-transform: uppercase;
            padding: 4px 8px; margin-bottom: 8px;
        }

        /* ── Powered by footer ── */
        .q-powered-footer {
            display: flex; align-items: center; justify-content: center;
            gap: 10px;
            font-size: 11px; font-weight: 500;
            letter-spacing: 1.5px; text-transform: uppercase;
            color: var(--q-text-light);
            margin-top: 18px; padding: 16px 0 8px;
            border-top: 1px solid var(--q-line);
            text-decoration: none;
            flex-shrink: 0;
            min-height: 40px;
            overflow: visible;
        }
        .q-powered-footer span { white-space: nowrap; }
        .q-quantic-logo {
            height: 16px; width: auto;
            max-width: 120px;
            opacity: 0.95;
            object-fit: contain;
            display: inline-block;
            flex-shrink: 0;
        }

        /* ── Photo selector ── */
        #q-photo-selector-group {
            margin: 14px 0;
        }

        /* ── Result mode (mais largo pra acomodar 2 colunas no desktop) ── */
        .q-card-ia.is-result {
            max-width: 600px;
        }
        @media (min-width: 768px) {
            .q-card-ia.is-result {
                max-width: 880px;
            }
        }
    `;


    const stampImageHTML = `<img src="https://cdn.shopify.com/s/files/1/0636/6334/1746/files/logo_provador.png?v=1772494793" alt="Provador Virtual" style="width:100%;height:100%;object-fit:contain;">`;


    const html = `
        <div id="q-modal-ia">
            <div class="q-card-ia">
                <button type="button" class="q-close-ia" id="q-close-btn">&times;</button>
                <div class="q-content-scroll">
                    <div id="q-header-provador">
                        <h1 style="margin:0 0 6px 0;font-size:16px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Provador Virtual</h1>
                        <div style="margin:0;text-align:center;">
                            <img src="https://acdn-us.mitiendanube.com/stores/005/736/640/themes/common/logo-164572917-1751035330-b4cfebbd24f987283d6cc623102b30db1751035330-640-0.webp" alt="MADUI" style="height:75px;width:auto;display:inline-block;">
                        </div>
                    </div>
                    <div id="q-step-upload">
                        <div class="q-lead-form">
                            <div class="q-group">
                                <label>Seu Celular</label>
                                <input type="tel" id="q-phone" class="q-input" placeholder="(11) 99999-9999" maxlength="15">
                                <div id="q-phone-error" class="q-status-msg">Insira um numero valido</div>
                                <div id="q-provas-restantes" class="q-provas-msg"></div>
                            </div>
                            <div id="q-size-fields" style="display:block;">
                                <div class="q-size-group">
                                    <div class="q-group">
                                        <label>Altura (cm)</label>
                                        <input type="number" id="q-height" class="q-input" placeholder="175" min="140" max="220">
                                    </div>
                                    <div class="q-group">
                                        <label>Peso (kg)</label>
                                        <input type="number" id="q-weight" class="q-input" placeholder="70" min="30" max="200">
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div id="q-photo-selector-group" style="display:none;">
                            <div id="q-product-images-container"></div>
                        </div>
                        <p style="margin:15px 0 5px;font-size:9px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--q-text-light);text-align:center;">Sua foto deve seguir estes requisitos:</p>
                        <div class="q-tips-grid" style="margin-top:0;">
                            <div class="q-tip-item"><i class="ph ph-t-shirt"></i><span>Com Roupa</span></div>
                            <div class="q-tip-item"><i class="ph ph-person"></i><span>Corpo Inteiro</span></div>
                            <div class="q-tip-item"><i class="ph ph-sun"></i><span>Boa Luz</span></div>
                        </div>
                        <!-- Face frame (estilo Cacife) -->
                        <div class="q-face-frame" id="q-trigger-upload">
                            <div class="q-face-corner q-face-corner-tl"></div>
                            <div class="q-face-corner q-face-corner-tr"></div>
                            <div class="q-face-corner q-face-corner-bl"></div>
                            <div class="q-face-corner q-face-corner-br"></div>
                            <img id="q-pre-img" alt="Sua foto">
                            <div class="q-face-placeholder" id="q-face-placeholder">
                                <i class="ph ph-user-circle" style="font-size:80px;color:#d4d4d4;"></i>
                            </div>
                            <input type="file" id="q-real-input" accept="image/*" style="display:none">
                        </div>
                        <!-- Upload buttons -->
                        <div class="q-upload-btns">
                            <button class="q-upload-btn" id="q-btn-camera" type="button">
                                <i class="ph ph-camera"></i> Tirar foto
                            </button>
                            <button class="q-upload-btn" id="q-btn-gallery" type="button">
                                <i class="ph ph-image"></i> Da galeria
                            </button>
                        </div>
                        <label style="display:flex;align-items:flex-start;gap:8px;margin-top:10px;cursor:pointer;font-size:11px;line-height:1.4;color:#64748b;justify-content:center;text-align:center;">
                            <input type="checkbox" id="q-accept-terms" style="margin-top:2px;cursor:pointer;accent-color:#000;">
                            Ao continuar, concordo com os <a href="http://provoulevou.com.br/termos.html" target="_blank" style="color:#000;text-decoration:underline;">Termos e Condicoes</a>
                        </label>
                        <button class="q-btn-black" id="q-btn-generate">Ver no meu corpo</button>
                    </div>

                    <div id="q-step-confirm" style="display:none;pointer-events:none;">
                        <div class="q-confirm-box">
                            <h2 style="margin:0 0 30px 0;font-size:16px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#000;line-height:1.4;">Sua foto segue estes requisitos?</h2>
                            <div class="q-tips-grid" style="margin-bottom:35px;border-top:none;border-bottom:none;padding:0;">
                                <div class="q-tip-item"><i class="ph ph-t-shirt" style="font-size:24px;"></i><span style="font-size:8px;">Com Roupa</span></div>
                                <div class="q-tip-item"><i class="ph ph-person" style="font-size:24px;"></i><span style="font-size:8px;">Corpo Inteiro</span></div>
                                <div class="q-tip-item"><i class="ph ph-sun" style="font-size:24px;"></i><span style="font-size:8px;">Boa Luz</span></div>
                            </div>
                            <button class="q-btn-black" id="q-btn-confirm-yes" style="margin-top:0;padding:20px 0;">SIM, GERAR FOTO</button>
                            <button class="q-btn-outline" id="q-btn-confirm-no" style="margin-top:15px;border-color:#ef4444;color:#ef4444;padding:18px 0;background:none;">NAO, QUERO TROCAR</button>
                        </div>
                    </div>

                    <!-- PIX step (Cacife-style) -->
                    <div id="q-step-pix">
                        <h2>Prova Extra</h2>
                        <p class="q-pix-subtitle">Limite de provas de hoje atingido.<br>Pague R$1 via PIX para mais uma:</p>
                        <p style="font-size:11px;color:var(--q-text-light);margin:4px 0 0;line-height:1.5;text-align:center;">&#8505;&#65039; Cobran&#231;a feita pela Provou Levou, n&#227;o pela loja</p>
                        <div class="q-pix-qr"><img id="q-pix-qr-img" alt="QR Code PIX"></div>
                        <div class="q-pix-copiacola">
                            <input type="text" id="q-pix-code" readonly placeholder="C&#243;digo PIX...">
                            <button id="q-pix-copy-btn" type="button">Copiar</button>
                        </div>
                        <div id="q-pix-status-msg" class="q-pix-status q-pix-waiting">Aguardando pagamento...</div>
                        <p class="q-pix-cancel" id="q-pix-cancel">Cancelar</p>
                    </div>

                    <div id="q-loading-box">
                        <div class="q-loading-texts">
                            <div class="q-loading-t1">Gerando sua prova...</div>
                            <a href="https://provoulevou.com.br?utm_source=widget&utm_medium=lojista&utm_campaign=madui" target="_blank" class="q-loading-t2">
                                <span>Powered by</span>
                                <img src="https://i.ibb.co/MD3B4FQf/Logo-provou-preto-1.png" alt="Provou Levou">
                            </a>
                        </div>
                        <div class="q-loading-bar"><div></div></div>
                    </div>

                    <div id="q-step-result" style="display:none;">
                        <div id="q-result-img-col" style="border:1px solid var(--q-border);background:var(--q-gray);">
                            <img id="q-final-view-img" style="width:100%;height:auto;display:block;">
                        </div>
                        <div id="q-result-actions-col">
                            <div id="q-provas-restantes-result" class="q-provas-msg" style="text-align:center;margin-bottom:8px;"></div>
                            <span class="q-res-title" style="display:none;">Provador Virtual</span>
                            <span class="q-res-subtitle" style="display:none;">Visualize como a peca fica em voce</span>
                            <div id="q-size-result" class="q-size-result" style="display:none;margin-bottom:20px;">
                                <span>Tamanho recomendado</span>
                                <strong id="q-size-value"></strong>
                            </div>
                            <button class="q-btn-buy" id="q-btn-back">Voltar ao Produto</button>
                            <p style="margin-top:20px;font-size:10px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--q-text-light);cursor:pointer;text-decoration:underline;text-underline-offset:4px;" id="q-retry-btn">Tentar outra foto</p>
                        </div>
                    </div>
                </div>
                <a href="https://provoulevou.com.br?utm_source=widget&utm_medium=lojista&utm_campaign=madui" target="_blank" class="q-powered-footer">
                    <span>Powered by</span>
                    <img src="https://i.ibb.co/MD3B4FQf/Logo-provou-preto-1.png" class="q-quantic-logo" alt="Provou Levou - Provador Virtual com IA">
                </a>
            </div>
        </div>
    `;


    // Detecta tipo do produto a partir do título. Mantida no escopo do módulo
    // para poder pular a inicialização do provador em acessórios.
    function detectProductTypeFromTitle() {
        const raw = (
            document.querySelector('h1.js-product-name, .js-product-name, h1')?.innerText ||
            document.querySelector('meta[property="og:title"]')?.content ||
            document.title || ''
        ).toLowerCase();
        const txt = raw.normalize('NFD').replace(/[̀-ͯ]/g, '');
        if (/\b(garrafa|garrafinha|cantil|squeeze|meia|meias|headband|faixa|necessaire|bolsa|mochila|toalha|tapete|colchonete)\b/.test(txt)) return 'none';
        if (/\b(macaquinho|macacao|body|vestido|jardineira|conjunto)\b/.test(txt)) return 'full';
        if (/\b(calca|legging|bermuda|short|shorts|saia)\b/.test(txt)) return 'bottom';
        if (/\b(top|blusa|cropped|regata|camiseta|camisa|sutia|jaqueta|casaco)\b/.test(txt)) return 'top';
        return 'full';
    }

    function init() {
        // --- CHECAGEM DE PLANO (endpoint central pl-plano-check): plano do mês estourado + interruptor ligado => esconde o provador ---
        try {
            fetch('https://n8n.segredosdodrop.com/webhook/pl-plano-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dominio: location.hostname }) })
                .then(function (r) { return r.json(); })
                .then(function (d) {
                    if (!d || d.plan_limit !== true) return;
                    window.__plPlanLimit = true;
                    try { var st = document.createElement('style'); st.id = 'pl-plan-limit-hide'; st.textContent = '#q-open-ia,.q-btn-trigger-ia,.q-btn-inline-provador,#q-modal-ia{display:none !important}'; document.head.appendChild(st); } catch (_) {}
                    try { document.querySelectorAll('#q-open-ia,.q-btn-trigger-ia,.q-btn-inline-provador,#q-modal-ia').forEach(function (el) { el.style.setProperty('display', 'none', 'important'); }); } catch (_) {}
                })
                .catch(function () {});
        } catch (_) {}
        // Acessórios (garrafa, meia, etc) não usam o provador virtual.
        if (detectProductTypeFromTitle() === 'none') return;

        const fontLink = document.createElement('link');
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);

        if (!window.phosphorIconsLoaded) {
            const ph = document.createElement('script');
            ph.src = 'https://unpkg.com/@phosphor-icons/web@2.1.2';
            document.head.appendChild(ph);
            window.phosphorIconsLoaded = true;
        }

        const styleTag = document.createElement('style');
        styleTag.textContent = styles;
        document.head.appendChild(styleTag);

        const modalContainer = document.createElement('div');
        modalContainer.insertAdjacentHTML('afterbegin', html);
        document.body.appendChild(modalContainer);

        const openBtn = document.createElement('button');
        openBtn.className = 'q-btn-trigger-ia';
        openBtn.id = 'q-open-ia';
        openBtn.setAttribute('aria-label', 'Abrir Provador Virtual');
        openBtn.insertAdjacentHTML('afterbegin', stampImageHTML);

        // Nuvemshop: usar APENAS o container externo .product-images
        // (NAO mexer no .product-images-slider/Swiper interno — quebra o carrossel)
        const galleryEl = document.querySelector('.product-images');
        if (galleryEl) {
            if (window.getComputedStyle(galleryEl).position === 'static') galleryEl.style.position = 'relative';
            // .product-images nao tem overflow:hidden por padrao, entao o selo aparece sem precisar mexer
            openBtn.style.zIndex = '999';
            galleryEl.appendChild(openBtn);
        } else {
            openBtn.style.cssText = 'position:fixed;bottom:100px;right:15px;z-index:9999;width:70px;height:70px;';
            document.body.appendChild(openBtn);
        }

        // ── Botao inline ──
        const inlineWrapper = document.createElement('div');
        inlineWrapper.className = 'q-inline-wrapper';
        inlineWrapper.insertAdjacentHTML('afterbegin', '<div class="q-badge-novidade">Novidade!</div><button type="button" class="q-btn-inline-provador">PROVADOR VIRTUAL</button>');
        const inlineBtn = inlineWrapper.querySelector('.q-btn-inline-provador');

        // Madui: o botao Comprar fica em CSS Grid (.grid grid-auto-1), entao
        // inserir antes dele quebra o layout. Solucao: colocar abaixo do "Guia de Medidas"
        const sizeGuideLink = document.querySelector('a[data-target="#size-guide-modal"], a[data-modal-url="modal-fullscreen-size-guide"]');
        if (sizeGuideLink) {
            sizeGuideLink.parentElement.insertBefore(inlineWrapper, sizeGuideLink.nextSibling);
        }

        const modal = document.getElementById('q-modal-ia');
        const genBtn = document.getElementById('q-btn-generate');
        const confirmStep = document.getElementById('q-step-confirm');
        const confirmBtnYes = document.getElementById('q-btn-confirm-yes');
        const confirmBtnNo = document.getElementById('q-btn-confirm-no');
        const uploadStep = document.getElementById('q-step-upload');
        const closeBtn = document.getElementById('q-close-btn');
        const backBtn = document.getElementById('q-btn-back');
        const retryBtn = document.getElementById('q-retry-btn');
        const realInput = document.getElementById('q-real-input');
        const triggerUpload = document.getElementById('q-trigger-upload');
        const phoneInput = document.getElementById('q-phone');

        // ── Pré-preenche último número usado (localStorage) ──
        const _PL_LAST_PHONE = 'pl_last_phone';
        try {
            const saved = localStorage.getItem(_PL_LAST_PHONE);
            if (saved && /^\d{10,11}$/.test(saved)) {
                const m = saved.match(/(\d{2})(\d{4,5})(\d{4})/);
                if (m) phoneInput.value = '(' + m[1] + ') ' + m[2] + '-' + m[3];
            }
        } catch (_) {}
        function _savePhoneIfValid() {
            const nums = phoneInput.value.replace(/\D/g, '');
            if (/^\d{10,11}$/.test(nums)) {
                try { localStorage.setItem(_PL_LAST_PHONE, nums); } catch (_) {}
            }
        }
        phoneInput.addEventListener('blur', _savePhoneIfValid);
        const heightInput = document.getElementById('q-height');
        const weightInput = document.getElementById('q-weight');

        // Recomendação de tamanho ativada para Madui (tabela oficial de medidas).
        const SHOW_SIZE = true;

        // Estima busto/cintura/quadril a partir de altura+peso (mulher adulta).
        // Mesmas fórmulas usadas no provador da Mariana Cardoso, baseadas em IMC.
        function estimarMedidas(altura, peso) {
            if (altura < 3) altura *= 100; // permite digitar 1.65 ou 165
            const imc = peso / Math.pow(altura / 100, 2);
            const dh = altura - 165; // diferença em relação à altura média
            const cintura = 2.1 * imc + 0.05 * dh + 24;
            const busto   = 2.05 * imc + 0.08 * dh + 43;
            const quadril = 1.8 * imc + 0.06 * dh + 58;
            return { cintura, busto, quadril };
        }

        // Tabela oficial Madui (P=36-38, M=40-42, G=44-46) — em cm
        const MADUI_SIZES = [
            { label: 'P', busto: [70, 89],  cintura: [62, 70], quadril: [88, 98]  },
            { label: 'M', busto: [90, 98],  cintura: [70, 80], quadril: [98, 106] },
            { label: 'G', busto: [98, 105], cintura: [78, 86], quadril: [106, 114] },
        ];

        // Reutiliza a detecção definida em escopo de módulo.
        const detectProductType = detectProductTypeFromTitle;

        // Quais medidas avaliar por tipo de peça (mantém só as relevantes).
        const TYPE_MEASURES = {
            top:    ['busto', 'cintura'],
            bottom: ['cintura', 'quadril'],
            full:   ['busto', 'cintura', 'quadril'],
        };

        function recommendSize(height, weight) {
            const h = parseFloat(height);
            const w = parseFloat(weight);
            if (!h || !w) return '';
            const type = detectProductType();
            if (type === 'none') return ''; // acessório: não recomenda
            const med = estimarMedidas(h, w);
            const fields = TYPE_MEASURES[type];
            // Para cada medida relevante, encontra o índice da menor faixa que comporta o valor.
            function findIdx(field) {
                const val = med[field];
                for (let i = 0; i < MADUI_SIZES.length; i++) {
                    if (val <= MADUI_SIZES[i][field][1]) return i;
                }
                return MADUI_SIZES.length - 1;
            }
            const indices = fields.map(findIdx);
            // Pega o maior índice — garante conforto: se uma medida pede G, vai G.
            const finalIdx = Math.max(...indices);
            return MADUI_SIZES[finalIdx].label;
        }

        function showSizeRecommendation() {
            if (!SHOW_SIZE) return;
            const size = recommendSize(heightInput.value, weightInput.value);
            const resultEl = document.getElementById('q-size-result');
            const valueEl = document.getElementById('q-size-value');
            if (size) {
                valueEl.textContent = size;
                resultEl.style.display = 'block';
            } else {
                resultEl.style.display = 'none';
            }
        }

        // Em acessórios (garrafa, meia, etc) não pedimos altura/peso —
        // só serviria pra recomendar tamanho, e essa peça não tem tabela P/M/G.
        if (detectProductType() === 'none') {
            const sf = document.getElementById('q-size-fields');
            if (sf) sf.style.display = 'none';
        }

        let userPhoto = null;
        let selectedProductImg = '';

        function extractProductImages() {
            const invalidKeywords = ['provador', 'logo', 'provoulevou', 'icon', 'play', 'video', 'badge', 'whatsapp', 'tabela', 'medidas'];
            const allImgs = document.querySelectorAll(
                '.js-product-slide-img, .product-slider-image, ' +
                '.product-images img, .product-images-slider img, ' +
                '.js-product-thumb img, .product-thumb img, ' +
                '.js-product-slide img'
            );
            const seen = new Set();
            const urls = [];
            allImgs.forEach(img => {
                // Nuvemshop usa data-image-large para versao grande
                let src = img.dataset?.imageLarge || img.dataset?.src || img.src || '';
                if (!src || src.includes('data:image')) return;
                if (invalidKeywords.some(kw => src.toLowerCase().includes(kw))) return;
                // Normaliza para URL absoluta
                if (src.startsWith('//')) src = 'https:' + src;
                const clean = src.split('?')[0];
                if (seen.has(clean)) return;
                seen.add(clean);
                if (img.naturalWidth > 100 || img.width > 100 || src.includes('mitiendanube') || src.includes('tiendanube') || src.includes('nuvemshop')) {
                    urls.push(src);
                }
            });
            if (urls.length === 0) {
                const og = document.querySelector('meta[property="og:image"]')?.content;
                if (og) urls.push(og);
            }
            return urls.slice(0, 15);
        }

        function populateProductPicker() {
            try {
                const imgs = extractProductImages();
                const container = document.getElementById('q-product-images-container');
                const group = document.getElementById('q-photo-selector-group');
                if (!container || !group) return;
                container.textContent = '';
                // Madui: seletor de foto desativado, sempre usa a primeira imagem
                group.style.display = 'none';
                selectedProductImg = imgs[0] || '';
                return;
                // (codigo abaixo permanece como referencia mas nunca executa)
                const defaultIdx = imgs.length > 1 ? 1 : 0;
                selectedProductImg = imgs[defaultIdx];

                imgs.forEach((url, i) => {
                    const box = document.createElement('div');
                    box.style.cssText = 'width:70px; height:90px; border: 2px solid ' + (i === defaultIdx ? 'var(--q-primary)' : 'var(--q-gray)') + '; border-radius:4px; overflow:hidden; cursor:pointer; opacity: ' + (i === defaultIdx ? '1' : '0.5') + '; transition: 0.3s;';
                    const img = document.createElement('img');
                    img.src = url;
                    img.style.cssText = 'width:100%; height:100%; object-fit:cover;';
                    box.appendChild(img);
                    box.addEventListener('click', () => {
                        selectedProductImg = url;
                        [...container.children].forEach(child => {
                            child.style.borderColor = 'var(--q-gray)';
                            child.style.opacity = '0.5';
                        });
                        box.style.borderColor = 'var(--q-primary)';
                        box.style.opacity = '1';
                    });
                    container.appendChild(box);
                });
            } catch(_) {}
        }

        function openModal() { populateProductPicker(); modal.style.display = 'flex'; lockBodyScroll(); }
        function closeModal() { modal.style.display = 'none'; unlockBodyScroll(); }

        // Bloqueia mousedown/pointerdown para impedir lightbox da Shopify
        ['mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(evt => {
            openBtn.addEventListener(evt, (e) => {
                e.stopPropagation();
                e.preventDefault();
            }, true);
        });
        // Click abre o modal e bloqueia propagacao
        openBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            openModal();
        }, true);
        if (inlineBtn) inlineBtn.onclick = () => openModal();
        closeBtn.onclick = () => closeModal();
        backBtn.onclick = () => closeModal();
        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

        retryBtn.onclick = () => {
            document.getElementById('q-step-result').style.display = 'none';
            uploadStep.style.display = 'block';
            document.querySelector('.q-card-ia').classList.remove('is-result');
            userPhoto = null;
            realInput.value = '';
            const _preImg = document.getElementById('q-pre-img');
            const _placeholder = document.getElementById('q-face-placeholder');
            if (_preImg) { _preImg.removeAttribute('src'); _preImg.style.display = 'none'; }
            if (_placeholder) _placeholder.style.display = 'flex';
            checkFields();
        };

        triggerUpload.onclick = () => realInput.click();
        // Cacife-style: 2 botões — câmera (capture=user) e galeria
        var _btnCamera = document.getElementById('q-btn-camera');
        var _btnGallery = document.getElementById('q-btn-gallery');
        if (_btnCamera) _btnCamera.onclick = function(e) {
            e.stopPropagation();
            realInput.setAttribute('capture', 'user');
            realInput.click();
        };
        if (_btnGallery) _btnGallery.onclick = function(e) {
            e.stopPropagation();
            realInput.removeAttribute('capture');
            realInput.click();
        };

        phoneInput.addEventListener('input', function (e) {
            let x = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,5})(\d{0,4})/);
            e.target.value = !x[2] ? x[1] : '(' + x[1] + ') ' + x[2] + (x[3] ? '-' + x[3] : '');
            checkFields();
        });

        // ── Contador de provas restantes (debounced) ──
        let _provasDebounce;
        async function _checkProvasRestantes() {
            const _els = document.querySelectorAll('.q-provas-msg');
            if (!_els.length) return;
            const nums = phoneInput.value.replace(/\D/g, '');
            const phoneOk = isValidBRPhone(nums);
            const phone = phoneOk ? '55' + nums : '0';
            try {
                const r = await fetch(WEBHOOK_CHECK_LIMIT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone })
                });
                const d = await r.json();
                const LIMIT = d.limit || LIMIT_PROVAS;
                const used = Math.max(d.phone_count || 0, d.ip_count || 0, d.count || 0);
                const restantes = Math.max(0, LIMIT - used);
                if (restantes > 0) {
                    const _txt = restantes + (restantes === 1 ? ' prova restante hoje' : ' provas restantes hoje');
                    _els.forEach(el => { el.textContent = _txt; el.classList.remove('is-warn'); });
                } else {
                    _els.forEach(el => { el.textContent = 'Limite de ' + LIMIT + ' provas atingido — pague R$1 via PIX para mais uma.'; el.classList.add('is-warn'); });
                }
            } catch(_) { _els.forEach(el => { el.textContent = ''; el.classList.remove('is-warn'); }); }
        }
        phoneInput.addEventListener('input', () => {
            clearTimeout(_provasDebounce);
            _provasDebounce = setTimeout(_checkProvasRestantes, 600);
        });
        setTimeout(_checkProvasRestantes, 300);

        // ── PIX flow ──
        let pixPollingTimer = null;
        let pixPaymentId = null;
        function stopPixPolling() {
            if (pixPollingTimer) { clearInterval(pixPollingTimer); pixPollingTimer = null; }
        }
        function showPixScreen() {
            document.getElementById('q-step-upload').style.display = 'none';
            document.getElementById('q-step-pix').style.display = 'flex';
        }
        function hidePixScreen() {
            document.getElementById('q-step-pix').style.display = 'none';
            stopPixPolling();
        }
        
        // ── PIX pendente em localStorage (evita cobrar duas vezes) ──
        const _PIX_LS_KEY = 'pl_pix_pending_v1';
        const _PIX_TTL_MS = 25 * 60 * 1000; // PIX MP expira em 30min
        function _pixLoadPending(phone) {
            try {
                const raw = localStorage.getItem(_PIX_LS_KEY);
                if (!raw) return null;
                const arr = JSON.parse(raw);
                const now = Date.now();
                const valid = arr.filter(p => p.phone === phone && (now - p.ts) < _PIX_TTL_MS);
                return valid[0] || null;
            } catch (_) { return null; }
        }
        function _pixSavePending(phone, payment_id, qr_code, qr_code_base64) {
            try {
                const raw = localStorage.getItem(_PIX_LS_KEY);
                let arr = [];
                try { arr = raw ? JSON.parse(raw) : []; } catch (_) {}
                const now = Date.now();
                arr = arr.filter(p => (now - p.ts) < _PIX_TTL_MS && p.phone !== phone);
                arr.push({ phone, payment_id, qr_code, qr_code_base64, ts: now });
                localStorage.setItem(_PIX_LS_KEY, JSON.stringify(arr));
            } catch (_) {}
        }
        function _pixClearPending(phone) {
            try {
                const raw = localStorage.getItem(_PIX_LS_KEY);
                if (!raw) return;
                let arr = JSON.parse(raw);
                arr = arr.filter(p => p.phone !== phone);
                localStorage.setItem(_PIX_LS_KEY, JSON.stringify(arr));
            } catch (_) {}
        }

        async function createPixAndPoll() {
            /* PIX_DESATIVADO: prova extra via PIX removida - mostra so mensagem de volte amanha. */
            try {
                var _ph = document.getElementById('q-step-photo'); if (_ph) _ph.style.display = 'none';
                var _lb = document.getElementById('q-loading-box'); if (_lb) _lb.style.display = 'none';
                var _pix = document.getElementById('q-step-pix');
                if (_pix) { _pix.style.display = 'block'; _pix.innerHTML = '<h2>Limite de hoje atingido</h2><p class="q-pix-subtitle" style="text-align:center;">Voc&ecirc; j&aacute; usou suas provas de hoje.<br>Volte amanh&atilde; para experimentar mais &oacute;culos! &#128522;</p>'; }
            } catch (e) {}
            return;
            showPixScreen();
            const phone = '55' + phoneInput.value.replace(/\D/g, '');
            try {
                let pix;

                const _ppPhone = phone;

                const pending = _pixLoadPending(_ppPhone);

                if (pending) {

                    pix = { payment_id: pending.payment_id, qr_code: pending.qr_code, qr_code_base64: pending.qr_code_base64 };

                } else {

                    const resp = await fetch(WEBHOOK_PIX, {

                        method: 'POST',

                        headers: { 'Content-Type': 'application/json' },

                        body: JSON.stringify({ email: 'cliente@provoulevou.com.br', phone, loja: 'madui', origin: location.origin })

                    });

                    pix = await resp.json();

                    if (!pix.payment_id || !pix.qr_code) throw new Error('PIX inválido');

                    _pixSavePending(_ppPhone, pix.payment_id, pix.qr_code, pix.qr_code_base64);

                }
                document.getElementById('q-pix-qr-img').src = 'data:image/png;base64,' + pix.qr_code_base64;
                document.getElementById('q-pix-code').value = pix.qr_code;
                let attempts = 0;
                pixPollingTimer = setInterval(async () => {
                    attempts++;
                    if (attempts > 100) { stopPixPolling(); return; }
                    try {
                        const sr = await fetch(WEBHOOK_PIX_STATUS + '?payment_id=' + pix.payment_id);
                        const st = await sr.json();
                        if (st.status === 'approved') {
                            stopPixPolling();
                            _pixClearPending(_ppPhone);
                            document.getElementById('q-pix-status-msg').textContent = 'Pagamento confirmado!';
                            document.getElementById('q-pix-status-msg').className = 'q-pix-status q-pix-approved';
                            setTimeout(() => {
                                hidePixScreen();
                                pixPaymentId = pix.payment_id;
                                document.getElementById('q-step-upload').style.display = 'none';
                                confirmBtnYes.onclick();
                            }, 1200);
                        }
                    } catch (_) {}
                }, 3000);
            } catch (e) {
                hidePixScreen();
                document.getElementById('q-step-upload').style.display = 'block';
            }
        }
        document.getElementById('q-pix-copy-btn').onclick = function() {
            const input = document.getElementById('q-pix-code');
            input.select(); document.execCommand('copy');
            this.textContent = 'Copiado!';
            setTimeout(() => { this.textContent = 'Copiar'; }, 1500);
        };
        document.getElementById('q-pix-cancel').onclick = function() {
            hidePixScreen();
            document.getElementById('q-step-upload').style.display = 'block';
        };

        function checkFields() {
            const nums = phoneInput.value.replace(/\D/g, '');
            const phoneOk = isValidBRPhone(nums);
            document.getElementById('q-phone-error').style.display = (phoneInput.value.length > 0 && !phoneOk) ? 'block' : 'none';
            phoneInput.style.borderColor = (phoneInput.value.length > 0 && !phoneOk) ? '#ef4444' : 'var(--q-border)';
            genBtn.disabled = !(userPhoto && phoneOk && document.getElementById('q-accept-terms').checked);
        }

        document.getElementById('q-accept-terms').onchange = checkFields;

        realInput.onchange = (e) => {
            userPhoto = e.target.files[0];
            if (userPhoto) {
                const rd = new FileReader();
                rd.onload = ev => {
                    const preImg = document.getElementById('q-pre-img');
                    const placeholder = document.getElementById('q-face-placeholder');
                    preImg.src = ev.target.result;
                    preImg.style.display = 'block';
                    if (placeholder) placeholder.style.display = 'none';
                    checkFields();
                };
                rd.readAsDataURL(userPhoto);
            }
        };

        genBtn.onclick = async () => {
            if (window.__plPlanLimit === true) return; // plano do mês estourado: não chama a geração
            if (!userPhoto) return;
            const _gNums = (phoneInput.value || '').replace(/\D/g, '');
            const _gPhoneOk = isValidBRPhone(_gNums);
            if (!_gPhoneOk) { phoneInput.focus(); return; }

            const phone = '55' + phoneInput.value.replace(/\D/g, '');
            genBtn.disabled = true;

            try {
                const resp = await fetch(WEBHOOK_CHECK_LIMIT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone })
                });
                const data = await resp.json();
                if (data.limited) {
                    genBtn.disabled = false;
                    createPixAndPoll();
                    return;
                }
            } catch (_) { /* se falhar, libera geração */ }

            genBtn.disabled = false;
            // Sem pop-up de confirmação — dispara geração direto
            confirmBtnYes.onclick();
        };

        confirmBtnNo.onclick = () => {
            confirmStep.style.display = 'none';
            confirmStep.style.pointerEvents = 'none';
        };

        confirmBtnYes.onclick = async () => {


            if (window._provouLevouBusy) return;


            window._provouLevouBusy = true;


            try {
                confirmStep.style.display = 'none';
                confirmStep.style.pointerEvents = 'none';
                uploadStep.style.display = 'none';
                document.getElementById('q-loading-box').style.display = 'block';

                const keyToUse = window.PROVOU_LEVOU_API_KEY;
                if (!keyToUse || keyToUse.includes("COLOQUE_A_CHAVE_AQUI")) {
                    alert("Erro: API Key nao configurada.");
                    document.getElementById('q-loading-box').style.display = 'none';
                    uploadStep.style.display = 'block';
                    return;
                }

                // Usa a imagem selecionada pelo cliente no picker
                const prodImg = selectedProductImg || (document.querySelector('meta[property="og:image"]')?.content || '');
                // Pega o titulo do produto de forma robusta (ignora h1.logo do header)
                let prodName = '';
                const titleSelectors = ['.js-product-name', 'h1.js-product-name', 'meta[property="og:title"]'];
                for (const sel of titleSelectors) {
                    const el = document.querySelector(sel);
                    const val = el?.innerText?.trim() || el?.content?.trim() || '';
                    if (val) { prodName = val; break; }
                }
                if (!prodName) prodName = document.title;

                try {
                    // Guard: re-valida telefone antes de submeter (evita whatsapp vazio)
                    const _finalNums = (phoneInput.value || '').replace(/\D/g, '');
                    if (typeof isValidBRPhone === 'function' && !isValidBRPhone(_finalNums)) {
                        try { document.getElementById('q-loading-box').style.display = 'none'; } catch(_) {}
                        try { uploadStep.style.display = 'block'; } catch(_) {}
                        try { genBtn.disabled = false; } catch(_) {}
                        try { phoneInput.focus(); } catch(_) {}
                        return;
                    }
const fd = new FormData();
                    fd.append('person_image', await toJpeg(userPhoto));
                    fd.append('whatsapp', '55' + phoneInput.value.replace(/\D/g, ''));
                    fd.append('phone_raw', phoneInput.value);
                    fd.append('product_name', prodName);
                    fd.append('product_url', window.location.href);
                    fd.append('api_key', keyToUse);

                    if (prodImg) {
                        try { const b = await fetch(prodImg).then(r => r.blob()); fd.append('product_image', b, 'p.png'); } catch (_) { }
                    }

                    const res = await window.__plFetchProva(WEBHOOK_URL, fd, true);
                    if (res.ok) {
                        const blob = await res.blob();
                        document.getElementById('q-loading-box').style.display = 'none';
                        document.getElementById('q-final-view-img').src = URL.createObjectURL(blob);
                        document.querySelector('.q-card-ia').classList.add('is-result');
                        document.getElementById('q-step-result').style.display = 'flex';
                        showSizeRecommendation();
                    } else if (res.status === 401 || res.status === 403) {
                        document.getElementById('q-loading-box').style.display = 'none';
                        uploadStep.style.display = 'block';
                        alert("Provas virtuais indisponiveis nesta loja no momento.");
                    } else { throw new Error(); }
                } catch (e) {
                    document.getElementById('q-loading-box').style.display = 'none';
                    uploadStep.style.display = 'block';
                    alert('ALTA DEMANDA\n\nAguarde alguns segundos para tentar novamente.');
                }
        


            } finally {


                window._provouLevouBusy = false;


            }}


        ;
    }


    // Só inicializa o provador em página de produto.
    // Madui usa /produtos/<slug> (Nuvemshop pt-BR); /produto pega ambos plural e singular.
    // Removida a checagem por classes do tema porque estava causando o botão a aparecer
    // em listagens/home que reutilizam .js-product-detail.
    const path = window.location.pathname;
    const isProductPage =
        path.includes('/produto') ||
        path.includes('/products/') ||
        path.includes('preview.html') ||
        window.location.protocol === 'file:';

    if (isProductPage) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
        else init();
    }
})();

/* ── PL_RESULT_LAYOUT v1 (30/09/2026) — layout padrão da tela de resultado ─────────
   Camada ADITIVA: só reorganiza o que o widget já montou quando a foto do resultado
   aparece. Não mexe em compra/PIX/limite/lentes. Se der erro, não faz nada.
   - esconde título "Veja como ficou", selos e escassez
   - preço: cheio riscado + à vista grande com -% ao lado + "à vista com desconto" + parcela
   - botões: Comprar no site · ou · Comprar pelo WhatsApp (se a loja tiver) · Tentar outra foto
   Os elementos originais (#q-result-prodprice / #q-result-installment) ficam no DOM,
   escondidos, porque outras partes do widget leem o texto deles. */
(function () {
    var PL_WA = ''; /* botão 'Comprar pelo WhatsApp' desligado 01/10/2026 a pedido do Lucas — era '5527992013007' */
    if (window.__plResultLayout) return; window.__plResultLayout = 1;
    function $(id) { return document.getElementById(id); }
    function num(t) { var m = String(t || '').replace(/\s/g, '').match(/(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})/); return m ? parseFloat(m[1].replace(/\./g, '') + '.' + m[2]) : 0; }
    function brl(n) { return 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function vis(el) { return !!(el && el.offsetParent !== null); }
    function css() {
        if ($('pl-rl-css')) return;
        var s = document.createElement('style'); s.id = 'pl-rl-css';
        s.textContent =
            '.q-card-ia .q-res-title, #q-seals, #q-scarcity, #q-fakebuy { display: none !important; }' +
            '#q-result-prodinfo #q-result-prodprice, #q-result-prodinfo #q-result-installment, #q-result-pix { display: none !important; }' +
            '#q-result-prodname { font-size: 15px !important; line-height: 1.3 !important; }' +
            '.pl-rl-price { margin-top: 4px; font-family: inherit; }' +
            '.pl-rl-old { font-size: 13.5px; color: var(--c-muted, #777); text-decoration: line-through; line-height: 1.2; }' +
            '.pl-rl-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }' +
            '.pl-rl-big { font-size: 28px; font-weight: 800; line-height: 1.1; color: var(--c-primary, var(--c-ink, #111)); letter-spacing: 0; }' +
            '.pl-rl-tag { background: #16a34a; color: #fff; font-size: 12px; font-weight: 700; padding: 4px 9px; border-radius: 20px; white-space: nowrap; line-height: 1; }' +
            '.pl-rl-sub { font-size: 13px; color: var(--c-muted, #777); margin-top: 2px; }' +
            '.pl-rl-inst { font-size: 14px; color: var(--c-ink, #111); margin-top: 3px; }' +
            '.pl-rl-inst b { font-weight: 700; }' +
            '#q-btn-buy-now.pl-rl-buy { margin-top: 20px !important; font-size: 15px !important; padding-top: 14px !important; padding-bottom: 14px !important; text-transform: none !important; letter-spacing: 0 !important; }' +
            '.pl-rl-or { display: flex; align-items: center; gap: 8px; margin: 10px 0 0; font-size: 12px; color: var(--c-muted, #777); font-family: inherit; }' +
            '.pl-rl-or:before, .pl-rl-or:after { content: ""; flex: 1; height: 1px; background: var(--c-line, #e5e5e5); }' +
            '.pl-rl-wa { display: flex !important; align-items: center; justify-content: center; gap: 8px; width: 100%; margin-top: 8px; padding: 14px; border: 0; border-radius: 50px; background: #25D366 !important; color: #fff !important; font-family: inherit; font-size: 15px; font-weight: 600; cursor: pointer; text-transform: none; letter-spacing: 0; box-sizing: border-box; }' +
            '.pl-rl-wa:hover { background: #1ebe5b !important; }' +
            '.pl-rl-wa svg { width: 18px; height: 18px; flex-shrink: 0; }' +
            '.pl-rl-retry { margin-top: 10px !important; }' +
            /* os 3 botões SEMPRE no mesmo formato (só a cor muda) */
            '#q-btn-buy-now.pl-rl-buy, #pl-rl-wa.pl-rl-wa, .pl-rl-retry { display: flex !important; align-items: center !important; justify-content: center !important; gap: 8px !important; width: 100% !important; min-height: 50px !important; height: auto !important; padding: 12px 16px !important; box-sizing: border-box !important; border-radius: 50px !important; font-family: inherit !important; font-size: 15px !important; font-weight: 600 !important; line-height: 1.2 !important; text-transform: none !important; letter-spacing: 0 !important; text-decoration: none !important; box-shadow: none !important; }' +
            '.pl-rl-retry { background: #fff !important; color: var(--c-ink, #111) !important; border: 1.5px solid var(--c-line, #d9d9d9) !important; }' +
            '#q-btn-buy-now.pl-rl-buy, #pl-rl-wa.pl-rl-wa { border: 0 !important; }' +
            '.pl-rl-retry i { font-size: 17px; }';
        document.head.appendChild(s);
    }
    // Preço à vista/PIX exibido na página (Tray "à vista", Nuvemshop/Bagy/Shopify "no Pix"/"com Pix").
    // Só olha a área de preço do produto PRINCIPAL (fora de cards/carrosséis/relacionados e do modal),
    // senão pegaria o "à vista" de outro produto da vitrine.
    function avista(full) {
        if (!full) return 0;
        var sel = '[class*="price"],[class*="Price"],[class*="preco"],[class*="pix"],[class*="Pix"],[class*="vista"],[class*="desconto"],[class*="discount"],[class*="payment"],[class*="parcel"],[class*="installment"]';
        var bad = '[class*="card"],[class*="related"],[class*="relacionad"],[class*="carousel"],[class*="swiper"],[class*="slick"],[class*="vitrine"],[class*="shelf"],[class*="recommend"],[class*="upsell"],#q-modal-ia,header,footer,nav';
        var txts = [];
        document.querySelectorAll(sel).forEach(function (el) {
            if (el.closest(bad) || el.offsetParent === null) return;
            var t = (el.innerText || '').replace(/\s+/g, ' ');
            if (t && t.length < 400) txts.push(t);
        });
        for (var i = 0; i < txts.length; i++) {
            var m, re = /R\$\s*([\d.]+,\d{2})\s*(?:à vista|a vista|no pix|com pix|via pix|pix|no boleto)/ig;
            while ((m = re.exec(txts[i]))) { var v = num(m[1]); if (v < full && v > full * 0.5) return v; }
            var p = txts[i].match(/(\d{1,2})\s*%\s*(?:de\s*)?(?:desconto|off|desc\.?)\s*(?:pagando\s*)?(?:à vista\s*)?(?:no|com|via|pelo)\s*pix/i);
            if (p) { var pc = parseInt(p[1], 10); if (pc > 0 && pc < 50) return Math.round(full * (100 - pc)) / 100; }
        }
        return 0;
    }
    function parcela(t) {
        t = String(t || '').normalize('NFC').replace(/\s+/g, ' ').trim();
        var m = t.match(/(\d+)\s*x\s*(?:de\s*)?(R?\$?\s*[\d.,]+)\s*(.*)$/i);
        if (!m) return t ? esc(t) : '';
        if (parseInt(m[1], 10) < 2 || !(num(m[2]) > 0)) return '';   // "1x de R$ 0,00" = lixo da página
        var rest = (m[3] || '').toLowerCase().replace(/[^a-zà-ú ]/gi, ' ').replace(/\s+/g, ' ').trim();
        rest = rest.replace(/\s*(no|do)\s+cart[aã]o.*$/i, '').trim();
        if (!rest) rest = 'sem juros';
        return 'ou <b>' + m[1] + 'x de ' + esc(m[2].replace(/\s+/g, ' ').replace(/^\$/, 'R$')) + '</b> ' + esc(rest) + ' no cartão';
    }
    var WA_SVG = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.9c0 2.1.55 4.06 1.6 5.8L2 22l4.44-1.65a9.9 9.9 0 0 0 5.6 1.72h.01c5.46 0 9.9-4.45 9.9-9.9C21.95 6.45 17.5 2 12.04 2zm5.8 14.15c-.24.68-1.4 1.3-1.94 1.34-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.94-4.36-.15-.19-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36l.55.01c.18.01.42-.07.66.5.24.59.83 2.04.9 2.18.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.15.48.22.55.34.07.12.07.71-.17 1.39z"/></svg>';
    function findRetry(col) {
        // Vários widgets têm 2 botões (#q-retry-btn só-mobile escondido + #q-btn-nova-prova): usa o VISÍVEL.
        var ids = [$('q-retry-btn'), $('q-btn-nova-prova')].filter(Boolean);
        for (var k = 0; k < ids.length; k++) if (vis(ids[k])) return ids[k];
        var all = col.querySelectorAll('button, a, p, div[role="button"]');
        for (var i = 0; i < all.length; i++) { if (vis(all[i]) && /outra foto|nova foto|provar novamente|tentar novamente/i.test(all[i].textContent || '') && all[i].children.length < 3) return all[i]; }
        return null;
    }
    // ── Modelo ANTIGO de tela (sem nome/preço/comprar): cria o que falta lendo a página.
    function pageName() {
        var h = document.querySelector('h1.product_title, h1.js-product-name, h1.nome-produto, h1.product-name, h1[itemprop="name"], .product-info h1, h1');
        return ((h && h.innerText) || document.title || '').trim();
    }
    function pagePrice() {
        var v = 0;
        // 1º o preço VISÍVEL do produto principal (o JSON-LD às vezes traz o preço "de")
        var vs = document.querySelectorAll('.summary .price ins .amount, .summary .price > .amount, .summary .price .woocommerce-Price-amount, .js-price-display, .preco-promocional, .product-price .price, [itemprop="price"]');
        for (var k = 0; k < vs.length && !v; k++) { if (vs[k].closest('#q-modal-ia,[class*="card"],[class*="related"],[class*="carousel"],[class*="swiper"]')) continue; v = num(vs[k].getAttribute('content') ? String(vs[k].getAttribute('content')).replace('.', ',') : vs[k].innerText); }
        document.querySelectorAll('script[type="application/ld+json"]').forEach(function (sc) {
            if (v) return;
            try { [].concat(JSON.parse(sc.textContent)).forEach(function (o) { [].concat(o['@graph'] || o).forEach(function (n) { var of = n && n.offers; if (of && !v) { of = [].concat(of)[0]; var p = parseFloat(of.lowPrice || of.price); if (p > 0) v = p; } }); }); } catch (e) {}
        });
        if (!v) { var mt = document.querySelector('meta[property="product:price:amount"], meta[itemprop="price"]'); if (mt) v = parseFloat(String(mt.content).replace(',', '.')) || 0; }
        if (!v) {
            var el = document.querySelector('.summary .price ins .amount, .summary .price .amount, .js-price-display, .preco-promocional, [itemprop="price"], .product-price, .price');
            if (el) v = num(el.getAttribute('content') ? String(el.getAttribute('content')).replace('.', ',') : el.innerText);
        }
        return v;
    }
    function pageInstallment() {
        var sel = '.js-max-installments, .js-installments, .preco-parcela, .parcelas, [class*="installment"], [class*="parcel"], .summary, .product-price, .price';
        var els = document.querySelectorAll(sel);
        for (var i = 0; i < els.length; i++) {
            if (els[i].closest('#q-modal-ia,[class*="card"],[class*="related"],[class*="carousel"],[class*="swiper"]')) continue;
            var m = (els[i].innerText || '').replace(/\s+/g, ' ').match(/(\d{1,2})\s*x\s*(?:de\s*)?R\$\s*[\d.]+,\d{2}(?:\s*(?:sem|com)\s*juros)?/i);
            if (m) return m[0];
        }
        return '';
    }
    function nativeBuy() {
        var c = document.querySelectorAll('button.single_add_to_cart_button, .js-addtocart, #button-buy, .botao-comprar, a.botao-comprar, .btn-comprar, button[name="add-to-cart"], [data-action="add-to-cart"], form.cart button[type="submit"], .comprar .botao');
        for (var i = 0; i < c.length; i++) if (!c[i].closest('#q-modal-ia') && vis(c[i])) return c[i];
        return c.length ? c[0] : null;
    }
    function buildOld(col) {
        if ($('q-btn-buy-now') || !nativeBuy()) return;
        if (!$('q-result-prodinfo')) {
            var info = document.createElement('div'); info.id = 'q-result-prodinfo'; info.className = 'q-result-prodinfo'; info.style.cssText = 'text-align:left;margin-bottom:4px;';
            var nm = document.createElement('div'); nm.id = 'q-result-prodname'; nm.className = 'q-result-prodname'; nm.style.cssText = 'font-weight:700;color:var(--c-ink,#111);'; nm.textContent = pageName();
            var pr = document.createElement('div'); pr.id = 'q-result-prodprice'; var pv = pagePrice(); pr.textContent = pv ? brl(pv) : '';
            var ins = document.createElement('div'); ins.id = 'q-result-installment'; ins.textContent = pageInstallment();
            info.appendChild(nm); info.appendChild(pr); info.appendChild(ins);
            var anchorTop = $('q-provas-restantes-result');
            if (anchorTop && anchorTop.parentNode === col) col.insertBefore(info, anchorTop.nextSibling); else col.insertBefore(info, col.firstChild);
        }
        var b = document.createElement('button'); b.type = 'button'; b.id = 'q-btn-buy-now'; b.className = 'q-btn-buy-now'; b.textContent = 'Comprar';
        b.style.cssText = 'background:var(--c-primary,var(--q-primary,#111));color:#fff;';
        b.onclick = function () {
            try { fetch('https://n8n.segredosdodrop.com/webhook/pl-provador-buy-click', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: ((document.querySelector('#q-modal-ia input[type=tel]') || {}).value || ''), origin: location.origin, produto: pageName() }) }).catch(function () {}); } catch (e) {}
            var x = document.querySelector('#q-close-btn, #q-modal-ia .q-close, #q-modal-ia [class*="close"]');
            try { if (x) x.click(); else $('q-modal-ia').style.display = 'none'; } catch (e) {}
            var nb = nativeBuy(); if (nb) { try { nb.scrollIntoView({ block: 'center' }); } catch (e) {} setTimeout(function () { try { nb.click(); } catch (e) {} }, 150); }
        };
        var info2 = $('q-result-prodinfo');
        col.insertBefore(b, info2 ? info2.nextSibling : col.firstChild);
        var back = $('q-btn-back'); if (back) back.style.setProperty('display', 'none', 'important');
    }
    function apply() {
        var col = $('q-result-actions-col'), img = $('q-final-view-img');
        if (!col || !img || !img.getAttribute('src')) return;
        css();
        try { buildOld(col); } catch (e) {}
        var buy = $('q-btn-buy-now');
        // ── preço
        var info = $('q-result-prodinfo'), pe = $('q-result-prodprice'), ie = $('q-result-installment');
        if (info && pe) {
            var oldEl = pe.querySelector('.q-pr-old');
            var fullTxt = oldEl ? oldEl.textContent : ((pe.textContent || '').match(/R\$\s*[\d.]+,\d{2}/) || [pe.textContent || ''])[0];
            var bigEl = pe.querySelector('.q-pr-big');
            var full = num(fullTxt), av = (oldEl && bigEl) ? num(bigEl.textContent) : avista(full);
            var instTxt = ie ? (ie.textContent || '') : '';
            var box = $('pl-rl-price');
            if (!box) { box = document.createElement('div'); box.id = 'pl-rl-price'; box.className = 'pl-rl-price'; info.appendChild(box); }
            var h = '';
            if (full > 0 && av > 0) {
                var pct = Math.round((1 - av / full) * 100);
                h += '<div class="pl-rl-old">' + brl(full) + '</div><div class="pl-rl-line"><div class="pl-rl-big">' + brl(av) + '</div>' + (pct > 0 ? '<span class="pl-rl-tag">-' + pct + '%</span>' : '') + '</div><div class="pl-rl-sub">à vista com desconto</div>';
            } else if (full > 0) {
                h += '<div class="pl-rl-line"><div class="pl-rl-big">' + brl(full) + '</div></div>';
            } else if (pe.textContent) {
                h += '<div class="pl-rl-line"><div class="pl-rl-big">' + esc(pe.textContent.trim()) + '</div></div>';
            }
            var ph = parcela(instTxt);
            if (ph) h += '<div class="pl-rl-inst">' + ph + '</div>';
            if (box.innerHTML !== h) box.innerHTML = h;
        }
        // ── botões
        if (!buy) return;
        buy.classList.add('pl-rl-buy');
        if (/^\s*comprar\b/i.test(buy.textContent || '') && !buy.querySelector('*')) buy.textContent = 'Comprar';
        var anchor = buy;
        if (PL_WA && PL_WA.length >= 12 && vis(buy)) {
            var or = $('pl-rl-or'), wa = $('pl-rl-wa');
            if (!or) { or = document.createElement('div'); or.id = 'pl-rl-or'; or.className = 'pl-rl-or'; or.textContent = 'ou'; }
            if (!wa) {
                wa = document.createElement('button'); wa.type = 'button'; wa.id = 'pl-rl-wa'; wa.className = 'pl-rl-wa';
                wa.innerHTML = WA_SVG + '<span>Comprar pelo WhatsApp</span>';
                wa.onclick = function () {
                    var nm = (($('q-result-prodname') || {}).textContent || document.title || '').trim();
                    var url = location.href.split('#')[0].split('?')[0];
                    var msg = 'Olá! Provei o *' + nm + '* no provador virtual e gostaria de comprar pelo WhatsApp 😊\n' + url;
                    try {
                        var ph = (document.getElementById('q-phone') || document.querySelector('#q-modal-ia input[type=tel]') || {}).value || '';
                        fetch('https://n8n.segredosdodrop.com/webhook/pl-provador-buy-click', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: ph, origin: location.origin, produto: nm, canal: 'whatsapp' }) }).catch(function () {});
                    } catch (e) {}
                    window.open('https://wa.me/' + PL_WA + '?text=' + encodeURIComponent(msg), '_blank');
                };
            }
            if (buy.nextSibling !== or) buy.parentNode.insertBefore(or, buy.nextSibling);
            if (or.nextSibling !== wa) or.parentNode.insertBefore(wa, or.nextSibling);
            anchor = wa;
        }
        var rt = findRetry(col);
        if (rt && rt !== anchor && rt.parentNode === anchor.parentNode && anchor.nextSibling !== rt) {
            anchor.parentNode.insertBefore(rt, anchor.nextSibling);
        }
        if (rt) {
            rt.classList.add('pl-rl-retry');
            // só UM botão de outra foto (vários widgets mostram "Tentar outra foto" + "Provar outra foto")
            [$('q-retry-btn'), $('q-btn-nova-prova')].forEach(function (o) { if (o && o !== rt && vis(o)) o.style.setProperty('display', 'none', 'important'); });
        }
    }
    function safe() { try { apply(); } catch (e) { try { console.warn('[PL layout]', e); } catch (_) {} } }
    var t = null;
    function sched() { clearTimeout(t); t = setTimeout(safe, 60); }
    function watch() {
        try {
            new MutationObserver(function (ms) {
                for (var i = 0; i < ms.length; i++) {
                    var tg = ms[i].target;
                    if (tg && (tg.id === 'q-final-view-img' || tg.id === 'q-step-result' || tg.id === 'q-btn-buy-now' || tg.id === 'q-result-prodprice' || tg.id === 'q-result-installment' || (tg.classList && tg.classList.contains('q-card-ia')))) { sched(); return; }
                }
            }).observe(document.documentElement, { subtree: true, attributes: true, childList: true, characterData: false, attributeFilter: ['src', 'style', 'class'] });
        } catch (e) {}
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();

;(function(){try{if(window.__plAdLoader)return;window.__plAdLoader=1;var s=document.createElement('script');s.src='https://lucasdecamargosilva.github.io/pl-loja-scripts/pl-antes-depois.js?v=1';s.async=true;(document.head||document.documentElement).appendChild(s);}catch(e){}})(); // PL: slider antes/depois
