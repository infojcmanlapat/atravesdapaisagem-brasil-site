#!/usr/bin/env python3
"""Static generator for /portugues/ (Brazilian Portuguese study diary).

Reads  data/portugues/*.json + data/portugues/entries/*.json
Writes portugues/index.html, portugues/<entry>/index.html, portugues/portugues.css

Run from anywhere:  python3 tools/build_portugues.py
See README.md ("Português") for how to add an entry, a video, a guide or an ebook.
"""
import json, os, re, glob, math, sys
from html import escape as E

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = os.path.join(ROOT, 'data', 'portugues')
OUT = os.path.join(ROOT, 'portugues')
SITE = 'https://brasil.jcmsite.com'

MONTHS = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
MABBR = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
MAX_EXPR, MAX_INTRO, MAX_NOTE, MAX_GLOSS, MAX_TERM = 5, 190, 120, 30, 19
warnings = []

def load(name):
    with open(os.path.join(DATA, name), encoding='utf-8') as f:
        return json.load(f)

def date_long(d):
    y, m, dd = d.split('-'); return '%s de %s de %s' % (dd, MONTHS[int(m)-1], y)
def date_short(d):
    y, m, dd = d.split('-'); return '%s %s %s' % (dd, MABBR[int(m)-1], y)

def load_entries():
    out = []
    for p in sorted(glob.glob(os.path.join(DATA, 'entries', '*.json'))):
        e = json.load(open(p, encoding='utf-8'))
        e['slug'] = os.path.splitext(os.path.basename(p))[0]
        for k in ('date', 'title', 'intro', 'expressions'):
            if not e.get(k):
                sys.exit('%s: missing "%s"' % (p, k))
        if not re.match(r'^\d{4}-\d{2}-\d{2}$', e['date']):
            sys.exit('%s: date must be YYYY-MM-DD' % p)
        if len(e['expressions']) > MAX_EXPR:
            sys.exit('%s: at most %d expressions fit the notebook card' % (p, MAX_EXPR))
        if len(e['intro']) > MAX_INTRO:
            warnings.append('%s: intro is %d chars (> %d), may overflow 3 lines' % (e['slug'], len(e['intro']), MAX_INTRO))
        if e.get('notes') and len(e['notes']) > MAX_NOTE:
            warnings.append('%s: notes %d chars (> %d)' % (e['slug'], len(e['notes']), MAX_NOTE))
        for x in e['expressions']:
            if len(x['gloss']) > MAX_GLOSS: warnings.append('%s: gloss too long: %s' % (e['slug'], x['gloss']))
            if len(x['pt']) > MAX_TERM: warnings.append('%s: term too long: %s' % (e['slug'], x['pt']))
        e.setdefault('category', 'Estudos')
        if not e.get('read_min'):
            words = len((e['intro'] + ' ' + ' '.join(x['pt'] + ' ' + x['gloss'] for x in e['expressions'])).split())
            e['read_min'] = max(1, math.ceil(words / 150))
        out.append(e)
    out.sort(key=lambda e: e['date'], reverse=True)
    return out

SPRITE_EXTRA = '''
<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></symbol>
<symbol id="i-fold" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4.5l2 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.2V12l3.2 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></symbol>
<symbol id="i-ck" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="#eaf6e6" stroke="currentColor" stroke-width="2"/><path d="M7.6 12.4l3 3 5.9-6.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-menu" viewBox="0 0 28 22"><path d="M2 3h24M2 11h24M2 19h24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></symbol>
'''

def sprite():
    home = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    m = re.search(r'<svg width="0" height="0".*?</defs>\s*</svg>', home, re.S)
    s = m.group(0)
    return s.replace('</defs>', SPRITE_EXTRA + '</defs>')

def ico(i, cls=''):
    return '<svg%s aria-hidden="true" width="20" height="20"><use href="#i-%s"/></svg>' % ((' class="%s"' % cls) if cls else '', i)

