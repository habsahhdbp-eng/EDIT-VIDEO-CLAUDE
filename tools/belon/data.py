# Hasilkan data.js: garis masa, potongan dan subtitle (| = subtitle baru, ^ = sembunyi kerana tajuk besar menyebutnya)
import json,re,sys
from tl import T,TOT,M,A,B
S="""^Sempena JRMT Customer Privilege Week 2026 | Kami bawakan | ^satu permainan khas | untuk korang | ^Mystery Gift Balloon |
Dengan pembelian | RM350 ke atas | korang dah berpeluang | untuk main | Pertama | pilih satu belon | yang berkenan | di hati |
Yang pink ni | macam ada rezeki | Tapi yang kuning ni | macam | memanggil-manggil | pula | Aduh | susahnya nak | buat keputusan |
Lepas tu | korang kena | kecahkan belon ni | ^Bismillah | ^Satu | ^dua | ^tiga | ^PAP! | Ya Allah! | Kita yang pecahkan | kita pula | yang terkejut |
Dalam belon ni | ada satu | gulungan kertas | yang menentukan | hadiah misteri korang | Dan saya dapat… | ^Weh! | ^Seriuslah | ^dapat ni! |
Kadang-kadang | bukan nilai hadiah | yang buat | kita bahagia | Tapi rasa dihargai tu | yang paling | bermakna |
Ini tanda kecil | penghargaan kami | buat korang | yang sentiasa | menyokong kami | Jadi | dari 22 hingga 26 | Disember 2026 | jom datang ke |
Stokis JRM Holistik | Terengganu | Kuala Berang | ^Mana tahu belon yang korang pilih tu ada kejutan yang paling korang suka |
^Pilih satu | ^pecahkan satu | ^bawa pulang kejutan"""
w=json.load(open("words.json"));q=[]
for a,b,x in w:
    if x.startswith("-"): q[-1][1]=b
    else: q.append([a,b])
i=0;subs=[]
for c in S.split("|"):
    c=c.strip();h=c[0]=="^";L=[]
    for x in c.lstrip("^").split(): L.append([round(T(q[i][0]),3),round(T(q[i][1]),3),x]);i+=1
    if L[0][0]<M["speechEnd"]: subs.append(dict(h=h,w=L))
assert i==len(q),(i,len(q))
subs=[s for s in subs if s["w"][0][2]!="Mana"]
json.dump(dict(k=M["k"],pts=M["pts"],speechEnd=M["speechEnd"],total=TOT,cuts=[round(s[0],3) for s in A],subs=subs),open("d.json","w"),ensure_ascii=False)
open(sys.argv[1],"w").write("window.DATA="+open("d.json").read())
