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

// ---------- Network Lab 2.0: TCP Packet-Loss Sim, Subnet Trainer & HTTP Simulator ----------

export interface TcpPacketEvent {
  seq: number;
  status: 'ack' | 'retransmitted';
  lostAttempts: number;
  elapsedMs: number;
}

export interface TcpSimSummary {
  packets: TcpPacketEvent[];
  totalPacketsSent: number;
  retransmissions: number;
  effectiveThroughputPct: number;
  totalTimeMs: number;
}

/** Deterministic TCP Stop-and-Wait / Retransmission simulation under packet loss. */
export function simulateTcpTransfer(packetCount: number, lossRatePct: number, rttMs: number): TcpSimSummary {
  const count = Math.max(1, Math.min(24, Math.round(packetCount)));
  const loss = Math.max(0, Math.min(80, lossRatePct));
  const rtt = Math.max(5, Math.min(500, rttMs));

  const packets: TcpPacketEvent[] = [];
  let retransmissions = 0;
  let elapsed = 0;
  let accLoss = 0;

  for (let seq = 1; seq <= count; seq++) {
    accLoss += loss;
    let lostAttempts = 0;
    while (accLoss >= 100 && lostAttempts < 3) {
      accLoss -= 100;
      lostAttempts++;
      retransmissions++;
      elapsed += rtt * 1.8; // Timeout penalty before retransmit
    }
    elapsed += rtt;
    packets.push({
      seq,
      status: lostAttempts > 0 ? 'retransmitted' : 'ack',
      lostAttempts,
      elapsedMs: Math.round(elapsed),
    });
  }

  const totalPacketsSent = count + retransmissions;
  const effectiveThroughputPct = Math.round((count / Math.max(1, totalPacketsSent)) * 100);
  return {
    packets,
    totalPacketsSent,
    retransmissions,
    effectiveThroughputPct,
    totalTimeMs: Math.round(elapsed),
  };
}

export interface SubnetChallenge {
  ip: string;
  cidr: number;
  field: 'network' | 'broadcast' | 'usableHosts';
  prompt: string;
  expected: string;
  hint: string;
}

const CHALLENGE_POOL: Array<{ ip: string; cidr: number; field: SubnetChallenge['field'] }> = [
  { ip: '192.168.10.42', cidr: 24, field: 'network' },
  { ip: '192.168.10.42', cidr: 24, field: 'broadcast' },
  { ip: '192.168.1.130', cidr: 25, field: 'network' },
  { ip: '10.0.4.70', cidr: 26, field: 'broadcast' },
  { ip: '172.16.5.20', cidr: 28, field: 'usableHosts' },
  { ip: '192.168.2.99', cidr: 26, field: 'network' },
  { ip: '10.20.30.15', cidr: 30, field: 'usableHosts' },
  { ip: '192.168.50.200', cidr: 25, field: 'broadcast' },
];

/** Generates a deterministic IPv4/CIDR subnetting challenge offline. */
export function generateSubnetChallenge(seed: number): SubnetChallenge {
  const s = Math.abs(Math.floor(seed));
  const item = CHALLENGE_POOL[s % CHALLENGE_POOL.length];
  const info = calcSubnet(item.ip, item.cidr)!;

  if (item.field === 'network') {
    return {
      ip: item.ip,
      cidr: item.cidr,
      field: 'network',
      prompt: `Wie lautet die Netzwerk-Adresse für ${item.ip}/${item.cidr}?`,
      expected: info.network,
      hint: `Subnetzmaske ist ${info.mask} (Blockgröße ${256 - Number(info.mask.split('.')[3]) || 256}).`,
    };
  }
  if (item.field === 'broadcast') {
    return {
      ip: item.ip,
      cidr: item.cidr,
      field: 'broadcast',
      prompt: `Wie lautet die Broadcast-Adresse für ${item.ip}/${item.cidr}?`,
      expected: info.broadcast,
      hint: `Subnetzmaske ${info.mask} – die höchste Adresse im Subnetz.`,
    };
  }
  return {
    ip: item.ip,
    cidr: item.cidr,
    field: 'usableHosts',
    prompt: `Wie viele nutzbare Host-Adressen hat ${item.ip}/${item.cidr}?`,
    expected: String(info.usableHosts),
    hint: `Formel: 2^(32 - ${item.cidr}) - 2`,
  };
}

/** Validates a user's subnet answer cleanly. */
export function checkSubnetAnswer(challenge: SubnetChallenge, answer: string): boolean {
  const clean = answer.trim().replace(/\s+/g, '');
  return clean === challenge.expected;
}

export interface HttpSimResponse {
  status: number;
  statusText: string;
  headers: string[];
  body: string;
  note: string;
}

/** Simulates realistic REST HTTP responses offline for teaching status codes & headers. */
export function simulateHttpRequest(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  hasAuth: boolean,
  rateLimited: boolean,
): HttpSimResponse {
  if (rateLimited) {
    return {
      status: 429,
      statusText: 'Too Many Requests',
      headers: ['HTTP/1.1 429 Too Many Requests', 'Retry-After: 30', 'X-RateLimit-Remaining: 0'],
      body: '{"error": "Rate limit exceeded"}',
      note: 'Der Client hat zu viele Anfragen pro Sekunde gesendet – Retry-After beachten.',
    };
  }
  if (path === '/api/admin') {
    if (!hasAuth) {
      return {
        status: 401,
        statusText: 'Unauthorized',
        headers: ['HTTP/1.1 401 Unauthorized', 'WWW-Authenticate: Bearer'],
        body: '{"error": "Missing Bearer token"}',
        note: 'Ohne Authorization-Header lehnt der Server geschützte Endpunkte mit 401 ab.',
      };
    }
    return {
      status: method === 'GET' ? 200 : 403,
      statusText: method === 'GET' ? 'OK' : 'Forbidden',
      headers: [`HTTP/1.1 ${method === 'GET' ? '200 OK' : '403 Forbidden'}`, 'Content-Type: application/json'],
      body: method === 'GET' ? '{"role": "admin", "status": "ok"}' : '{"error": "Read-only admin endpoint"}',
      note: method === 'GET' ? 'Gültiges Token – Zugriff gewährt.' : 'Eingeloggt, aber Methode nicht erlaubt/autorisiert (403).',
    };
  }
  if (path === '/api/cards') {
    if (method === 'GET') {
      return {
        status: 200,
        statusText: 'OK',
        headers: ['HTTP/1.1 200 OK', 'Content-Type: application/json', 'Cache-Control: private, max-age=60'],
        body: '{"items": [{"id": 1, "front": "TCP/IP"}]}',
        note: 'GET liefert vorhandene Ressourcen mit Status 200 OK.',
      };
    }
    if (method === 'POST') {
      return {
        status: 201,
        statusText: 'Created',
        headers: ['HTTP/1.1 201 Created', 'Location: /api/cards/42'],
        body: '{"id": 42, "created": true}',
        note: 'POST legt eine neue Ressource an – Best Practice ist Status 201 Created.',
      };
    }
    return {
      status: 204,
      statusText: 'No Content',
      headers: ['HTTP/1.1 204 No Content'],
      body: '(leerer Body)',
      note: 'DELETE entfernt die Ressource und antwortet oft mit 204 No Content.',
    };
  }
  return {
    status: 404,
    statusText: 'Not Found',
    headers: ['HTTP/1.1 404 Not Found', 'Content-Type: application/json'],
    body: `{"error": "Route ${path} not found"}`,
    note: 'Unter dieser URL existiert auf dem Server kein Endpunkt.',
  };
}
