const {sources} = require('./cache.cjs')
module.exports = function home(ru,ready,error) {
  const t=(en,rus)=>ru?rus:en
  const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const card=(id,label,body)=>`
    <section>
      <span class="domain">${new URL(sources[id]).hostname}</span>
      <h2>${label}</h2>
      <p>${body}</p>
      <a class="action" href="/${id}">${ready[id]?t('Open offline','Открыть офлайн'):t('Download & open','Загрузить и открыть')} <span>↗</span></a>
    </section>`
  return `<!DOCTYPE html>
<html lang="${ru?'ru':'en'}"><head><meta charset="utf-8"><title>AULA Keyboard Offline</title>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.5 'Segoe UI',sans-serif;color:#e9edf3;background:#10161c;display:grid;min-height:100vh;place-content:center}
main{width:min(890px,92vw);padding:24px 0}header{display:flex;gap:16px;align-items:center;letter-spacing:.12em;font-size:13px;color:#b9c9d2}header svg{width:56px;color:#63e6bf}header a{margin-left:auto;text-decoration:none;color:#63e6bf;border:1px solid #42585a;border-radius:6px;padding:6px 12px}
h1{font-weight:600;font-size:clamp(27px,4vw,40px);letter-spacing:-.03em;margin:32px 0 7px}
p{color:#becbd6;margin:0}article{display:grid;gap:18px;grid-template-columns:1fr 1fr;margin:26px 0 22px}
section{display:flex;flex-direction:column;padding:24px;background:#1c2631;border:1px solid #344353;border-radius:14px}
.domain{font:14px Consolas,monospace;color:#8cddcb}h2{font-size:24px;margin:12px 0 10px}section p{flex:1;margin:0 0 22px}
.action{color:#0a2523;text-decoration:none;font-weight:600;background:#76e5c8;display:flex;justify-content:space-between;padding:12px 18px;border-radius:7px}.action:hover{background:#a9fae0}
footer{font-size:14px;color:#abbaC9}strong{color:#eee}progress{width:100%;accent-color:#76e5c8}
#error{color:#ffc486;overflow-wrap:anywhere}#busy{color:#76e5c8}body.lock a{pointer-events:none;opacity:.55}
@media(max-width:650px){article{grid-template-columns:auto}}
</style></head>
<body><main><header><svg viewBox="0 0 52 32" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="2" width="48" height="28" rx="5"/><path stroke-dasharray="4 3" d="M7 10h39M7 16h39"/><path d="M14 23h24"/></svg>
AULA KEYBOARD OFFLINE &nbsp; / &nbsp; 1.0.0 <a href="/language">${ru?'English':'Русский'}</a></header>
<h1>${t('Choose your keyboard family','Выберите серию клавиатуры')}</h1>
<p>${t('Connect one keyboard over USB. Match the driver to the address in your manual.','Подключите одну клавиатуру по USB. Сверьте адрес драйвера с инструкцией к модели.')}</p>
<article>
${card('hero','HERO',t('HERO 68 HE, Air, Mini, NEO, JIS, Wireless via USB · HERO 84 HE / JIS · HERO 87 HE · HERO 99 / HE · HERO 100 · WIN68HE Ultra','HERO 68 HE, Air, Mini, NEO, JIS, Wireless по USB · HERO 84 HE / JIS · HERO 87 HE · HERO 99 / HE · HERO 100 · WIN68HE Ultra'))}
${card('hea','WIN & HERO   ·   Pro / Max / Ultra',t('WIN 60 / 68 HE Pro and Max · WIN 68 HE Ultra · HERO 68 HE Pro and Ultra. Experimental.','WIN 60 / 68 HE Pro и Max · WIN 68 HE Ultra · HERO 68 HE Pro и Ultra. Экспериментальный модуль.'))}
</article>
<div id="busy" hidden><span id="status"></span><progress></progress></div>
${error?'<p id="error">'+safe(error)+'</p>':''}
<footer>
${t('Setup downloads the selected interface directly from AULA and verifies each file. Later launches use local files. Only HERO 68 HE has been tested on hardware.','При первой настройке приложение загрузит интерфейс с сайта AULA и проверит файлы. Далее можно работать без интернета. На устройстве проверена только HERO 68 HE.')}
<br><br><strong>F2</strong> &nbsp;${t('Back to this screen','К выбору серии')} &nbsp; · &nbsp; <strong>F5</strong> &nbsp;${t('Reload','Обновить')} &nbsp; · &nbsp; <strong>F11</strong> &nbsp;${t('Full screen','Во весь экран')} &nbsp; · &nbsp; ${t('Independent community project','Неофициальный проект')}
</footer></main></body></html>`
}
