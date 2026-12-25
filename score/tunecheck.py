# strong-beat notes that fight the chord under them (a semitone away and not in it)
import arenas as A
from band import midi
for n,s in A.SCORE.items():
    if n[-1] not in 'AB' or s['ch'][0] not in A.CHM: continue
    p=0; bad=[]; hi=0; lo=999
    for nt,l in s['mel']:
        if nt:
            m=midi(nt); hi=max(hi,m); lo=min(lo,m); C={q%12 for q in A.CHM[s['ch'][int(p//4)]]}
            if p%2==0 or l>=1.5:
                if m%12 not in C and any((m+d)%12 in C for d in(1,-1)): bad.append((int(p//4)+1,p%4,nt,s['ch'][int(p//4)],l))
        p+=l
    print(n,'range',lo,hi,'clashes',bad)
