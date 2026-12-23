import json
w=json.load(open("words.json"))
fix={"Manis":"Anis","kedua":"ke-2","Romajela":"Romagella","GRM":"JRM","Rumah,":"Rumah","hutan":"Hutan","350":"RM350","-sama":"","Sama":"sambil-sambil","-ramai":"","ramai":"ramai-ramai",".30":"","9":"9.30","7":"7.00","Tarik":"Tarik"}
o=[]
for a,b,x in w:
    if x.lower().strip("?.")=="tau": continue
    if abs(a-15.18)<.01: x="Siapa"
    if x=="20": a=11.72
    x=fix.get(x,x)
    if x=="": o[-1][1]=b; continue
    o.append([a,b,x])
n=[4,3,2,1,3, 4,4,2,3, 2,3,3,4, 2,2,4, 4,4, 3,3,4,2, 3,3,2, 3,5,2,2]
s=" ".join(x[2] for x in o);print(len(o),s)
br="Hari ke-2 sempena|JRMT Customer|Privilege Week.|Apa yang special?|Jom Anis tunjuk.|20 pelanggan terawal|kita nak bagi|welcome gift.|Siapa cepat|dia dapat|Yang specialnya|hari ni kita punya|morning coffee,|kita buat|3 jenis air|Kopi Ratu,|Kopi Romagella|Dan juga Teh Tarik|Jadi mereka|yang membeli|sambil-sambil tu|boleh minum|Dan tentulah|promosi|Semua produk JRM|Rumah Hutan|dan juga merchandise|Dan yang best lagi|Setiap belian|ada gift|yang menarik|Setiap belian|RM350 ke atas|Anda layak untuk|join Spin & Win|Dan juga belian|RM350 anda|boleh join|mystery gift|kat dalam ni|Semua ada hadiah|Jadi jemput datang|ramai-ramai|bermula jam|9.30 pagi|sehingga pukul|7.00 petang".split("|")
i=0;C=[]
for b in br:
    k=len(b.split());c=o[i:i+k];assert [x[2] for x in c]==b.split(),(b,c);i+=k;C.append(c)
assert i==len(o)
m=json.load(open("site/meta.json"));m["subs"]=C
open("site/data.js","w").write("window.DATA="+json.dumps(m,ensure_ascii=False))
