"""Carte des contours reçus et du candidat H11, sans données naturalistes."""
import json,os,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale'
os.environ.setdefault('MPLCONFIGDIR',str(META/'local/matplotlib'))
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import PathPatch,Patch
from matplotlib.path import Path as MPath
from shapely.geometry import shape
from shapely.geometry.polygon import orient

def paint(ax,geom,fill,edge='#7d8b87',width=.6,simplify=0):
    if simplify:geom=geom.simplify(simplify,preserve_topology=True)
    polygons=[geom] if geom.geom_type=='Polygon' else list(geom.geoms)
    for poly in polygons:
        poly=orient(poly,sign=1);vertices=[];codes=[]
        for ring in [poly.exterior,*poly.interiors]:
            points=list(ring.coords);vertices.extend(points)
            codes.extend([MPath.MOVETO]+[MPath.LINETO]*(len(points)-2)+[MPath.CLOSEPOLY])
        ax.add_patch(PathPatch(MPath(vertices,codes),facecolor=fill,edgecolor=edge,lw=width))

def features(record):
    with zipfile.ZipFile(ROOT/record['archive']) as z:
        return [f for n in z.namelist() if n.endswith('.geojson') for f in json.loads(z.read(n))['features']]

def scale(ax,x,y,length,label):
    ax.plot([x,x+length],[y,y],color='#253a35',lw=2)
    ax.text(x+length/2,y+1000,label,ha='center',va='bottom',fontsize=8,color='#253a35')

def main():
    records={r['id']:r for r in json.loads((META/'wfs_resultats.json').read_text(encoding='utf-8'))}
    site=shape(json.loads((META/'CANDIDAT_H11_2154.geojson').read_text(encoding='utf-8'))['features'][0]['geometry'])
    report=json.loads((META/'COUVERTURE_CANDIDAT_H11.json').read_text(encoding='utf-8'))
    deps=features(records['D46_departement']);communes=features(records['D46_commune'])
    plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'axes.titleweight':'bold'})
    fig,(left,right)=plt.subplots(1,2,figsize=(13.6,7.5));fig.patch.set_facecolor('#fafbf8')
    fig.subplots_adjust(left=.035,right=.975,top=.84,bottom=.19,wspace=.09)
    fig.text(.04,.945,'Quel périmètre pour le MVP ?',fontsize=23,weight='bold',color='#203e35')
    fig.text(.04,.905,'Collecte régionale en Normandie · candidat historique H11 dans l’Orne',fontsize=12,color='#52665f')
    allbounds=[]
    for f in deps:
        geom=shape(f['geometry']);code=f['properties']['code_insee'];allbounds.append(geom.bounds)
        paint(left,geom,'#dce7d5' if code=='61' else '#e8ece6',simplify=70)
        pt=geom.representative_point()
        left.text(pt.x,pt.y,f['properties']['nom_officiel']+'\n'+code,ha='center',va='center',fontsize=10,color='#314b40')
    paint(left,site,'#df8b40','#a65b24',.65,20)
    center=site.representative_point()
    left.annotate('H11',xy=(center.x,center.y),xytext=(center.x+38000,center.y-32000),arrowprops={'arrowstyle':'->','color':'#a65b24'},fontsize=11,weight='bold',color='#a65b24')
    xmin=min(b[0] for b in allbounds);xmax=max(b[2] for b in allbounds);ymin=min(b[1] for b in allbounds);ymax=max(b[3] for b in allbounds)
    left.set_xlim(xmin-8000,xmax+8000);left.set_ylim(ymin-11000,ymax+5000)
    scale(left,xmin+10000,ymin-4000,50000,'50 km')
    left.set_title('Les cinq départements collectés',loc='left',fontsize=12,pad=15)
    bounds=site.bounds;pad=1500
    labels={'61474':'Gouffern en Auge','61150':'Échauffour','61389':'Ste-Gauburge-\nSte-Colombe','61317':'Orgères','61181':'Gacé','61328':'Le Pin-au-Haras'}
    for f in communes:
        geom=shape(f['geometry'])
        if not geom.intersects(site):continue
        paint(right,geom,'#f1f2ec','#b8c2b7',.4,25)
        if f['properties']['code_insee'] in labels:
            pt=geom.representative_point()
            right.text(pt.x,pt.y,labels[f['properties']['code_insee']],ha='center',va='center',fontsize=7.5,color='#314b40',zorder=5,bbox={'facecolor':'white','edgecolor':'none','alpha':.8,'pad':1})
    paint(right,site,'#edb780','#ad622b',.6,5)
    right.set_xlim(bounds[0]-pad,bounds[2]+pad);right.set_ylim(bounds[1]-pad,bounds[3]+pad)
    scale(right,bounds[0]+500,bounds[1]-900,5000,'5 km')
    area_label=f'{report["site_area_km2"]:.1f}'.replace('.',',')
    right.set_title(f'H11 · {area_label} km² de périmètre officiel',loc='left',fontsize=12,pad=15)
    for ax in [left,right]:
        ax.set_aspect('equal');ax.axis('off')
    fig.legend(handles=[Patch(facecolor='#df8b40',edgecolor='#a65b24',label='Périmètre Natura 2000 FR2502014'),Patch(facecolor='#f1f2ec',edgecolor='#b8c2b7',label='Limites administratives 2026')],loc='lower left',bbox_to_anchor=(.035,.105),frameon=False,ncol=2,fontsize=10)
    fig.text(.04,.074,'29 communes recoupées partiellement ; présence de données distincte de leur exhaustivité. Aucun classement écologique.',fontsize=9,color='#52665f')
    fig.text(.04,.047,'Sources : IGN ADMIN EXPRESS COG 2026 et DREAL Normandie (Natura 2000), Licence Ouverte. Calculs EPSG:2154.',fontsize=8.5,color='#52665f')
    fig.text(.04,.024,'Contours simplifiés uniquement pour l’affichage ; mesures calculées sur les géométries reçues, sans simplification.',fontsize=8.5,color='#52665f')
    fig.savefig(META/'CARTE_PERIMETRES.png',dpi=160,facecolor=fig.get_facecolor())
    fig.savefig(META/'CARTE_PERIMETRES.svg',facecolor=fig.get_facecolor())
    svg=META/'CARTE_PERIMETRES.svg'
    svg.write_text('\n'.join(line.rstrip() for line in svg.read_text(encoding='utf-8').splitlines())+'\n',encoding='utf-8')
    plt.close(fig);print('Carte PNG/SVG exportée.',flush=True)

if __name__=='__main__':main()