def head(title, desc, base, rel):
    return '''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#082A21">
<link rel="icon" href="%sfavicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="%sapple-touch-icon.png">
<link rel="preload" href="%sfonts/merriweather.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="%sfonts/yellowtail.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="%sportugues.css">
</head>
''' % (E(title), E(desc), base, base, base, base, rel)

def header(base, self_prefix):
    h = base
    return '''<a class="skip" href="#main">Ir para o conteúdo</a>
%s
<div class="page">
<header class="hdr" id="top">
  <a class="logo" href="%s" aria-label="Através da Paisagem — início"><img src="%simg/logo.png" width="488" height="256" alt="Através da Paisagem"></a>
  <a class="logo-hit" href="%s" aria-label="Através da Paisagem — início"></a>
  <nav id="nav" class="nav" aria-label="Principal">
    <a class="n1" href="%s">Início</a>
    <a class="n2" href="%s#vlogs">Vlogs</a>
    <a class="n3 on" href="%s" aria-current="page">Português</a>
    <a class="n4" href="%s#paisagens">Paisagens</a>
    <a class="n5" href="%s#loja">Loja</a>
    <a class="n6" href="%s#musica">Música</a>
    <a class="n7" href="%s#diario">Diário</a>
  </nav>
  <div class="social">
    <a class="ic ic-yt" href="#" aria-label="YouTube (em breve)"><svg width="24" height="24" aria-hidden="true"><use href="#i-yt"/></svg></a>
    <a class="ic ic-ig" href="https://www.instagram.com/atravesdapaisagem/" target="_blank" rel="noopener noreferrer" aria-label="Instagram de Através da Paisagem"><svg width="24" height="24" aria-hidden="true"><use href="#i-ig"/></svg></a>
    <a class="ic ic-sp" href="#" aria-label="Spotify (em breve)"><svg width="24" height="24" aria-hidden="true"><use href="#i-sp"/></svg></a>
  </div>
  <button class="nav-toggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="nav"><svg width="28" height="22" aria-hidden="true"><use href="#i-menu"/></svg></button>
</header>
''' % (sprite(), h, h, h, h, h, self_prefix, h, h, h, h)

def video_block(e, site):
    vid = (e.get('youtube_id') or site.get('featured_youtube_id') or '').strip()
    vt = e.get('video_title') or site.get('featured_video_title') or 'Vídeo do canal'
    if vid:
        return '''<div class="vbox" data-yt="%s" data-title="%s">
        <img src="https://i.ytimg.com/vi/%s/hqdefault.jpg" alt="" loading="lazy">
        <span class="shade"></span><span class="vt">%s<small>YouTube</small></span>
        <button class="vplay" type="button" aria-label="Reproduzir vídeo: %s">%s</button>
        <noscript><a href="https://www.youtube.com/watch?v=%s" style="position:absolute;inset:0" aria-label="Assistir no YouTube"></a></noscript>
      </div>''' % (E(vid), E(vt), E(vid), E(vt), E(vt), ico('play'), E(vid))
    return '''<div class="vbox is-soon" role="img" aria-label="Espaço reservado para o vídeo do YouTube — em breve">
        <img src="img/photo-default.jpg" alt="" loading="lazy">
        <span class="shade"></span><span class="vt">Vídeo em breve<small>Os vídeos de estudo do JC vão aparecer aqui.</small></span>
        <span class="vplay" aria-hidden="true">%s</span>
        <span class="vsoon">Em breve</span>
        <span class="vbar" aria-hidden="true">%s<i></i>%s</span>
      </div>''' % (ico('play'), ico('play'), ico('yt'))

