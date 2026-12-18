import assert from 'node:assert/strict';
import net from 'node:net';
import { describe, it } from 'node:test';

import {
  createAgentServer,
  isValidTargetHost,
  parsePingOutput,
} from '../agent/netpulse-agent.mjs';
import {
  aesDecrypt,
  aesEncrypt,
  base64ToUtf8,
  decodeJwt,
  digestHex,
  domainToAscii,
  domainToUnicode,
  escapeUnicode,
  formatBigIntRadix,
  hmacHex,
  md5Hex,
  parseBigIntRadix,
  unescapeUnicode,
  utf8ToBase64,
} from '../src/utils/crypto.ts';
import { computeRttStats, isValidHost, maskSensitive, parseHostPort } from '../src/utils/format.ts';
import {
  calcIpv4Subnet,
  calcIpv6Subnet,
  ipv4ToString,
  macToEui64,
  parseIpv4,
  splitVlsm,
  summarizeIpv4Cidrs,
} from '../src/utils/subnet.ts';

describe('subnet math', () => {
  it('computes IPv4 CIDR, RFC 3021 /31, and /32', () => {
    const s = calcIpv4Subnet('192.168.1.10/24');
    assert.ok(s);
    assert.equal(s.network, '192.168.1.0');
    assert.equal(s.broadcast, '192.168.1.255');
    assert.equal(s.mask, '255.255.255.0');
    assert.equal(s.wildcard, '0.0.0.255');
    assert.equal(s.usable, 254);

    const dotted = calcIpv4Subnet('10.0.5.1/255.255.240.0');
    assert.equal(dotted?.prefix, 20);
    assert.equal(dotted?.network, '10.0.0.0');

    const p31 = calcIpv4Subnet('10.0.0.0/31');
    assert.equal(p31?.usable, 2);
    assert.equal(p31?.firstUsable, '10.0.0.0');
    assert.equal(p31?.lastUsable, '10.0.0.1');

    const p32 = calcIpv4Subnet('203.0.113.5/32');
    assert.equal(p32?.usable, 1);
  });

  it('splits VLSM and summarizes CIDRs', () => {
    const vlsm = splitVlsm('10.0.0.0/24', [
      { label: 'A', hosts: 100 },
      { label: 'B', hosts: 50 },
      { label: 'C', hosts: 10 },
    ]);
    assert.ok(vlsm.rows);
    assert.deepEqual(vlsm.rows.map((r) => r.cidr), ['10.0.0.0/25', '10.0.0.128/26', '10.0.0.192/28']);

    const agg = summarizeIpv4Cidrs(['10.0.0.0/24', '10.0.1.0/24', '10.0.2.0/24', '10.0.3.0/24', '10.0.8.0/24']);
    assert.deepEqual(agg.cidrs, ['10.0.0.0/22', '10.0.8.0/24']);
  });

  it('handles IPv6 compression, expansion, and EUI-64', () => {
    const v6 = calcIpv6Subnet('2001:0db8:0000:0000:0000:0000:0000:0001/64');
    assert.ok(v6);
    assert.equal(v6.compressed, '2001:db8::1');
    assert.equal(v6.expanded, '2001:0db8:0000:0000:0000:0000:0000:0001');
    assert.equal(v6.network, '2001:db8::');

    assert.equal(macToEui64('00:0C:29:11:22:33', 'fe80::'), 'fe80::20c:29ff:fe11:2233');
    assert.equal(ipv4ToString(parseIpv4('223.5.5.5')), '223.5.5.5');
  });
});

