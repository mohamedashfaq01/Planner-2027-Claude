# usage: python3 -I build.py GLASS_DIR OUT.html
import base64,json,os,sys
g,out=sys.argv[1:3]; n=f=f"{g}/fonts"
b=lambda p:base64.b64encode(open(p,"rb").read()).decode(); rd=lambda p:open(f"{g}/{p}").read()+"\n" if os.path.exists(f"{g}/{p}") else ""
face=lambda k,p,x="":f"@font-face{{font-family:{k};src:url(data:font/woff2;base64,{b(p)}) format('woff2');{x}}}"
css=face("Kufi",f"{n}/ReemKufi-latin.woff2","font-weight:400 700")+face("Quran",f"{n}/AmiriQuran-arabic.woff2")+face("Nasta",f"{n}/Nastaliq-arabic.woff2","font-weight:400 700")+face("Body",f"{f}/hanken.woff2","font-weight:100 900")
css+="".join(rd(p) for p in("kit/kit.css","kit/home.css","today/today.css","week/week.css","habits/habits.css","goals/goals.css"))
js="".join(rd(p) for p in("art/hero.js","art/habits.js","art/year.js"))+"const QUOTES="+json.dumps(json.load(open(f"{g}/art/quotes.json")),ensure_ascii=False)+";\n"+"".join(rd(p) for p in("kit/app.js","kit/home.js","today/today.js","week/week.js","habits/habits.js","goals/goals.js"))
open(out,"w").write(rd("kit/shell.html").replace("/*CSS*/",css).replace("/*JS*/",js.replace("</script","<\\/script"))); print("built",out)
