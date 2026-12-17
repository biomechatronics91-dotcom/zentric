import re, html, os, sys
B=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(B)
rd=lambda f: open(os.path.join(B,f),encoding='utf-8').read()
CF='<!-- Existing Cloudflare Web Analytics (cookieless), kept unchanged from v6.3 -->\n<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token": "4ccf887ca22d41d08127b466e056bd88"}\'></script>\n'
# transcript
vtt=open(os.path.join(R,'assets/media/zentric-corporate-film.en.vtt'),encoding='utf-8').read()
items=[]
for m in re.finditer(r'(\d\d):(\d\d):(\d\d)\.\d+ --> [^\n]+\n(.+?)(?:\n\n|\Z)',vtt,re.S):
    h,mi,s,t=m.groups(); items.append(f'<li><time>{int(mi)}:{s}</time><span>{html.escape(t.strip().replace('\n',' '))}</span></li>')
mit=open(os.path.join(B,'mit.svg')).read().replace("<svg class='mittr'","<svg class='mittr' aria-hidden='false'")
home=rd('home.html').replace('{{TRANSCRIPT}}',''.join(items)).replace('{{MIT}}',mit)
home=home.replace('{{FOOTER}}',rd('footer.html').replace('{P}','').replace('{H}','')).replace('<script src="assets/js/site.js" defer></script>','<script src="assets/js/site.js" defer></script>\n'+CF)
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(home)
pages={'technology':('Technology · ZENTRIC','How the ZENTRIC modular e-methanol plant works: process, modules, performance figures from the engineering model of the 10 t/day plant (design rev. C) and a worked site example.'),
 'market':('Market and policy · ZENTRIC','How EU ETS, UK ETS, FuelEU Maritime and the UK SAF Mandate treat e-methanol, with official sources checked on 3 December 2026. General information, not legal advice.'),
 'faq':('FAQ · ZENTRIC','Direct answers about the ZENTRIC modular e-methanol plant design, its stage, figures, certification, safety and how to work with us.'),
 'sources':('Sources and method · ZENTRIC','External sources behind ZENTRIC market and policy statements, and how the modelled plant figures are derived.')}
for k,(t,dsc) in pages.items():
    head=rd('subhead.html').replace('{TITLE}',t).replace('{DESC}',dsc).replace('{PATH}',k+'/')
    for kk in pages: head=head.replace('{CUR_'+kk+'}',' aria-current="page"' if kk==k else '')
    out=head+rd(k+'.html')+'\n</main>\n'+rd('footer.html').replace('{P}','../').replace('{H}','../')+'\n<script src="../assets/js/site.js" defer></script>\n'+CF+'</body>\n</html>\n'
    os.makedirs(os.path.join(R,k),exist_ok=True); open(os.path.join(R,k,'index.html'),'w',encoding='utf-8').write(out)
print('built', len(home))

# ---------- Spanish (/es/) ----------
ASSET = re.compile(r'(?<=["\s,])((?:\.\./)*)assets/')
deeper = lambda h: ASSET.sub(lambda m: '../' + m.group(1) + 'assets/', h)
E = os.path.join(B, 'es')
rde = lambda f: open(os.path.join(E, f), encoding='utf-8').read()
CFE = CF.replace('Existing Cloudflare Web Analytics (cookieless), kept unchanged from v6.3', 'Cloudflare Web Analytics (cookieless)')
home_es = rde('home.html').replace('{{MIT}}', mit).replace('{{TRANSCRIPT}}', '')
home_es = home_es.replace('{{FOOTER}}', rde('footer.html').replace('{P}', '').replace('{H}', ''))
home_es = home_es.replace('<script src="assets/js/site.js" defer></script>', '<script src="assets/js/site.js" defer></script>\n' + CFE)
home_es = deeper(home_es)
os.makedirs(os.path.join(R, 'es'), exist_ok=True)
open(os.path.join(R, 'es', 'index.html'), 'w', encoding='utf-8').write(home_es)
pages_es = {'technology': ('Tecnología · ZENTRIC', 'Cómo funciona la planta modular de e-metanol de ZENTRIC: proceso, módulos, cifras del modelo de ingeniería de la planta de 10 t/día (diseño rev. C) y un ejemplo de sitio resuelto.'),
 'market': ('Mercado y regulación · ZENTRIC', 'Cómo tratan el e-metanol el RCDE UE, el UK ETS, FuelEU Maritime y el mandato SAF del Reino Unido, con fuentes oficiales revisadas el 3 de diciembre de 2026. Información general, no asesoramiento legal.'),
 'faq': ('Preguntas frecuentes · ZENTRIC', 'Respuestas directas sobre el diseño de la planta modular de e-metanol de ZENTRIC, su etapa, cifras, certificación, seguridad y cómo trabajar con nosotros.'),
 'sources': ('Fuentes y método · ZENTRIC', 'Fuentes externas detrás de las afirmaciones de mercado y regulación de ZENTRIC, y cómo se obtienen las cifras modeladas de la planta.')}
for k, (t, dsc) in pages_es.items():
    head = rde('subhead.html').replace('{TITLE}', t).replace('{DESC}', dsc).replace('{PATH}', k + '/')
    for kk in pages_es: head = head.replace('{CUR_' + kk + '}', ' aria-current="page"' if kk == k else '')
    out = head + rde(k + '.html') + '\n</main>\n' + rde('footer.html').replace('{P}', '../').replace('{H}', '../') + '\n<script src="../assets/js/site.js" defer></script>\n' + CFE + '</body>\n</html>\n'
    out = deeper(out)
    os.makedirs(os.path.join(R, 'es', k), exist_ok=True); open(os.path.join(R, 'es', k, 'index.html'), 'w', encoding='utf-8').write(out)
print('built es', len(home_es))
