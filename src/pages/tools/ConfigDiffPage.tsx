import React, { useMemo, useState } from 'react';
import { diffConfigs, formatUnifiedDiff } from '../../utils/neteng';
import { CopyButton, PageHeader, Pill } from '../../components/ui';

const SAMPLE_BEFORE = `hostname CORE-SW-01
!
vlan 10
 name OFFICE
!
interface GigabitEthernet0/1
 description Uplink-Old
 switchport mode trunk
 switchport trunk allowed vlan 10,20
 spanning-tree portfast trunk
!
ip route 0.0.0.0 0.0.0.0 10.0.0.254`;

const SAMPLE_AFTER = `hostname CORE-SW-01
! updated for cutover
vlan 10
 name OFFICE
vlan 30
 name SERVER
!
interface GigabitEthernet0/1
 description Uplink-Spine-01
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30
 spanning-tree portfast trunk
!
ip route 0.0.0.0 0.0.0.0 10.0.0.1`;

export const ConfigDiffPage: React.FC = () => {
  const [before, setBefore] = useState(SAMPLE_BEFORE);
  const [after, setAfter] = useState(SAMPLE_AFTER);
  const [ignoreBlank, setIgnoreBlank] = useState(false);
  const [ignoreComments, setIgnoreComments] = useState(false);
  const [trimTrailing, setTrimTrailing] = useState(true);
  const [onlyChanges, setOnlyChanges] = useState(false);

  const res = useMemo(
    () => diffConfigs(before, after, { ignoreBlank, ignoreComments, trimTrailing }),
    [before, after, ignoreBlank, ignoreComments, trimTrailing],
  );
  const visible = useMemo(
    () => (onlyChanges ? res.lines.filter((l) => l.kind !== 'equal') : res.lines),
    [res.lines, onlyChanges],
  );
  const unified = useMemo(() => formatUnifiedDiff(res.lines), [res.lines]);

  return (
    <div className="stack">
      <PageHeader
        title="配置对比 Diff"
        subtitle="交换机 / 路由器 / 服务器变更前后 LCS 行级比对，纯本地运算不上传任何配置"
        back
        badge={<Pill tone="ok">纯离线</Pill>}
      />

      <div className="grid-2">
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <label className="label" style={{ margin: 0 }}>变更前（Before）</label>
            <button type="button" className="btn btn-sm btn-sq" onClick={() => setBefore('')}>清空</button>
          </div>
          <textarea
            className="textarea mono"
            rows={11}
            value={before}
            onChange={(e) => setBefore(e.target.value)}
            placeholder="粘贴变更前的配置文本..."
          />
        </div>
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <label className="label" style={{ margin: 0 }}>变更后（After）</label>
            <div className="row" style={{ gap: 6 }}>
              <button
                type="button"
                className="btn btn-sm btn-sq"
                onClick={() => {
                  setBefore(after);
                  setAfter(before);
                }}
              >
                互换
              </button>
              <button type="button" className="btn btn-sm btn-sq" onClick={() => setAfter('')}>清空</button>
            </div>
          </div>
          <textarea
            className="textarea mono"
            rows={11}
            value={after}
            onChange={(e) => setAfter(e.target.value)}
            placeholder="粘贴变更后的配置文本..."
          />
        </div>
      </div>

      <div className="card card-tight">
        <div
          className="row-wrap"
          style={{ padding: '10px 14px', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', gap: 8 }}
        >
          <div className="row-wrap" style={{ gap: 6 }}>
            <Pill tone="ok" mono>+{res.added} 新增</Pill>
            <Pill tone="err" mono>-{res.removed} 删除</Pill>
            <Pill mono>{res.unchanged} 未变</Pill>
            <button type="button" className={`chip${ignoreBlank ? ' active' : ''}`} onClick={() => setIgnoreBlank((v) => !v)}>
              忽略空行
            </button>
            <button type="button" className={`chip${ignoreComments ? ' active' : ''}`} onClick={() => setIgnoreComments((v) => !v)}>
              忽略注释 (! # // --)
            </button>
            <button type="button" className={`chip${trimTrailing ? ' active' : ''}`} onClick={() => setTrimTrailing((v) => !v)}>
              忽略行尾空格
            </button>
            <button type="button" className={`chip${onlyChanges ? ' active' : ''}`} onClick={() => setOnlyChanges((v) => !v)}>
              仅看差异
            </button>
          </div>
          <CopyButton text={unified} label="复制 Unified Diff" toastMsg="已复制 Unified Diff" />
        </div>

        {visible.length === 0 ? (
          <div className="empty-state">两份配置在当前过滤规则下完全一致。</div>
        ) : (
          <div className="mono" style={{ fontSize: 12.5, lineHeight: 1.55, overflowX: 'auto', maxHeight: 520, overflowY: 'auto' }}>
            {visible.map((line, idx) => {
              const bg =
                line.kind === 'added'
                  ? 'var(--ok-soft)'
                  : line.kind === 'removed'
                    ? 'var(--err-soft)'
                    : 'transparent';
              const color =
                line.kind === 'added'
                  ? 'var(--ok)'
                  : line.kind === 'removed'
                    ? 'var(--err)'
                    : 'var(--ink)';
              const mark = line.kind === 'added' ? '+' : line.kind === 'removed' ? '-' : ' ';
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    background: bg,
                    padding: '1px 12px',
                    whiteSpace: 'pre',
                    minWidth: 'max-content',
                  }}
                >
                  <span style={{ width: 38, color: 'var(--muted)', userSelect: 'none', textAlign: 'right', paddingRight: 8 }}>
                    {line.leftLine ?? ''}
                  </span>
                  <span style={{ width: 38, color: 'var(--muted)', userSelect: 'none', textAlign: 'right', paddingRight: 10 }}>
                    {line.rightLine ?? ''}
                  </span>
                  <span style={{ width: 14, color, fontWeight: 700, userSelect: 'none' }}>{mark}</span>
                  <span style={{ color }}>{line.text || ' '}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
