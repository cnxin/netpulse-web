import React, { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowRight, CheckCircle2, Download, Globe, RefreshCw, Shield, WifiOff } from 'lucide-react';
import { CLIENT_VERSION, RELEASES_URL, WEB_TOOLS } from '../data/tools';
import { useApp } from '../context/AppContext';
import { detectPublicIp, locationText, lookupIpGeo, type PublicIpInfo } from '../utils/network';
import { maskSensitive } from '../utils/format';
import { Copyable, Pill, ToolGlyph } from '../components/ui';

const QUICK_IDS = ['dns', 'site-check', 'codec', 'subnet', 'ip-geo', 'regex', 'api-debug', 'har'];

export const OverviewPage: React.FC = () => {
  const { privacy, navigate } = useApp();
  const [loading, setLoading] = useState(true);
  const [ipv4, setIpv4] = useState<string | null>(null);
  const [ipv6, setIpv6] = useState<string | null>(null);
  const [geo, setGeo] = useState<PublicIpInfo | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [v4, v6] = await Promise.all([detectPublicIp(4), detectPublicIp(6)]);
    setIpv4(v4);
    setIpv6(v6);
    if (v4 || v6) {
      const info = await lookupIpGeo((v4 || v6)!);
      setGeo(info.error ? null : info);
    } else {
      setGeo(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const dualStack = Boolean(ipv4 && ipv6);
  const online = Boolean(ipv4 || ipv6);
  const quickTools = QUICK_IDS.map((id) => WEB_TOOLS.find((t) => t.id === id)!).filter(Boolean);

  return (
    <div className="stack">
      <div className={`hero-card${!loading && !online ? ' warn' : ''}`}>
        <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="row-wrap" style={{ marginBottom: 8 }}>
              {loading ? (
                <Pill tone="accent">
                  <RefreshCw size={12} className="spin" />
                  正在检测公网双栈...
                </Pill>
              ) : dualStack ? (
                <Pill tone="ok">
                  <CheckCircle2 size={12} />
                  IPv4 / IPv6 公网双栈就绪
                </Pill>
              ) : online ? (
                <Pill tone="accent">
                  <Globe size={12} />
                  {ipv4 ? '仅检测到公网 IPv4' : '仅检测到公网 IPv6'}
                </Pill>
              ) : (
                <Pill tone="warn">
                  <WifiOff size={12} />
                  未检测到公网出口（离线或接口受限）
                </Pill>
              )}
              <Pill>
                <Shield size={11} />
                纯前端运行 · 离线工具不上传数据
              </Pill>
            </div>
            <h1 className="page-title" style={{ fontSize: 23 }}>
              NetPulse Web 在线网络工具箱
            </h1>
            <p className="page-subtitle" style={{ marginTop: 4, maxWidth: 640 }}>
              面向开发者与运维的轻量在线工具：内置 {WEB_TOOLS.length} 个免安装网页工具，并支持「访客本机直连」与「可选本机伴侣」两种本地 Ping / TCPing 模式。
            </p>
          </div>
          <div className="row-wrap">
            <button type="button" className="btn btn-cta" onClick={() => navigate('/probe')}>
              <Activity size={15} />
              打开连通诊断
            </button>
            <button type="button" className="btn" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              重新检测
            </button>
          </div>
        </div>

        <div className="grid-3" style={{ marginTop: 18 }}>
          <div className="card" style={{ padding: '12px 14px' }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
              <span className="stat-label" style={{ margin: 0 }}>公网 IPv4</span>
              <Pill tone={ipv4 ? 'ok' : 'neutral'} sq>{ipv4 ? '可用' : loading ? '检测中' : '未检出'}</Pill>
            </div>
            <div className="mono" style={{ fontSize: 15, fontWeight: 700, minHeight: 24 }}>
              {ipv4 ? (
                <Copyable value={ipv4} display={maskSensitive(ipv4, privacy)} />
              ) : (
                <span style={{ color: 'var(--muted)' }}>{loading ? '...' : '—'}</span>
              )}
            </div>
          </div>

          <div className="card" style={{ padding: '12px 14px' }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
              <span className="stat-label" style={{ margin: 0 }}>公网 IPv6</span>
              <Pill tone={ipv6 ? 'ok' : 'warn'} sq>{ipv6 ? '可用' : loading ? '检测中' : '无公网 v6'}</Pill>
            </div>
            <div className="mono" style={{ fontSize: 13.5, fontWeight: 700, minHeight: 24, wordBreak: 'break-all' }}>
              {ipv6 ? (
                <Copyable value={ipv6} display={maskSensitive(ipv6, privacy)} />
              ) : (
                <span style={{ color: 'var(--muted)' }}>{loading ? '...' : '未检测到或被代理禁用'}</span>
              )}
            </div>
          </div>

          <div className="card" style={{ padding: '12px 14px' }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
              <span className="stat-label" style={{ margin: 0 }}>出口归属地 / ASN</span>
              {geo?.asn && <Pill tone="accent" sq mono>{geo.asn}</Pill>}
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, minHeight: 24 }}>
              {geo ? (
                privacy ? '已脱敏（点击右上角眼睛恢复）' : (
                  <>
                    <div>{locationText(geo) || '未知地区'}</div>
                    {geo.isp && <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 500 }}>{geo.isp}</div>}
                  </>
                )
              ) : (
                <span style={{ color: 'var(--muted)' }}>{loading ? '查询中...' : '—'}</span>
              )}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 10 }}>
          注：受浏览器沙盒限制，网页仅能检测公网出口 IPv4/IPv6；如需查看私网内网 IP、网关、路由表与 Wi-Fi 信道，请使用桌面/手机客户端。
        </div>
      </div>

      <div className="section-header">
        <div>
          <h2 className="section-title">常用工具直达</h2>
          <div className="section-sub">点击即可打开，支持复制 URL 单独分享某个工具</div>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => navigate('/toolbox')}>
          查看全部 {WEB_TOOLS.length} 个工具
          <ArrowRight size={13} />
        </button>
      </div>

      <div className="grid-4">
        {quickTools.map((t) => (
          <a
            key={t.id}
            href={`#/tools/${t.id}`}
            className="tool-card"
            onClick={(e) => {
              e.preventDefault();
              navigate(`/tools/${t.id}`);
            }}
          >
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className={`tool-icon ${t.tone}`}>
                <ToolGlyph id={t.id} size={18} />
              </span>
              <Pill tone={t.mode === 'offline' ? 'ok' : 'neutral'} sq>{t.badge ?? t.modeLabel}</Pill>
            </div>
            <div className="tool-card-title">{t.title}</div>
            <div className="tool-card-sub">{t.subtitle}</div>
          </a>
        ))}
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>需要局域网扫描、Wi-Fi 信道分析、原生 MTR 或抓包？</div>
          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>
            NetPulse {CLIENT_VERSION} 提供 Windows / macOS / Android / iOS 原生客户端，免 root 即可访问完整底层网络能力。
          </div>
        </div>
        <div className="row-wrap">
          <button type="button" className="btn btn-sm" onClick={() => navigate('/desktop')}>
            查看客户端专属功能
          </button>
          <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="btn btn-sm btn-cta">
            <Download size={13} />
            前往下载
          </a>
        </div>
      </div>
    </div>
  );
};
