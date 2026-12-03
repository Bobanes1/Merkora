/**
 * Pure virtual network topology graph & packet flow simulation engine (100% offline).
 * Powers the Drag-&-Drop Network Sandbox in NetLabTool.tsx and is unit-tested in scripts/test-srs.mts.
 */

export type NetDeviceKind = 'pc' | 'switch' | 'router' | 'firewall' | 'dns' | 'server';

export type NetActionKind = 'ping' | 'https' | 'http' | 'ssh' | 'broadcast';

export interface NetNode {
  id: string;
  kind: NetDeviceKind;
  label: string;
  ip: string;
  x: number;
  y: number;
  online: boolean;
  blockedPorts?: number[];
  openPorts?: number[];
  domain?: string;
}

export interface NetLink {
  id: string;
  from: string;
  to: string;
  active: boolean;
  latencyMs: number;
}

export interface NetHopEvent {
  step: number;
  fromId: string;
  toId: string;
  linkId?: string;
  protocol: string;
  status: 'ok' | 'blocked' | 'dropped' | 'info';
  title: string;
  detail: string;
  latencyMs: number;
}

export interface NetSimResult {
  ok: boolean;
  action: NetActionKind;
  totalLatencyMs: number;
  summary: string;
  events: NetHopEvent[];
}

export interface NetTopologyPreset {
  id: string;
  title: string;
  desc: string;
  nodes: NetNode[];
  links: NetLink[];
  defaultSourceId: string;
  defaultTargetId: string;
}

export const DEVICE_META: Record<
  NetDeviceKind,
  {
    label: string;
    short: string;
    color: string;
    ipPrefix: string;
    defaultBlockedPorts?: number[];
    defaultOpenPorts?: number[];
  }
> = {
  pc: { label: 'Client-PC', short: 'PC', color: '#38bdf8', ipPrefix: '192.168.1.' },
  switch: { label: 'Switch', short: 'SW', color: '#818cf8', ipPrefix: '192.168.1.' },
  router: { label: 'Router', short: 'RTR', color: '#f59e0b', ipPrefix: '10.0.0.' },
  firewall: { label: 'Firewall', short: 'FW', color: '#ef4444', ipPrefix: '10.0.1.', defaultBlockedPorts: [22, 80] },
  dns: { label: 'DNS-Server', short: 'DNS', color: '#22d3ee', ipPrefix: '1.1.1.' },
  server: { label: 'Server', short: 'SRV', color: '#14b8a6', ipPrefix: '93.184.216.', defaultOpenPorts: [443, 22] },
};