def stage(e, entries, guides, site, base, rel, is_index):
    # rel = path from this page to /portugues/ ('' for index, '../' for entries)
    others = [x for x in entries if x['slug'] != e['slug']][:3]
    thumbs = ['thumb-1.jpg', 'thumb-2.jpg', 'thumb-3.jpg']
    rec = ''
    for i, x in enumerate(others):
        rec += '''<li><a href="%s%s/"><img src="%simg/%s" alt="" loading="lazy" width="252" height="132"><span class="rt"><h3>%s</h3><time datetime="%s">%s</time></span></a></li>
''' % (rel, x['slug'], rel, x.get('thumb') or thumbs[i % 3], E(x['title']), x['date'], date_short(x['date']))
    if not rec:
        rec = '<li class="recent-empty">Em breve: novas entradas.</li>'
    gl = ''
    for g in guides[:4]:
        if g.get('link', '#') not in ('#', ''):
            gl += '<li><a href="%s" target="_blank" rel="noopener">%s%s</a></li>\n' % (E(g['link']), E(g['short']), '<svg width="18" height="18" aria-hidden="true" style="color:#fcbc02"><use href="#i-arrow"/></svg>')
        else:
            gl += '<li><span class="g">%s<span class="soon">em breve</span></span></li>\n' % E(g['short'])
    ex = ''
    for x in e['expressions']:
        ex += '<li>%s<b>%s</b><span>%s</span></li>\n' % (ico('ck'), E(x['pt']), E(x['gloss']))
    notes = e.get('notes')
    if notes:
        nt = '<p class="note-text">%s</p>' % E(notes)
    else:
        nt = '<p class="note-text is-placeholder">Anotações do JC em breve.</p>'
    photo = e.get('photo') or 'img/photo-default.jpg'
    photo_src = (base_img(photo, rel))
    alt = e.get('photo_alt') or ('Foto da entrada' if e.get('photo') else 'Foto ilustrativa da praia de Copacabana')
    h1 = '<h1 class="sr">Português Brasileiro — Diário de Estudos</h1>'
    return '''<main id="main">
%s
<div class="m-hero" aria-hidden="true"><div class="m-hero-a"></div><div class="m-hero-b"></div></div>
<p class="subline">Idioma • Cultura • Expressões • Prática</p>
<section class="stage" aria-label="Diário de Aprendizado">
  <article class="nb">
    <span class="art art-ribbon" aria-hidden="true"></span>
    <span class="art art-dtitle" aria-hidden="true"></span>
    <h2 class="sr">Diário de Aprendizado</h2>
    <p class="meta"><span>%s<time datetime="%s">%s</time></span><i class="dot"></i><span>%s%s</span><i class="dot"></i><span>%s%d min de leitura</span></p>
    <h2 class="etitle">%s</h2>
    <p class="intro">%s</p>
    <div class="cardwrap"><span class="art art-tag-exp" aria-hidden="true"></span>
    <section class="card card-exp" aria-labelledby="h-exp">
      <h3 class="sr" id="h-exp">Expressões Principais</h3>
      <ul class="exp-list">
%s      </ul>
    </section></div>
    <div class="cardwrap"><span class="art art-tag-notes" aria-hidden="true"></span>
    <section class="card card-notes" aria-labelledby="h-notes">
      <h3 class="sr" id="h-notes">Minhas Anotações</h3>
      %s
    </section></div>
    <figure class="polaroid"><div class="pol"><img src="%s" alt="%s" width="478" height="422"></div></figure>
    <span class="art art-sketch" aria-hidden="true"></span>
  </article>
  <aside class="side" aria-label="Barra lateral">
    <div class="vid">
      %s
    </div>
    <section class="panel guides" aria-labelledby="h-guias">
      <span class="art art-head-guias" aria-hidden="true"></span>
      <h2 class="sr" id="h-guias">Guias de Estudo</h2>
      <ul class="guide-list">
%s      </ul>
    </section>
    <section class="panel panel-recent" aria-labelledby="h-rec">
      <span class="art art-head-rec" aria-hidden="true"></span>
      <h2 class="sr" id="h-rec">Entradas Recentes</h2>
      <ul class="recent-list">
%s      </ul>
    </section>
  </aside>
</section>
''' % (h1, ico('cal'), e['date'], date_long(e['date']), ico('fold'), E(e['category']), ico('clock'), e['read_min'],
       E(e['title']), E(e['intro']), ex, nt, photo_src, E(alt), video_block(e, site), gl, rec)

