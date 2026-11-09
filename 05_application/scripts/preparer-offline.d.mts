export const modeleWorker: string;
export function hash(b: string | Uint8Array): string;
export interface ManifesteOffline { schema_version: string; version: string; octets: number; fichiers: {chemin:string;octets:number;sha256:string}[] }
export function construireManifeste(fichiers: Map<string, Buffer>, modele?: string): ManifesteOffline;
export function workerPour(m: ManifesteOffline): string;
export function fichiersDistribution(racine?: string): Map<string, Buffer>;
