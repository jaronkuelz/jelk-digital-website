(() => {
  if (location.pathname.startsWith('/beispiele/')) return;
  const key = 'jelk-access-v1';
  try { if (localStorage.getItem(key) === 'ok') return; } catch {}
  const host = document.createElement('div');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    dialog {background:#0a0a0b;color:#fafafa;border:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif}
    dialog::backdrop {background:#0a0a0b}
    form {width:min(340px,86vw);padding:24px 0}
    strong {font-size:18px;letter-spacing:-.04em}
    h1 {font-size:28px;letter-spacing:-.04em;margin:36px 0 16px}
    input,button {box-sizing:border-box;width:100%;font:inherit;padding:13px;border-radius:9px}
    input {background:#19191b;border:1px solid #67676b;color:white}
    button {margin-top:14px;background:white;color:#101012;border:none;font-weight:650;cursor:pointer}
    :focus-visible {outline:2px solid #acbcff;outline-offset:3px}
    p {color:#ffafa2;min-height:24px}
  </style><dialog aria-labelledby="title"><form>
    <strong>JELK Digital</strong><h1 id="title">Passwort eingeben</h1>
    <input type="password" aria-label="Passwort" autocomplete="current-password" required autofocus>
    <button>Website öffnen</button><p role="alert"></p>
  </form></dialog>`;
  document.documentElement.append(host);
  const dialog = root.querySelector('dialog'), input = root.querySelector('input');
  dialog.oncancel = e => e.preventDefault();
  dialog.showModal();
  root.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input.value));
    const hash = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
    if (hash !== '82bf785be509bfba54ad82b36ac6e921a9ec2eb7e6d6f6440600a4d04d37dd70') {
      root.querySelector('p').textContent = 'Das Passwort stimmt nicht.';
      input.select();
      return;
    }
    try { localStorage.setItem(key,'ok'); } catch {}
    dialog.close();
    host.remove();
  };
})();