def base_img(p, rel):
    if re.match(r'^(https?:)?//', p): return p
    return rel + p.lstrip('/')

def cards_entries(entries, rel):
    s = ''
    for e in entries:
        s += '''<a class="c" href="%s%s/"><span class="k">%s</span><time datetime="%s">%s</time><h3>%s</h3><p>%s</p></a>
''' % (rel, e['slug'], E(e.get('unit') or e['category']), e['date'], date_long(e['date']), E(e['title']), E(e['intro']))
    return s

def cards_guides(guides):
    s = ''
    for g in guides:
        link = g.get('link', '#')
        tag = ('<span class="soon-tag">Download em breve</span>' if link in ('#', '') else '<span class="soon-tag" style="border-style:solid">Baixar PDF</span>')
        tagw = 'a' if link not in ('#', '') else 'div'
        attrs = (' href="%s" target="_blank" rel="noopener"' % E(link)) if tagw == 'a' else ''
        s += '<%s class="c"%s><span class="k">%s</span><span class="when">%s</span><h3>%s</h3><p>%s</p>%s</%s>\n' % (
            tagw, attrs, E(g['unit']), E(g['period']), E(g['title']), E(g['description']), tag, tagw)
    return s

def cards_ebooks(ebooks):
    s = ''
    for b in ebooks:
        free = b['kind'] == 'free'
        link = b.get('link', '#')
        cover = ('<img src="%s" alt="Capa de %s" loading="lazy">' % (E(b['cover']), E(b['title']))) if b.get('cover') else 'Capa<br>em breve'
        price = 'Gratuito' if free else ('R$ %s' % b['price'] if b.get('price') else 'Preço a definir')
        if link in ('#', ''):
            act = '<span class="soon-tag">Em breve</span>'
        else:
            act = '<span class="soon-tag" style="border-style:solid">%s</span>' % ('Baixar grátis' if free else 'Comprar')
        tagw = 'a' if link not in ('#', '') else 'div'
        attrs = (' href="%s" target="_blank" rel="noopener"' % E(link)) if tagw == 'a' else ''
        s += '''<%s class="c"%s><div class="cover">%s</div><span class="k%s">%s</span><h3>%s</h3><p>%s</p><span class="price">%s</span>%s</%s>
''' % (tagw, attrs, cover, ' free' if free else '', 'Gratuito' if free else 'À venda', E(b['title']), E(b['description']), price, act, tagw)
    return s

def roadmap(r):
    s = ''
    for u in r['units']:
        s += '<li class="%s"%s><span class="n" aria-hidden="true">%d</span><span>%s</span><span class="w">%s</span></li>\n' % (
            u['state'], ' aria-current="step"' if u['state'] == 'current' else '', u['n'], E(u['title']), E(u['when'] or 'concluída'))
    later = ''.join('<span>%s · %s · %s</span>' % (E(x['phase']), E(x['year']), E(x['goal'])) for x in r['later'])
    return s, later

def foot(rel):
    return '''<footer class="foot"><span>© Através da Paisagem Brasil · Diário de Estudos de Português Brasileiro</span><a href="%s">Voltar ao início</a></footer>
''' % (('../' if rel == '' else '../../'))

