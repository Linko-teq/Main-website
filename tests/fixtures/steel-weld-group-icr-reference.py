# Independent numerical model, not an independent AISC interpretation.
import numpy as np
from scipy.integrate import quad
from scipy.optimize import minimize_scalar,brentq
from math import hypot,asin,pi,sin,sqrt
R=.75*.6*482.6*8/sqrt(2)
segments=[(0,-100,0,100),(0,100,100,100),(0,-100,100,-100)]
def calc(c,enh,ultimate=False):
    def motion(s,t):
        x1,y1,x2,y2=s; dx=x2-x1;dy=y2-y1;L=hypot(dx,dy);x=x1+dx*t;y=y1+dy*t
        vx=y;vy=-(x-c);speed=hypot(vx,vy)
        if speed==0:return (x,y,L,vx,vy,speed,0,0,float('inf'))
        theta=asin(min(1,abs(dx*vy-dy*vx)/(L*speed)))*180/pi
        dm=.209*(theta+2)**(-.32)*8;du=min(.17,1.087*(theta+6)**(-.65))*8
        return x,y,L,vx,vy,speed,theta,dm,(du if ultimate else min(dm,du))/speed
    limits=[]
    for s in segments:
        fun=lambda t:motion(s,t)[8]
        for a,b in zip(np.linspace(0,1,65)[:-1],np.linspace(0,1,65)[1:]):
            limits.extend((fun(a),fun(b),minimize_scalar(fun,bounds=(a,b),method='bounded',options={'xatol':1e-12}).fun))
    limit=min(limits)
    def comp(s,t,mode):
        x,y,L,vx,vy,speed,theta,dm,_=motion(s,t)
        if speed==0:return 0
        z=min(19/9 if ultimate else 1,limit*speed/dm)
        f=R*(1+.5*sin(theta*pi/180)**1.5 if enh else 1)*(z*(1.9-.9*z))**.3*L
        fx,fy=f*vx/speed,f*vy/speed
        return fy if mode==0 else (x-25)*fy-y*fx
    Fy=sum(quad(lambda t:comp(s,t,0),0,1,epsabs=1e-5,limit=300)[0] for s in segments)
    M=sum(quad(lambda t:comp(s,t,1),0,1,epsabs=1e-4,limit=300)[0] for s in segments)
    return Fy,M
if __name__=="__main__":
    for enh,js in [(False,1.1861583795182513),(True,.9360339487509347)]:
        c=brentq(lambda c:calc(c,enh)[1]-275*calc(c,enh)[0],-20,20,xtol=1e-9)
        Fy,M=calc(c,enh);ratio=150000/abs(Fy)
        print("directional",enh,"center",c,"ratio",ratio,"resistance kN",abs(Fy)/1000,"relative difference",abs(js-ratio)/ratio)

    for enh,js in [(False,1.1480807177927124),(True,.9062175486577606)]:
        c=brentq(lambda c:calc(c,enh,True)[1]-275*calc(c,enh,True)[0],-20,20,xtol=1e-9)
        Fy,M=calc(c,enh,True);ratio=150000/abs(Fy)
        print("first-ultimate directional",enh,"center",c,"ratio",ratio,"resistance kN",abs(Fy)/1000,"relative difference",abs(js-ratio)/ratio)