export const NET_PRESETS: NetTopologyPreset[] = [
  {
    id: 'home-web',
    title: 'Heimnetz & Webserver',
    desc: 'PC → Switch → Router → Firewall → DNS & Webserver. Firewall blockt standardmäßig HTTP (80) & SSH (22), erlaubt HTTPS (443).',
    defaultSourceId: 'pc1',
    defaultTargetId: 'srv1',
    nodes: [
      { id: 'pc1', kind: 'pc', label: 'Mein Laptop', ip: '192.168.1.20', x: 95, y: 210, online: true },
      { id: 'sw1', kind: 'switch', label: 'Switch', ip: '192.168.1.2', x: 240, y: 210, online: true },
      { id: 'rtr1', kind: 'router', label: 'Router', ip: '192.168.1.1', x: 390, y: 210, online: true },
      { id: 'fw1', kind: 'firewall', label: 'Firewall', ip: '10.0.0.2', x: 545, y: 210, online: true, blockedPorts: [22, 80] },
      { id: 'dns1', kind: 'dns', label: 'DNS (1.1.1.1)', ip: '1.1.1.1', x: 705, y: 110, online: true },
      { id: 'srv1', kind: 'server', label: 'Webserver', ip: '93.184.216.34', x: 705, y: 300, online: true, openPorts: [443, 22], domain: 'app.merkora.local' },
    ],
    links: [
      { id: 'l1', from: 'pc1', to: 'sw1', active: true, latencyMs: 2 },
      { id: 'l2', from: 'sw1', to: 'rtr1', active: true, latencyMs: 4 },
      { id: 'l3', from: 'rtr1', to: 'fw1', active: true, latencyMs: 12 },
      { id: 'l4', from: 'fw1', to: 'dns1', active: true, latencyMs: 14 },
      { id: 'l5', from: 'fw1', to: 'srv1', active: true, latencyMs: 18 },
    ],
  },
  {
    id: 'dmz',
    title: 'Firmennetz mit DMZ',
    desc: 'Zwei Clients am Switch, Firewall schützt Webserver in der DMZ und separates internes Netz.',
    defaultSourceId: 'pc1',
    defaultTargetId: 'dmz_web',
    nodes: [
      { id: 'pc1', kind: 'pc', label: 'Büro-PC 1', ip: '10.10.1.11', x: 95, y: 125, online: true },
      { id: 'pc2', kind: 'pc', label: 'Büro-PC 2', ip: '10.10.1.12', x: 95, y: 295, online: true },
      { id: 'sw1', kind: 'switch', label: 'LAN-Switch', ip: '10.10.1.2', x: 255, y: 210, online: true },
      { id: 'fw1', kind: 'firewall', label: 'DMZ-Firewall', ip: '10.10.0.1', x: 430, y: 210, online: true, blockedPorts: [22] },
      { id: 'dmz_web', kind: 'server', label: 'DMZ Web', ip: '172.16.10.5', x: 615, y: 115, online: true, openPorts: [80, 443], domain: 'portal.firma.local' },
      { id: 'rtr1', kind: 'router', label: 'Core-Router', ip: '10.10.20.1', x: 615, y: 300, online: true },
      { id: 'db1', kind: 'server', label: 'Datenbank', ip: '10.10.20.50', x: 750, y: 300, online: true, openPorts: [22, 443] },
    ],
    links: [
      { id: 'd1', from: 'pc1', to: 'sw1', active: true, latencyMs: 2 },
      { id: 'd2', from: 'pc2', to: 'sw1', active: true, latencyMs: 2 },
      { id: 'd3', from: 'sw1', to: 'fw1', active: true, latencyMs: 5 },
      { id: 'd4', from: 'fw1', to: 'dmz_web', active: true, latencyMs: 8 },
      { id: 'd5', from: 'fw1', to: 'rtr1', active: true, latencyMs: 6 },
      { id: 'd6', from: 'rtr1', to: 'db1', active: true, latencyMs: 5 },
    ],
  },
  {
    id: 'broadcast-split',
    title: 'Zwei Subnetze (Broadcast)',
    desc: 'Links Subnetz A (PC 1 + PC 2 am Switch 1), getrennt durch einen Router von Subnetz B. Ideal für ARP/Broadcast-Tests!',
    defaultSourceId: 'pc1',
    defaultTargetId: 'pc3',
    nodes: [
      { id: 'pc1', kind: 'pc', label: 'PC A1', ip: '192.168.10.10', x: 95, y: 120, online: true },
      { id: 'pc2', kind: 'pc', label: 'PC A2', ip: '192.168.10.11', x: 95, y: 300, online: true },
      { id: 'sw1', kind: 'switch', label: 'Switch A', ip: '192.168.10.2', x: 265, y: 210, online: true },
      { id: 'rtr1', kind: 'router', label: 'Gateway-Router', ip: '192.168.10.1', x: 425, y: 210, online: true },
      { id: 'sw2', kind: 'switch', label: 'Switch B', ip: '192.168.20.2', x: 585, y: 210, online: true },
      { id: 'pc3', kind: 'pc', label: 'PC B1', ip: '192.168.20.20', x: 730, y: 210, online: true },
    ],
    links: [
      { id: 'b1', from: 'pc1', to: 'sw1', active: true, latencyMs: 2 },
      { id: 'b2', from: 'pc2', to: 'sw1', active: true, latencyMs: 2 },
      { id: 'b3', from: 'sw1', to: 'rtr1', active: true, latencyMs: 3 },
      { id: 'b4', from: 'rtr1', to: 'sw2', active: true, latencyMs: 6 },
      { id: 'b5', from: 'sw2', to: 'pc3', active: true, latencyMs: 2 },
    ],
  },
];

const ACTION_INFO: Record<NetActionKind, { label: string; protocol: string; port?: number }> = {
  ping: { label: 'Ping (ICMP)', protocol: 'ICMP', port: 0 },
  https: { label: 'HTTPS (443)', protocol: 'TLS / HTTPS', port: 443 },
  http: { label: 'HTTP (80)', protocol: 'HTTP', port: 80 },
  ssh: { label: 'SSH (22)', protocol: 'SSH', port: 22 },
  broadcast: { label: 'Broadcast (ARP)', protocol: 'ARP Broadcast' },
};

