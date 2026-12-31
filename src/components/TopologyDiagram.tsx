import { useState } from 'react';
import { Network } from 'lucide-react';
import { DiagramPreset } from '../types';

const DUAL_SUBNET_IMG = '/src/assets/images/topology_branch_office_1798687506838.jpg';

/**
 * Mathematically exact, razor-sharp SVG network topology diagrams
 * tailored for Grade XI TKJ Routing questions on desktop and mobile viewports.
 */
export function TopologyDiagram({ preset }: { preset: DiagramPreset }) {
  const [imgError, setImgError] = useState(false);

  if (!preset || preset === 'none') return null;

  if (preset === 'dual_subnet_photo') {
    if (imgError) {
      return <TopologyDiagram preset="dual_lan" />;
    }
    return (
      <figure className="rounded-lg border border-slate-200 bg-white p-3 overflow-hidden">
        <img
          src={DUAL_SUBNET_IMG}
          alt="Ilustrasi topologi dua subnet dengan Router R1, Router R2, Switch A, Switch B, dan empat komputer"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-auto max-h-72 object-contain mx-auto rounded"
        />
        <figcaption className="text-xs text-slate-500 text-center mt-2">
          Topologi dua subnet terhubung melalui tautan WAN 192.168.3.0/30
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="rounded-lg border border-slate-200 bg-white p-3 overflow-x-auto">
      {preset === 'subnet_gateway' && (
        <svg
          viewBox="0 0 680 185"
          className="w-full min-w-[420px] max-h-52 mx-auto"
          role="img"
          aria-label="Diagram Default Gateway antara Lab TKJ dan Ruang Guru"
        >
          {/* LAN Siswa zone */}
          <rect x="18" y="18" width="210" height="148" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 4" />
          <text x="123" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
            LAN Lab TKJ (192.168.10.0/24)
          </text>
          {/* PC */}
          <rect x="38" y="70" width="60" height="40" rx="5" fill="#1E293B" />
          <rect x="44" y="76" width="48" height="28" rx="2" fill="#EFF6FF" />
          <line x1="58" y1="115" x2="78" y2="115" stroke="#1E293B" strokeWidth="3" />
          <text x="68" y="134" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F172A">PC Siswa</text>
          <text x="68" y="148" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#475569">.10.15/24</text>
          {/* Switch */}
          <rect x="142" y="76" width="66" height="30" rx="5" fill="#1D4ED8" />
          <text x="175" y="95" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">Switch</text>
          <line x1="98" y1="91" x2="142" y2="91" stroke="#475569" strokeWidth="2.5" />
          {/* Router */}
          <line x1="208" y1="91" x2="306" y2="91" stroke="#0F172A" strokeWidth="2.5" />
          <text x="262" y="79" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">GW: .10.1</text>
          <circle cx="340" cy="91" r="32" fill="#0F172A" />
          <text x="340" y="95" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">Router</text>
          <text x="340" y="142" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">Pintu Keluar (Gateway)</text>
          {/* Link to Guru */}
          <line x1="372" y1="91" x2="472" y2="91" stroke="#0F172A" strokeWidth="2.5" />
          <text x="418" y="79" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#0F766E">GW: .20.1</text>
          {/* LAN Guru zone */}
          <rect x="452" y="18" width="210" height="148" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 4" />
          <text x="557" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
            Ruang Guru (192.168.20.0/24)
          </text>
          <rect x="472" y="76" width="66" height="30" rx="5" fill="#0F766E" />
          <text x="505" y="95" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">Switch</text>
          <line x1="538" y1="91" x2="578" y2="91" stroke="#475569" strokeWidth="2.5" />
          <rect x="578" y="64" width="52" height="54" rx="5" fill="#1E293B" />
          <line x1="588" y1="78" x2="620" y2="78" stroke="#93C5FD" strokeWidth="2.5" />
          <line x1="588" y1="88" x2="620" y2="88" stroke="#93C5FD" strokeWidth="2.5" />
          <line x1="588" y1="98" x2="606" y2="98" stroke="#93C5FD" strokeWidth="2.5" />
          <text x="604" y="134" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F172A">Server Nilai</text>
          <text x="604" y="148" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#475569">.20.10/24</text>
        </svg>
      )}

      {preset === 'dual_lan' && (
        <svg
          viewBox="0 0 700 185"
          className="w-full min-w-[440px] max-h-52 mx-auto"
          role="img"
          aria-label="Diagram dua LAN yang dihubungkan oleh Router R1 dan R2"
        >
          {/* Left LAN */}
          <rect x="14" y="20" width="182" height="145" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 4" />
          <text x="105" y="38" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1D4ED8">
            Subnet A · 192.168.1.0/24
          </text>
          <rect x="28" y="72" width="52" height="36" rx="4" fill="#1E293B" />
          <text x="54" y="94" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">PC-1</text>
          <text x="54" y="124" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#475569">.1.10</text>
          <line x1="80" y1="90" x2="112" y2="90" stroke="#475569" strokeWidth="2.5" />
          <rect x="112" y="74" width="68" height="32" rx="5" fill="#1D4ED8" />
          <text x="146" y="94" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">Switch A</text>

          {/* R1 */}
          <line x1="180" y1="90" x2="225" y2="90" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="255" cy="90" r="28" fill="#0F172A" />
          <text x="255" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">R1</text>
          <text x="255" y="134" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">.1.1 / .3.1</text>

          {/* WAN Link */}
          <line x1="283" y1="90" x2="417" y2="90" stroke="#0F766E" strokeWidth="3.5" />
          <rect x="296" y="54" width="108" height="24" rx="4" fill="#ECFDF5" stroke="#A7F3D0" />
          <text x="350" y="70" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600" fill="#065F46">
            WAN 192.168.3.0/30
          </text>

          {/* R2 */}
          <circle cx="445" cy="90" r="28" fill="#0F172A" />
          <text x="445" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">R2</text>
          <text x="445" y="134" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">.3.2 / .2.1</text>
          <line x1="473" y1="90" x2="520" y2="90" stroke="#0F172A" strokeWidth="2.5" />

          {/* Right LAN */}
          <rect x="504" y="20" width="182" height="145" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 4" />
          <text x="595" y="38" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F766E">
            Subnet B · 192.168.2.0/24
          </text>
          <rect x="520" y="74" width="68" height="32" rx="5" fill="#0F766E" />
          <text x="554" y="94" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">Switch B</text>
          <line x1="588" y1="90" x2="620" y2="90" stroke="#475569" strokeWidth="2.5" />
          <rect x="620" y="72" width="52" height="36" rx="4" fill="#1E293B" />
          <text x="646" y="94" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">PC-3</text>
          <text x="646" y="124" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#475569">.2.10</text>
        </svg>
      )}

      {preset === 'triangle_static' && (
        <svg
          viewBox="0 0 640 245"
          className="w-full min-w-[400px] max-h-60 mx-auto"
          role="img"
          aria-label="Diagram topologi segitiga tiga router R1, R2, dan R3"
        >
          {/* Triangle Links */}
          <line x1="320" y1="54" x2="170" y2="170" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="320" y1="54" x2="470" y2="170" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="170" y1="170" x2="470" y2="170" stroke="#64748B" strokeWidth="2.5" strokeDasharray="6 4" />

          {/* Link Labels */}
          <text x="200" y="102" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
            10.10.10.0/30
          </text>
          <text x="440" y="102" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
            10.10.30.0/30
          </text>
          <text x="320" y="160" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#475569">
            10.10.20.0/30 (Cadangan)
          </text>

          {/* R1 top + LAN A */}
          <circle cx="320" cy="54" r="24" fill="#0F172A" />
          <text x="320" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">R1</text>
          <line x1="344" y1="54" x2="430" y2="54" stroke="#1D4ED8" strokeWidth="2" />
          <rect x="430" y="34" width="138" height="40" rx="6" fill="#EFF6FF" stroke="#BFDBFE" />
          <text x="499" y="51" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1E3A8A">LAN A</text>
          <text x="499" y="65" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">192.168.10.0/24</text>

          {/* R2 bottom left + LAN B */}
          <circle cx="170" cy="170" r="24" fill="#0F172A" />
          <text x="170" y="174" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">R2</text>
          <line x1="170" y1="194" x2="170" y2="210" stroke="#0F766E" strokeWidth="2" />
          <rect x="100" y="202" width="140" height="36" rx="6" fill="#ECFDF5" stroke="#A7F3D0" />
          <text x="170" y="218" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#065F46">LAN B · 192.168.20.0/24</text>

          {/* R3 bottom right + LAN C */}
          <circle cx="470" cy="170" r="24" fill="#0F172A" />
          <text x="470" y="174" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">R3</text>
          <line x1="470" y1="194" x2="470" y2="210" stroke="#0F766E" strokeWidth="2" />
          <rect x="400" y="202" width="140" height="36" rx="6" fill="#ECFDF5" stroke="#A7F3D0" />
          <text x="470" y="218" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#065F46">LAN C · 192.168.30.0/24</text>

          {/* IP badges */}
          <text x="278" y="88" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">.1</text>
          <text x="184" y="142" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">.2</text>
          <text x="355" y="88" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">.1</text>
          <text x="448" y="142" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">.2</text>
        </svg>
      )}

      {preset === 'dynamic_ospf' && (
        <svg
          viewBox="0 0 640 200"
          className="w-full min-w-[400px] max-h-52 mx-auto"
          role="img"
          aria-label="Diagram perbandingan cost OSPF antara R1, R2, R3, dan R4"
        >
          {/* Diamond links */}
          <line x1="120" y1="100" x2="320" y2="42" stroke="#1D4ED8" strokeWidth="2.5" />
          <line x1="320" y1="42" x2="520" y2="100" stroke="#64748B" strokeWidth="2.5" />
          <line x1="120" y1="100" x2="320" y2="158" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="320" y1="158" x2="520" y2="100" stroke="#0F766E" strokeWidth="2.5" />
          <line x1="320" y1="64" x2="320" y2="136" stroke="#0F766E" strokeWidth="2.5" />

          {/* Routers */}
          <circle cx="120" cy="100" r="24" fill="#0F172A" />
          <text x="120" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">R1</text>
          <circle cx="320" cy="42" r="22" fill="#1D4ED8" />
          <text x="320" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">R2</text>
          <circle cx="320" cy="158" r="22" fill="#0F766E" />
          <text x="320" y="162" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">R3</text>
          <circle cx="520" cy="100" r="24" fill="#0F172A" />
          <text x="520" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">R4</text>

          {/* Segment labels */}
          <text x="210" y="60" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1E3A8A">Segmen A</text>
          <text x="430" y="60" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#475569">Segmen B</text>
          <text x="210" y="148" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#475569">Segmen C</text>
          <text x="430" y="148" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#065F46">Segmen D</text>
          <text x="348" y="104" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#065F46">Link Tengah</text>

          <text x="120" y="142" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155">Asal</text>
          <text x="520" y="142" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155">Tujuan</text>
        </svg>
      )}
      <figcaption className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-2">
        <Network className="w-3.5 h-3.5" />
        <span>Ilustrasi topologi jaringan referensi</span>
      </figcaption>
    </figure>
  );
}