describe('crypto & codec helpers', () => {
  it('computes RFC 1321 MD5, SHA-256, HMAC, and AES-GCM round-trip', async () => {
    assert.equal(md5Hex(''), 'd41d8cd98f00b204e9800998ecf8427e');
    assert.equal(md5Hex('abc'), '900150983cd24fb0d6963f7d28e17f72');
    assert.equal(await digestHex('SHA-256', 'abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    const sig = await hmacHex('SHA-256', 'secret', 'msg');
    assert.equal(sig.length, 64);

    const enc = await aesEncrypt('你好 NetPulse', 'pass123!', 'AES-256-GCM');
    const dec = await aesDecrypt(enc.cipherB64, 'pass123!', 'AES-256-GCM', enc.ivHex, enc.saltHex);
    assert.equal(dec, '你好 NetPulse');
    await assert.rejects(() => aesDecrypt(enc.cipherB64, 'wrong', 'AES-256-GCM', enc.ivHex, enc.saltHex));
  });

  it('handles UTF-8 Base64, radix 2-62, Unicode, Punycode, and JWT', () => {
    assert.equal(base64ToUtf8(utf8ToBase64('网络工具', true)), '网络工具');
    const big = parseBigIntRadix('123456789012345678901234567890', 10);
    assert.equal(parseBigIntRadix(formatBigIntRadix(big, 62), 62), big);
    assert.equal(unescapeUnicode(escapeUnicode('中文ABC')), '中文ABC');
    assert.equal(domainToAscii('中文.example.com'), 'xn--fiq228c.example.com');
    assert.equal(domainToUnicode('xn--fiq228c.example.com'), '中文.example.com');

    const token = `${utf8ToBase64('{"alg":"HS256"}', true)}.${utf8ToBase64('{"sub":"u1"}', true)}.sig`;
    const decoded = decodeJwt(token);
    assert.equal(decoded.header.alg, 'HS256');
    assert.equal(decoded.payload.sub, 'u1');
  });
});

describe('format & stats helpers', () => {
  it('parses host/port, validates hosts, masks IPs, and computes RTT stats', () => {
    assert.deepEqual(parseHostPort('https://example.com:8443/path'), {
      host: 'example.com',
      port: 8443,
      protocol: 'https',
      path: '/path',
    });
    assert.equal(parseHostPort('[2001:db8::1]:443').host, '2001:db8::1');
    assert.equal(parseHostPort('[2001:db8::1]:443').port, 443);
    assert.equal(isValidHost('-c'), false);
    assert.equal(isValidHost('example.com;id'), false);
    assert.equal(isValidHost('223.5.5.5'), true);
    assert.equal(maskSensitive('203.0.113.42', true), '203.*.*.42');

    const st = computeRttStats([
      { ok: true, rttMs: 10 },
      { ok: false, rttMs: null },
      { ok: true, rttMs: 20 },
      { ok: true, rttMs: 30 },
    ]);
    assert.equal(st.sent, 4);
    assert.equal(st.ok, 3);
    assert.equal(st.lossPct, 25);
    assert.equal(st.avg, 20);
    assert.equal(st.best, 10);
    assert.equal(st.worst, 30);
    assert.ok(st.stdev && Math.abs(st.stdev - Math.sqrt(200 / 3)) < 1e-6);
  });
});

describe('local companion agent', () => {
  it('validates target hosts and parses ping outputs across locales', () => {
    assert.equal(isValidTargetHost('223.5.5.5'), true);
    assert.equal(isValidTargetHost('2001:db8::1'), true);
    assert.equal(isValidTargetHost('example.com'), true);
    assert.equal(isValidTargetHost('-n'), false);
    assert.equal(isValidTargetHost('1.1.1.1 && whoami'), false);

    assert.deepEqual(
      parsePingOutput('64 bytes from 223.5.5.5: icmp_seq=0 ttl=118 time=12.4 ms', null),
      { ip: '223.5.5.5', rttMs: 12.4, ttl: 118 },
    );
    assert.deepEqual(
      parsePingOutput('来自 223.5.5.5 的回复: 字节=32 时间=9ms TTL=118', null),
      { ip: '223.5.5.5', rttMs: 9, ttl: 118 },
    );
    assert.deepEqual(
      parsePingOutput('来自 10.0.0.1 的回复: 字节=32 时间<1\uFFFD\uFFFD TTL=64', null),
      { ip: '10.0.0.1', rttMs: 1, ttl: 64 },
    );
  });

  it('enforces Bearer token auth, rejects unsafe args, and runs real loopback tcping', async () => {
    const token = 'test-secret-token-123456';
    const agent = createAgentServer({ token });
    await new Promise((r) => agent.listen(0, '127.0.0.1', r));
    const { port: agentPort } = agent.address();
    const base = `http://127.0.0.1:${agentPort}`;

    const target = net.createServer();
    await new Promise((r) => target.listen(0, '127.0.0.1', r));
    const { port: openPort } = target.address();

    try {
      const unauth = await fetch(`${base}/api/health`);
      assert.equal(unauth.status, 401);

      const health = await fetch(`${base}/api/health`, { headers: { Authorization: `Bearer ${token}` } });
      assert.equal(health.status, 200);
      const hj = await health.json();
      assert.equal(hj.ok, true);
      assert.deepEqual(hj.capabilities, ['ping', 'tcping']);

      const badHost = await fetch(`${base}/api/ping`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: '-c 1 127.0.0.1' }),
      });
      assert.equal(badHost.status, 400);

      const tcpOpen = await fetch(`${base}/api/tcping`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: '127.0.0.1', port: openPort, timeoutMs: 1000 }),
      });
      assert.equal(tcpOpen.status, 200);
      const tj = await tcpOpen.json();
      assert.equal(tj.ok, true);
      assert.equal(tj.status, 'open');
      assert.ok(typeof tj.rttMs === 'number' && tj.rttMs >= 0.1);

      const badPort = await fetch(`${base}/api/tcping`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: '127.0.0.1', port: 99999 }),
      });
      assert.equal(badPort.status, 400);
    } finally {
      await new Promise((r) => target.close(r));
      await new Promise((r) => agent.close(r));
    }
  });
});
