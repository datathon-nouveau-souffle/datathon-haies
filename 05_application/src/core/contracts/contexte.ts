import type {LigneGeo} from './v0_2';
export interface CoucheContexte {
 readonly id:'routes'|'hydrographie'; readonly libelle:string; readonly source_id:string;
 readonly millesime:number|null; readonly date_recuperation:string; readonly entree_sha256:string;
 readonly features:readonly {readonly type:'Feature';readonly properties:{readonly id:string};readonly geometry:LigneGeo}[];
}
export interface FichierContexte {
 readonly schema_version:'1.0';readonly fictif:boolean;readonly usage:'contexte_visuel';readonly couches:readonly CoucheContexte[];
}
