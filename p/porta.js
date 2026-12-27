// Porta da versão da família: lê a chave que vem no link, abre o pacote e mostra o aplicativo.
(async () => {
  const diz = (t) => { document.querySelector('#recado').textContent = t; };
  const h = location.hash.match(/^#k=([\w-]{43})/); let k = h?.[1];
  const gaveta = 'chave' + (location.pathname.match(/\/([pt])\/$/)?.[1] ?? ''); // cada link guarda a sua chave
  try { if (k) localStorage.setItem(gaveta, k); else k = localStorage.getItem(gaveta); } catch { /* navegação privada */ }
  if (!k) return diz('Para abrir, toque no link que você recebeu no WhatsApp.');
  if (!globalThis.crypto?.subtle) return diz('Este navegador é antigo. Abra o link no Chrome ou no Safari.');
  let chave; const abre = async (n) => { const r = await fetch(`${n}.bin`); if (!r.ok) throw new Error('rede'); const b = await r.arrayBuffer(); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, chave, b.slice(12)); };
  let p;
  try { chave = await crypto.subtle.importKey('raw', Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']); p = JSON.parse(new TextDecoder().decode(await abre('app'))); } catch (e) {
    if (e.name === 'OperationError') { try { localStorage.removeItem(gaveta); } catch { /* idem */ } return diz('Este link está incompleto. Peça o link de novo.'); }
    diz('Não consegui abrir. Veja se a internet está funcionando.'); const b = document.createElement('button'); b.textContent = 'Tentar de novo'; b.onclick = () => location.reload(); document.querySelector('#recado').after(b); return; }
  // As fotos só são abertas quando chegam perto da tela.
  const prontas = new Map(), foto = (id) => { if (!prontas.has(id)) { const x = abre(id).then((b) => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' }))); x.catch(() => prontas.delete(id)); prontas.set(id, x); } return prontas.get(id); };
  const atr = (e) => e.localName === 'image' ? 'href' : 'src', id = (e) => e.getAttribute(atr(e))?.match(/^data:image\/gif.*#(\w+)$/)?.[1];
  const olho = new IntersectionObserver((l) => l.forEach((x) => { if (!x.isIntersecting) return; olho.unobserve(x.target); const i = id(x.target); if (i) foto(i).then((u) => x.target.setAttribute(atr(x.target), u)).catch(() => {}); }), { rootMargin: '700px' });
  new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) [n, ...n.querySelectorAll('img,image')].forEach((e) => { if (/^(img|image)$/.test(e.localName) && id(e)) olho.observe(e); }); }))).observe(document.documentElement, { childList: true, subtree: true });
  history.replaceState(null, '', h ? '#/linhagem' : location.hash || '#/linhagem');
  document.querySelector('#estilo-porta').remove(); document.title = p.titulo; document.body.innerHTML = p.corpo;
  const s = document.createElement('style'); s.textContent = p.css; document.head.append(s);
  const j = document.createElement('script'); j.type = 'module'; j.src = URL.createObjectURL(new Blob([p.js], { type: 'text/javascript' })); document.body.append(j);
})();
