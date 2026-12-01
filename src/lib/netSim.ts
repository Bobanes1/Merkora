export type PacketStep = {
  id: string;
  layer: 'Anwendung' | 'Transport' | 'Internet' | 'Netzzugang';
  title: string;
  actorFrom: 'Browser' | 'DNS' | 'Router' | 'Server';
  actorTo: 'Browser' | 'DNS' | 'Router' | 'Server';
  protocol: string;
  summary: string;
  headers: string[];
  latencyMs: number;
};

export const PACKET_JOURNEY: PacketStep[] = [
  {
    id: 'dns-req',
    layer: 'Anwendung',
    title: '1. DNS-Anfrage',
    actorFrom: 'Browser',
    actorTo: 'DNS',
    protocol: 'DNS / UDP :53',
    summary: 'Der Browser kennt den Namen „merkora.app“, braucht aber eine IP-Adresse und fragt den DNS-Resolver.',
    headers: ['Query: A merkora.app', 'Transport: UDP Port 53', 'Ziel: 1.1.1.1 (Resolver)'],
    latencyMs: 12,
  },
  {
    id: 'dns-res',
    layer: 'Anwendung',
    title: '2. DNS-Antwort',
    actorFrom: 'DNS',
    actorTo: 'Browser',
    protocol: 'DNS / UDP',
    summary: 'Der DNS-Server antwortet mit der IPv4-Adresse des Zielservers (inkl. TTL für den lokalen Cache).',
    headers: ['Answer: 185.199.108.153', 'TTL: 300 s (Cache)', 'Status: NOERROR'],
    latencyMs: 14,
  },
  {
    id: 'tcp-hs',
    layer: 'Transport',
    title: '3. TCP 3-Way-Handshake',
    actorFrom: 'Browser',
    actorTo: 'Server',
    protocol: 'TCP :443',
    summary: 'SYN → SYN-ACK → ACK: Beide Seiten vereinbaren Sequenznummern für zuverlässige, geordnete Zustellung.',
    headers: ['1) SYN (Seq=100)', '2) SYN-ACK (Seq=500, Ack=101)', '3) ACK (Ack=501)'],
    latencyMs: 24,
  },
  {
    id: 'tls',
    layer: 'Transport',
    title: '4. TLS-Verschlüsselung',
    actorFrom: 'Browser',
    actorTo: 'Server',
    protocol: 'TLS 1.3',
    summary: 'Der Server beweist seine Identität per Zertifikat; beide handeln einen geheimen Sitzungsschlüssel aus.',
    headers: ['ClientHello (Cipher Suites)', 'Server Certificate (CA geprüft)', 'AES-256-GCM Sitzungsschlüssel'],
    latencyMs: 18,
  },
  {
    id: 'http-req',
    layer: 'Anwendung',
    title: '5. HTTP-Request',
    actorFrom: 'Browser',
    actorTo: 'Router',
    protocol: 'HTTPS / GET',
    summary: 'Die verschlüsselte GET-Anfrage verlässt deinen Rechner und wird über IP-Pakete zum nächsten Router geschickt.',
    headers: ['GET /index.html HTTP/2', 'Host: merkora.app', 'IP TTL: 64 · Src: 192.168.1.42'],
    latencyMs: 8,
  },
  {
    id: 'routing',
    layer: 'Internet',
    title: '6. IP-Routing (Hops)',
    actorFrom: 'Router',
    actorTo: 'Server',
    protocol: 'IPv4 / BGP',
    summary: 'Jeder Router prüft die Ziel-IP in seiner Routing-Tabelle, verringert TTL um 1 und leitet das Paket weiter.',
    headers: ['Hop 1: Heimrouter (NAT)', 'Hop 2–6: ISP Backbone', 'Ziel-Netz: 185.199.108.0/22'],
    latencyMs: 16,
  },
  {
    id: 'http-res',
    layer: 'Anwendung',
    title: '7. HTTP-Response (200 OK)',
    actorFrom: 'Server',
    actorTo: 'Browser',
    protocol: 'HTTPS 200 OK',
    summary: 'Der Webserver liefert HTML/CSS/JS zurück. Der Browser entschlüsselt die Pakete und rendert die Seite.',
    headers: ['HTTP/2 200 OK', 'Content-Type: text/html; charset=utf-8', 'Content-Encoding: br (Brotli)'],
    latencyMs: 20,
  },
];

// ---------- IPv4 Subnet & CIDR Calculator ----------

export type SubnetInfo = {
  ip: string;
  cidr: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  networkBits: string;
  hostBits: string;
  scope: string;
};

export function parseIpv4(input: string): number | null {
  const parts = input.trim().split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const oct = Number(part);
    if (oct < 0 || oct > 255) return null;
    n = (n * 256) + oct;
  }
  return n >>> 0;
}