function neighborsOf(nodeId: string, links: NetLink[], onlyActive: boolean): Array<{ neighborId: string; link: NetLink }> {
  const res: Array<{ neighborId: string; link: NetLink }> = [];
  for (const l of links) {
    if (onlyActive && !l.active) continue;
    if (l.from === nodeId) res.push({ neighborId: l.to, link: l });
    else if (l.to === nodeId) res.push({ neighborId: l.from, link: l });
  }
  return res;
}

function bfsPath(
  sourceId: string,
  targetId: string,
  nodeMap: Map<string, NetNode>,
  links: NetLink[],
  ignoreStatus = false,
): Array<{ fromId: string; toId: string; link: NetLink }> | null {
  if (sourceId === targetId) return [];
  const queue: string[] = [sourceId];
  const prev = new Map<string, { parent: string; link: NetLink }>();
  const visited = new Set<string>([sourceId]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === targetId) break;
    for (const { neighborId, link } of neighborsOf(cur, links, !ignoreStatus)) {
      if (visited.has(neighborId)) continue;
      const nb = nodeMap.get(neighborId);
      if (!nb) continue;
      if (!ignoreStatus && !nb.online) continue;
      visited.add(neighborId);
      prev.set(neighborId, { parent: cur, link });
      queue.push(neighborId);
    }
  }

  if (!prev.has(targetId)) return null;
  const path: Array<{ fromId: string; toId: string; link: NetLink }> = [];
  let cur = targetId;
  while (cur !== sourceId) {
    const step = prev.get(cur)!;
    path.unshift({ fromId: step.parent, toId: cur, link: step.link });
    cur = step.parent;
  }
  return path;
}

function walkPathWithChecks(
  path: Array<{ fromId: string; toId: string; link: NetLink }>,
  nodeMap: Map<string, NetNode>,
  protocol: string,
  port: number | undefined,
  label: string,
  events: NetHopEvent[],
  startStep: number,
): { ok: boolean; latencyMs: number; failReason?: string } {
  let step = startStep;
  let totalLatency = 0;

  for (let i = 0; i < path.length; i++) {
    const hop = path[i];
    const fromN = nodeMap.get(hop.fromId)!;
    const toN = nodeMap.get(hop.toId)!;
    totalLatency += hop.link.latencyMs;

    if (toN.kind === 'firewall' && port !== undefined && (toN.blockedPorts ?? []).includes(port)) {
      events.push({
        step: step++,
        fromId: hop.fromId,
        toId: hop.toId,
        linkId: hop.link.id,
        protocol,
        status: 'blocked',
        title: `Firewall „${toN.label}“ blockiert Port ${port === 0 ? 'ICMP' : port}`,
        detail: `${label} von ${fromN.label} verworfen (${protocol} gesperrt in Firewall-Regeln).`,
        latencyMs: hop.link.latencyMs,
      });
      return { ok: false, latencyMs: totalLatency, failReason: `Blockiert durch Firewall „${toN.label}“ (Port ${port === 0 ? 'ICMP' : port}).` };
    }

    events.push({
      step: step++,
      fromId: hop.fromId,
      toId: hop.toId,
      linkId: hop.link.id,
      protocol,
      status: 'ok',
      title: `${fromN.label} → ${toN.label}`,
      detail: `${protocol} Weiterleitung (${hop.link.latencyMs} ms)`,
      latencyMs: hop.link.latencyMs,
    });
  }

  return { ok: true, latencyMs: totalLatency };
}

