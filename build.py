import base64, sys, os
sh=open('src/shell.html').read(); css=open('src/app.css').read(); js=open('src/app.js').read()
src=sh.replace('/*__CSS__*/',css).replace('//__JS__',js)
open('app.html','w').write(src)
lib=open('vendor/qrcode.js').read()
b64=lambda p:'data:image/webp;base64,'+base64.b64encode(open(p,'rb').read()).decode()
online='--local' not in sys.argv
out=next((a for a in sys.argv[1:] if not a.startswith('--')),'dist')
os.makedirs(out,exist_ok=True)
s=src.replace('__QRCODE_LIB__',lib).replace('__LOGO_BRANCO__',b64('logo/cgcx-branco.webp')).replace('__LOGO_COR__',b64('logo/cgcx-cor.webp')).replace('__MARCA__',b64('logo/marca-branca.webp'))
if online:
    s=s.replace('__SUPABASE_URL__','https://iauunfogcpikzjlvquje.supabase.co').replace('__SUPABASE_KEY__','sb_publishable_g1TOoApqbufc5iOwLvk8Kg_4VZ7V1XT')
for modo,fn in [('participante','index.html'),('facilitador','facilitador.html')]:
    open(os.path.join(out,fn),'w').write(s.replace('__MODO__',modo))
print('built',out,'online' if online else 'local')