def page_index(entries, guides_data, ebooks, road, site):
    e = entries[0]
    guides = guides_data['guides']
    rs, later = roadmap(road)
    more = '''<div class="more">
<section class="sec" id="entradas" aria-labelledby="s-ent"><h2 id="s-ent">Todas as Entradas</h2>
<p class="lead">Cada entrada reúne as expressões principais de uma lição de estudo.</p>
<div class="cards">
%s</div></section>
<section class="sec" id="guias" aria-labelledby="s-gui"><h2 id="s-gui">Guias de Estudo</h2>
<p class="lead">Cada guia semanal traz: %s.</p>
<div class="cards">
%s</div></section>
<section class="sec" id="trilha" aria-labelledby="s-tri"><h2 id="s-tri">Minha Trilha</h2>
<p class="lead">%s · %s.</p>
<ol class="road">
%s</ol><div class="later">%s</div></section>
<section class="sec" id="ebooks" aria-labelledby="s-eb"><h2 id="s-eb">E-books</h2>
<p class="lead">Materiais gratuitos e pagos em preparação. Por enquanto, nenhum está disponível.</p>
<div class="cards">
%s</div></section>
<p class="notice">Este diário está em construção. Vídeos, downloads e e-books ainda não foram publicados.</p>
%s</div>
</div>
''' % (cards_entries(entries, ''), ', '.join(guides_data['sections']).replace(', Palavra do Dia', ' e Palavra do Dia'),
       cards_guides(guides), E(road['phase']), E(road['daily']), rs, later, cards_ebooks(ebooks), foot(''))
    html = head('Português Brasileiro — Diário de Estudos | Através da Paisagem Brasil',
                'Diário de estudos de português brasileiro: entradas, vídeos, guias de estudo e e-books.', '../', '') \
        + '<body>\n' + header('../', '') + stage(e, entries, guides, site, '../', '', True) + '</main>\n' + more \
        + '<script src="portugues.js" defer></script>\n</body>\n</html>\n'
    return html

def page_entry(e, entries, guides_data, site):
    guides = guides_data['guides']
    back = '''<div class="more"><section class="sec"><p class="lead"><a href="../#entradas" style="color:#fcbc02;text-decoration:underline">← Todas as entradas</a></p></section>
%s</div>
</div>
''' % foot('../')
    return head('%s | Diário de Estudos — Através da Paisagem Brasil' % e['title'], e['intro'], '../../', '../') \
        + '<body>\n' + header('../../', '../') + stage(e, entries, guides, site, '../../', '../', False) + '</main>\n' + back \
        + '<script src="../portugues.js" defer></script>\n</body>\n</html>\n'

JS = '''(function(){
  var b=document.querySelector('.nav-toggle'),n=document.getElementById('nav');
  if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);});}
  document.querySelectorAll('.vbox[data-yt]').forEach(function(v){
    var btn=v.querySelector('.vplay');
    if(!btn)return;
    btn.addEventListener('click',function(){
      var f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(v.dataset.yt)+'?autoplay=1&rel=0';
      f.title=v.dataset.title||'Vídeo do YouTube';
      f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen=true;
      v.innerHTML='';v.appendChild(f);
    });
  });
})();
'''

def build_css():
    css = open(os.path.join(ROOT, 'tools', 'portugues', 'portugues.src.css'), encoding='utf-8').read()
    def conv(m):
        v = float(m.group(1)) / 16
        return (('%.4f' % v).rstrip('0').rstrip('.') or '0') + 'rem'
    return re.sub(r'(?<![\w.#-])(-?\d*\.?\d+)u(?![\w-])', conv, css)

def main():
    entries = load_entries()
    if not entries: sys.exit('no entries')
    guides = load('study_guides.json'); ebooks = load('ebooks.json')['ebooks']
    road = load('roadmap.json'); site = load('site.json')
    guides['guides'].sort(key=lambda g: g['order'])
    os.makedirs(OUT, exist_ok=True)
    w = lambda p, s: open(p, 'w', encoding='utf-8').write(s)
    w(os.path.join(OUT, 'index.html'), page_index(entries, guides, ebooks, road, site))
    for e in entries:
        d = os.path.join(OUT, e['slug']); os.makedirs(d, exist_ok=True)
        w(os.path.join(d, 'index.html'), page_entry(e, entries, guides, site))
    w(os.path.join(OUT, 'portugues.css'), build_css())
    w(os.path.join(OUT, 'portugues.js'), JS)
    print('built %d entries' % len(entries))
    for x in warnings: print('WARN', x)

if __name__ == '__main__':
    main()
