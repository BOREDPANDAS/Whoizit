import random, statistics as st, math
random.seed(7)
# Facebook MAU (millions), monthly anchors
anch={(2007,6):30,(2007,12):55,(2008,6):90,(2008,12):140,(2009,6):250,(2009,12):350,(2010,6):500,(2010,12):600}
months=[(y,m) for y in range(2007,2011) for m in range(1,13) if (y,m)>=(2007,6)]
keys=sorted(anch)
def fb(t):
    for a,b in zip(keys,keys[1:]):
        if a<=t<=b:
            ia=months.index(a); ib=months.index(b); it=months.index(t)
            f=(it-ia)/(ib-ia); return anch[a]*(anch[b]/anch[a])**f
    return anch[keys[-1]]
FX=9300
def lg(lo,hi): return math.exp(random.uniform(math.log(lo),math.log(hi)))
def run():
    # poker
    s0=0.112618/30; s_end=lg(0.002,0.010); decay=random.uniform(0.55,1.0)
    a0=0.0026; a_end=lg(0.006,0.015)
    # farm
    f08=lg(0.001,0.006); f10=lg(0.003,0.025); fa=lg(0.02,0.06)
    res={}
    cum=0
    for t in months:
        i=months.index(t)
        # poker share path
        i08=months.index((2008,12)); 
        if i<=i08: sh=s0*(s_end/s0)**(i/i08)
        else: sh=s_end*(decay**((i-i08)/24))
        ap=a0*(a_end/a0)**min(1,i/12)
        pdau=fb(t)*1e6*sh
        prev=pdau*ap*30*FX
        # farm: launch Feb 2008
        fdau=0; frev=0
        if t>=(2008,2):
            if t<=(2008,12):
                j=months.index(t)-months.index((2008,2)); n=months.index((2008,12))-months.index((2008,2))
                fs=0.0005*(f08/0.0005)**(j/n)
            elif t<=(2010,6):
                j=months.index(t)-months.index((2008,12)); n=months.index((2010,6))-months.index((2008,12))
                fs=f08*(f10/f08)**(j/n)
            else: fs=f10
            fdau=fb(t)*1e6*fs
            arp=fa*min(1,0.4+0.6*max(0,months.index(t)-months.index((2008,2)))/12)
            frev=fdau*arp*30*FX
        dau=pdau+fdau
        cost=(dau/1000)*15*FX + 11.5e6 + 8e6*(dau/50000) + 0.25*(prev+frev)
        net=prev+frev-cost
        cum+=net
        res[t]=(pdau,fdau,prev,frev,net,cum)
    return res
R=[run() for _ in range(5000)]
def pct(v): v=sorted(v); return v[len(v)//10],v[len(v)//2],v[9*len(v)//10]
for t,lab in [((2007,12),"Dec07"),((2008,6),"Jun08"),((2008,12),"Dec08"),((2009,6),"Jun09"),((2009,12),"Dec09"),((2010,6),"Jun10"),((2010,12),"Dec10")]:
    p=pct([r[t][0] for r in R]); f=pct([r[t][1] for r in R]); n=pct([r[t][4] for r in R]); c=pct([r[t][5] for r in R])
    print(lab,"pokerDAU",[f"{x/1e3:.0f}k" for x in p],"farmDAU",[f"{x/1e3:.0f}k" for x in f],"net/mo",[f"{x/1e6:.0f}M" for x in n],"cum",[f"{x/1e9:.2f}B" for x in c])
print("P farm>1M DAU by Dec09",sum(r[(2009,12)][1]>1e6 for r in R)/len(R))
print("P farm>5M DAU by Jun10",sum(r[(2010,6)][1]>5e6 for r in R)/len(R))
print("P poker>1M DAU Dec08",sum(r[(2008,12)][0]>1e6 for r in R)/len(R))