export function formatIpv4(num: number): string {
  const u = num >>> 0;
  return [(u >>> 24) & 255, (u >>> 16) & 255, (u >>> 8) & 255, u & 255].join('.');
}

function ipScope(u: number): string {
  const a = (u >>> 24) & 255;
  const b = (u >>> 16) & 255;
  if (a === 10) return 'Privat (RFC 1918 · 10.0.0.0/8)';
  if (a === 172 && b >= 16 && b <= 31) return 'Privat (RFC 1918 · 172.16.0.0/12)';
  if (a === 192 && b === 168) return 'Privat (RFC 1918 · 192.168.0.0/16)';
  if (a === 127) return 'Loopback (localhost)';
  if (a === 169 && b === 254) return 'Link-Local (APIPA)';
  return 'Öffentliche IPv4-Adresse';
}

export function calcSubnet(ipStr: string, cidrRaw: number): SubnetInfo | null {
  const ipNum = parseIpv4(ipStr);
  if (ipNum === null) return null;
  const cidr = Math.max(0, Math.min(32, Math.round(cidrRaw)));
  const maskNum = cidr === 0 ? 0 : ((0xffffffff << (32 - cidr)) >>> 0);
  const wildcardNum = (~maskNum) >>> 0;
  const networkNum = (ipNum & maskNum) >>> 0;
  const broadcastNum = (networkNum | wildcardNum) >>> 0;
  const totalAddresses = Math.pow(2, 32 - cidr);
  const usableHosts = cidr === 32 ? 1 : cidr === 31 ? 2 : Math.max(0, totalAddresses - 2);
  const firstHostNum = cidr >= 31 ? networkNum : (networkNum + 1) >>> 0;
  const lastHostNum = cidr >= 31 ? broadcastNum : (broadcastNum - 1) >>> 0;

  const bin32 = ipNum.toString(2).padStart(32, '0');
  const formatBin = (s: string, offset: number) =>
    s
      .split('')
      .map((ch, idx) => ((offset + idx) > 0 && (offset + idx) % 8 === 0 ? '.' + ch : ch))
      .join('');

  return {
    ip: formatIpv4(ipNum),
    cidr,
    mask: formatIpv4(maskNum),
    wildcard: formatIpv4(wildcardNum),
    network: formatIpv4(networkNum),
    broadcast: formatIpv4(broadcastNum),
    firstHost: formatIpv4(firstHostNum),
    lastHost: formatIpv4(lastHostNum),
    totalAddresses,
    usableHosts,
    networkBits: formatBin(bin32.slice(0, cidr), 0),
    hostBits: formatBin(bin32.slice(cidr), cidr),
    scope: ipScope(ipNum),
  };
}

// ---------- HTTP Status Codes ----------

export type HttpStatusInfo = { code: number; name: string; group: '2xx' | '3xx' | '4xx' | '5xx'; desc: string };

export const HTTP_STATUS_CODES: HttpStatusInfo[] = [
  { code: 200, name: 'OK', group: '2xx', desc: 'Anfrage erfolgreich verarbeitet – Antwort im Body.' },
  { code: 201, name: 'Created', group: '2xx', desc: 'Neue Ressource wurde erfolgreich angelegt (meist nach POST).' },
  { code: 204, name: 'No Content', group: '2xx', desc: 'Erfolgreich, aber absichtlich kein Antwort-Body (z. B. DELETE).' },
  { code: 301, name: 'Moved Permanently', group: '3xx', desc: 'Ressource dauerhaft auf neue URL umgezogen.' },
  { code: 304, name: 'Not Modified', group: '3xx', desc: 'Inhalt unverändert – Browser darf gecachte Version nutzen.' },
  { code: 400, name: 'Bad Request', group: '4xx', desc: 'Fehlerhafte Anfrage-Syntax oder ungültige Parameter.' },
  { code: 401, name: 'Unauthorized', group: '4xx', desc: 'Authentifizierung fehlt oder Token ist abgelaufen.' },
  { code: 403, name: 'Forbidden', group: '4xx', desc: 'Eingeloggt, aber fehlende Berechtigung für diese Ressource.' },
  { code: 404, name: 'Not Found', group: '4xx', desc: 'Die angeforderte URL/Ressource existiert nicht.' },
  { code: 429, name: 'Too Many Requests', group: '4xx', desc: 'Rate-Limit erreicht – zu viele Anfragen in kurzer Zeit.' },
  { code: 500, name: 'Internal Server Error', group: '5xx', desc: 'Unerwarteter Fehler im Server-Code.' },
  { code: 502, name: 'Bad Gateway', group: '5xx', desc: 'Proxy/Gateway bekam ungültige Antwort vom Upstream-Server.' },
  { code: 503, name: 'Service Unavailable', group: '5xx', desc: 'Server kurzzeitig überlastet oder in Wartung.' },
];
