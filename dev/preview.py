# Bundles a single-file, bots-only copy of the game
import re,sys
k=open('cards.js').read(); rec=open('record.js').read(); e=open('engine.js').read(); a=open('app.js').read(); c=open('style.css').read()
names=re.findall(r'^export (?:const|function) (\w+)',e,re.M)
js='const {SPRITE,WORLD,COURT,faceSvg,backSvg}=(()=>{'+re.sub(r'^export ','',k,flags=re.M)+'\nreturn {SPRITE,WORLD,COURT,faceSvg,backSvg};})();\nconst E=(()=>{'+re.sub(r'^export ','',e,flags=re.M)+'\nreturn {'+','.join(names)+'};})();\nconst encodeHand=(()=>{const {SUITS,RANKS,meldOf}=E;'+re.sub(r'^(import .*|export )','',rec,flags=re.M)+'\nreturn encodeHand;})();\n'+re.sub(r'^import .*$','',a,flags=re.M)
def r(x,y):
    global js
    assert x in js,x; js=js.replace(x,y)
r("""<button class="btn ${joining ? '' : 'main'}" data-act="create">Open a table for friends</button>""","")
r("""<button class="btn" data-act="solo">""","""<button class="btn main" data-act="solo">""")
js=re.sub(r'\n    <form class="join".*?</form>','',js)
h=f'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pinochle vs bots</title><meta name="claude:search" content="Playable single-deck partnership pinochle card game against three bots. Bid, say bid or bunch, name trump, pass four cards, show meld and play tricks on a dark teal card table. Scored in tens, first to 1500, with a how-to-play sheet."><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metamorphous&family=Zilla+Slab:wght@600;700&display=swap"><style>{c}</style></head><body><main id="app"></main><div id="toast" role="status" aria-live="polite"></div><dialog id="sheet"></dialog><script type="module">{js}</script></body></html>'
open(sys.argv[1],'w').write(h)
