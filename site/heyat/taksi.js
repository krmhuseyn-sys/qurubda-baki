// Zaur's taxi: the old saloon with the yellow sign on its roof. It only stands there or is ridden in; nobody drives it by hand.
export function taxi(A) {
  const { THREE } = A; let sign = null, was = null;
  function put(on) { if (!sign && on) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const q = c.getContext('2d'); q.fillStyle = '#ffc21f'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#16181a'; q.font = '800 44px SC,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TAKSİ', 128, 35); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.MeshBasicMaterial({ map: t }), e = new THREE.MeshBasicMaterial({ color: '#c98f10' }); sign = new THREE.Mesh(new THREE.BoxGeometry(.58, .16, .17), [e, e, e, e, f, f]); sign.position.set(0, 1.49, -.12); A.Hero.root.add(sign); } if (sign) sign.visible = !!on; }
  return { show() { if (!was) { was = 1; A.opt.cpaint = { ...A.opt.cpaint, qutu: 4 }; A.setCar('qutu'); A.setPaint(); } put(true); }, hide() { put(false); }, get on() { return !!(sign && sign.visible); } };
}
