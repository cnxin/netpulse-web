import React, { useMemo, useState } from 'react';
import { CLI_CATEGORIES, CLI_VENDORS, VENDOR_CLI_ENTRIES, type VendorId } from '../../data/vendorCli';
import { Copyable, PageHeader, Pill } from '../../components/ui';

export const VendorCliPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('全部');
  const [vendors, setVendors] = useState<VendorId[]>(['cisco', 'huawei', 'h3c', 'ruijie', 'juniper', 'linux']);

  const toggleVendor = (id: VendorId) => {
    setVendors((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((v) => v !== id) : prev;
      return CLI_VENDORS.map((v) => v.id).filter((v) => prev.includes(v) || v === id);
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VENDOR_CLI_ENTRIES.filter((entry) => {
      if (category !== '全部' && entry.category !== category) return false;
      if (!q) return true;
      const hay = `${entry.category} ${entry.task} ${entry.note ?? ''} ${Object.values(entry.commands).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, category]);

  const activeVendors = CLI_VENDORS.filter((v) => vendors.includes(v.id));

  return (
    <div className="stack">
      <PageHeader
        title="多厂商 CLI 速查"
        subtitle="Cisco / 华为 / 华三 / 锐捷 / Juniper / Linux 六厂商高频运维命令对照，点击命令即可复制"
        back
        badge={<Pill tone="ok">纯离线 · {VENDOR_CLI_ENTRIES.length} 条</Pill>}
      />

      <div className="card">
        <div className="row-wrap" style={{ gap: 8 }}>
          <input
            className="input flex-1"
            style={{ minWidth: 220 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索任务或命令（如 mac / bgp / 光模块 / lldp / display / show）..."
          />
          {query && (
            <button type="button" className="btn btn-sq" onClick={() => setQuery('')}>清空</button>
          )}
        </div>

        <div className="row-wrap" style={{ marginTop: 10, gap: 6 }}>
          {CLI_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${category === c ? ' active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="row-wrap" style={{ marginTop: 10, gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--muted)', marginRight: 2 }}>显示厂商列：</span>
          {CLI_VENDORS.map((v) => (
            <button
              key={v.id}
              type="button"
              className={`chip${vendors.includes(v.id) ? ' active' : ''}`}
              onClick={() => toggleVendor(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card card-tight">
        <div style={{ padding: '10px 14px', fontSize: 12.5, color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
          共匹配 <strong className="mono" style={{ color: 'var(--ink)' }}>{filtered.length}</strong> 条命令
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">没有匹配的命令条目，请尝试更换关键词或分类。</div>
        ) : (
          <div className="table-wrap">
            <table className="np-table">
              <thead>
                <tr>
                  <th style={{ minWidth: 180 }}>场景 / 任务</th>
                  {activeVendors.map((v) => (
                    <th key={v.id} style={{ minWidth: 190 }}>{v.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr key={`${entry.category}-${entry.task}`}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{entry.task}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                        {entry.category}
                        {entry.note ? ` · ${entry.note}` : ''}
                      </div>
                    </td>
                    {activeVendors.map((v) => (
                      <td key={v.id} style={{ verticalAlign: 'top' }}>
                        <Copyable value={entry.commands[v.id]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