/** Simulates a network action (Ping, HTTPS, HTTP, SSH, Broadcast) across a custom node/link topology. */
export function simulateNetworkAction(
  nodes: NetNode[],
  links: NetLink[],
  action: NetActionKind,
  sourceId: string,
  targetId?: string,
): NetSimResult {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const src = nodeMap.get(sourceId);
  const meta = ACTION_INFO[action];

  if (!src) {
    return { ok: false, action, totalLatencyMs: 0, summary: 'Kein Quellgerät ausgewählt.', events: [] };
  }
  if (!src.online) {
    return {
      ok: false,
      action,
      totalLatencyMs: 0,
      summary: `Quellgerät „${src.label}“ ist offline.`,
      events: [
        {
          step: 1,
          fromId: src.id,
          toId: src.id,
          protocol: meta.protocol,
          status: 'dropped',
          title: `${src.label} ist offline`,
          detail: 'Kein Netzlink aktiv – Paket kann nicht gesendet werden.',
          latencyMs: 0,
        },
      ],
    };
  }

  // Broadcast (ARP / L2 Flood): spreads through switches, stops at routers!
  if (action === 'broadcast') {
    const events: NetHopEvent[] = [];
    const visited = new Set<string>([src.id]);
    const queue: string[] = [src.id];
    let step = 1;
    let totalLatency = 0;

    while (queue.length > 0) {
      const curId = queue.shift()!;
      const curNode = nodeMap.get(curId)!;
      for (const { neighborId, link } of neighborsOf(curId, links, false)) {
        if (visited.has(neighborId)) continue;
        const nb = nodeMap.get(neighborId);
        if (!nb) continue;
        visited.add(neighborId);

        if (!link.active) {
          events.push({
            step: step++,
            fromId: curId,
            toId: neighborId,
            linkId: link.id,
            protocol: 'ARP',
            status: 'dropped',
            title: `Kabel zu ${nb.label} getrennt`,
            detail: 'Broadcast endet an deaktivierter Leitung.',
            latencyMs: 0,
          });
          continue;
        }
        if (!nb.online) {
          events.push({
            step: step++,
            fromId: curId,
            toId: neighborId,
            linkId: link.id,
            protocol: 'ARP',
            status: 'dropped',
            title: `${nb.label} offline`,
            detail: 'Broadcast nicht zugestellt.',
            latencyMs: 0,
          });
          continue;
        }

        totalLatency += link.latencyMs;
        if (nb.kind === 'router') {
          events.push({
            step: step++,
            fromId: curId,
            toId: neighborId,
            linkId: link.id,
            protocol: 'ARP',
            status: 'info',
            title: `Router „${nb.label}“ stoppt Broadcast`,
            detail: 'Layer-2-Broadcasts überschreiten keine Router-Grenzen (Subnetz-Isolation).',
            latencyMs: link.latencyMs,
          });
          continue;
        }

        events.push({
          step: step++,
          fromId: curId,
          toId: neighborId,
          linkId: link.id,
          protocol: 'ARP Broadcast',
          status: 'ok',
          title: `${curNode.label} → ${nb.label}`,
          detail: nb.kind === 'switch' ? 'Switch flutet Frame auf alle Ports im LAN.' : 'Broadcast im Subnetz empfangen.',
          latencyMs: link.latencyMs,
        });

        if (nb.kind === 'switch' || nb.kind === 'firewall') {
          queue.push(nb.id);
        }
      }
    }

    const reachedCount = events.filter((e) => e.status === 'ok').length;
    return {
      ok: reachedCount > 0,
      action,
      totalLatencyMs: totalLatency,
      summary:
        reachedCount > 0
          ? `Broadcast erreichte ${reachedCount} Hop(s) in der Broadcast-Domäne und wurde an Routern gestoppt.`
          : 'Keine aktiven Nachbarn im selben Subnetz.',
      events,
    };
  }

  const tgt = targetId ? nodeMap.get(targetId) : undefined;
  if (!tgt || tgt.id === src.id) {
    return {
      ok: false,
      action,
      totalLatencyMs: 0,
      summary: 'Bitte ein anderes Zielgerät auswählen.',
      events: [],
    };
  }

  const events: NetHopEvent[] = [];
  let totalLatency = 0;

  // Optional DNS step for HTTP/HTTPS when an online reachable DNS server exists (and isn't already the target)
  if ((action === 'https' || action === 'http') && tgt.kind !== 'dns') {
    const dnsNode = nodes.find((n) => n.kind === 'dns' && n.online && n.id !== src.id && n.id !== tgt.id);
    if (dnsNode) {
      const dnsPath = bfsPath(src.id, dnsNode.id, nodeMap, links, false);
      if (dnsPath && dnsPath.length > 0) {
        const domain = tgt.domain ?? `${tgt.label.toLowerCase().replace(/[^a-z0-9]/g, '')}.local`;
        const dnsWalk = walkPathWithChecks(dnsPath, nodeMap, 'DNS (UDP 53)', 53, `DNS-Anfrage ${domain}`, events, events.length + 1);
        totalLatency += dnsWalk.latencyMs;
        if (!dnsWalk.ok) {
          return {
            ok: false,
            action,
            totalLatencyMs: totalLatency,
            summary: `Namensauflösung fehlgeschlagen: ${dnsWalk.failReason}`,
            events,
          };
        }
        const backPath = [...dnsPath].reverse().map((h) => ({ fromId: h.toId, toId: h.fromId, link: h.link }));
        for (const bh of backPath) {
          totalLatency += bh.link.latencyMs;
          events.push({
            step: events.length + 1,
            fromId: bh.fromId,
            toId: bh.toId,
            linkId: bh.link.id,
            protocol: 'DNS Antwort',
            status: 'ok',
            title: `${domain} → ${tgt.ip}`,
            detail: `DNS-Cache aufgelöst (${bh.link.latencyMs} ms)`,
            latencyMs: bh.link.latencyMs,
          });
        }
      }
    }
  }

  // Forward path Source -> Target
  const path = bfsPath(src.id, tgt.id, nodeMap, links, false);
  if (!path) {
    const physicalPath = bfsPath(src.id, tgt.id, nodeMap, links, true);
    let reason = `Keine Kabelverbindung zwischen „${src.label}“ und „${tgt.label}“.`;
    if (!tgt.online) {
      reason = `Zielgerät „${tgt.label}“ ist offline.`;
    } else if (physicalPath) {
      const broken = physicalPath.find((h) => !h.link.active);
      const offNode = physicalPath.map((h) => nodeMap.get(h.toId)).find((n) => n && !n.online);
      if (broken) {
        reason = `Verbindung über Kabel ${nodeMap.get(broken.fromId)?.label} ↔ ${nodeMap.get(broken.toId)?.label} unterbrochen (Kabel deaktiviert).`;
      } else if (offNode) {
        reason = `Zwischengerät „${offNode.label}“ ist offline – Paket verworfen.`;
      }
    }
    events.push({
      step: events.length + 1,
      fromId: src.id,
      toId: tgt.id,
      protocol: meta.protocol,
      status: 'dropped',
      title: 'Ziel nicht erreichbar',
      detail: reason,
      latencyMs: 0,
    });
    return { ok: false, action, totalLatencyMs: totalLatency, summary: reason, events };
  }

  const fwd = walkPathWithChecks(path, nodeMap, meta.protocol, meta.port, meta.label, events, events.length + 1);
  totalLatency += fwd.latencyMs;
  if (!fwd.ok) {
    return {
      ok: false,
      action,
      totalLatencyMs: totalLatency,
      summary: `${meta.label} fehlgeschlagen: ${fwd.failReason}`,
      events,
    };
  }

  // Target server port check for TCP services (80, 443, 22)
  if (tgt.kind === 'server' && meta.port && meta.port > 0 && tgt.openPorts && !tgt.openPorts.includes(meta.port)) {
    events.push({
      step: events.length + 1,
      fromId: tgt.id,
      toId: tgt.id,
      protocol: meta.protocol,
      status: 'blocked',
      title: `Port ${meta.port} auf „${tgt.label}“ geschlossen`,
      detail: `TCP RST (Connection Refused): Dienst auf Port ${meta.port} läuft nicht.`,
      latencyMs: 1,
    });
    return {
      ok: false,
      action,
      totalLatencyMs: totalLatency + 1,
      summary: `Abgelehnt: Port ${meta.port} ist auf „${tgt.label}“ geschlossen.`,
      events,
    };
  }

  // Return path Target -> Source
  const revPath = [...path].reverse().map((h) => ({ fromId: h.toId, toId: h.fromId, link: h.link }));
  for (const hop of revPath) {
    const fn = nodeMap.get(hop.fromId)!;
    const tn = nodeMap.get(hop.toId)!;
    totalLatency += hop.link.latencyMs;
    events.push({
      step: events.length + 1,
      fromId: hop.fromId,
      toId: hop.toId,
      linkId: hop.link.id,
      protocol: action === 'ping' ? 'ICMP Reply' : `${meta.protocol} Response`,
      status: 'ok',
      title: `Antwort: ${fn.label} → ${tn.label}`,
      detail:
        action === 'ping'
          ? `Echo Reply (${hop.link.latencyMs} ms)`
          : action === 'https'
          ? `HTTP/2 200 OK · TLS 1.3 (${hop.link.latencyMs} ms)`
          : action === 'http'
          ? `HTTP/1.1 200 OK (unverschlüsselt, ${hop.link.latencyMs} ms)`
          : `SSH-2.0 Shell bereit (${hop.link.latencyMs} ms)`,
      latencyMs: hop.link.latencyMs,
    });
  }

  return {
    ok: true,
    action,
    totalLatencyMs: totalLatency,
    summary: `${meta.label}: „${src.label}“ ↔ „${tgt.label}“ erfolgreich in ${totalLatency} ms.`,
    events,
  };
}
