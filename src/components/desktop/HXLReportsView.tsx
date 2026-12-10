import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  ShieldCheck, 
  Globe, 
  Layers, 
  Table, 
  ExternalLink,
  Filter,
  Sparkles
} from 'lucide-react';
import { INITIAL_HXL_ROWS } from '../../data/mockBacResponsibilitiesData';
import { AppLanguage } from '../../types/crisis';

interface HXLReportsViewProps {
  language: AppLanguage;
}

export const HXLReportsView: React.FC<HXLReportsViewProps> = ({ language }) => {
  const isArabic = language === 'ar';
  const [rows] = useState(INITIAL_HXL_ROWS);
  const [copiedStatus, setCopiedStatus] = useState(false);

  const handleDownloadHXL = () => {
    const headers = [
      'Crise,Wilaya_Code,Commune,Secteur_Cluster,Besoin,Unité,Quantite_Demandee,Quantite_Distribuee,Taux_Couverture,Statut,Date_Rapport,Coordination',
      '#crisis+name,#adm1+code,#adm2+name,#sector+cluster,#item+name,#unit,#indicator+num+needed,#indicator+num+distributed,#indicator+pct+coverage,#status+code,#date+reported,#org+coordination'
    ];

    const dataLines = rows.map(r => 
      `"${r.crisisName}","${r.wilayaCode}","${r.communeName}","${r.sectorCluster}","${r.needItem}","${r.unit}",${r.quantityNeeded},${r.quantityDistributed},${r.coveragePct},"${r.statusCode}","${r.dateReported}","${r.coordinatingOrg}"`
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent([...headers, ...dataLines].join('\n'));
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', `Solidarity_MosaiX_OCHA_HXL_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyJSON = async () => {
    try {
      await navigator.clipboard?.writeText(JSON.stringify(rows, null, 2));
      setCopiedStatus(true);
      setTimeout(() => setCopiedStatus(false), 2000);
    } catch {
      // Clipboard permission denied in sandboxed iframe
    }
  };

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
              Interopérabilité Humanitaire (§2.11)
            </span>
            <span className="text-xs text-slate-400">· Standards OCHA · Balisage HXL</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <Globe className="w-5 h-5 text-teal-700" />
            <span>Rapports Humanitaires & Export Standard HXL</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Production de données d'agrégats compatibles OCHA (Humanitarian eXchange Language), pseudonymisées et sans exposition des bénéficiaires.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyJSON}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
            <span>{copiedStatus ? 'Copié !' : 'Copier JSON OCHA'}</span>
          </button>

          <button
            onClick={handleDownloadHXL}
            className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exporter Tableau HXL (.CSV)</span>
          </button>
        </div>
      </div>

      {/* Info Callout */}
      <div className="bg-slate-900 text-white p-4 rounded-3xl shadow-xs text-xs space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-400" />
          <h4 className="font-extrabold text-teal-300 uppercase tracking-wider text-[11px]">
            Conformité à l'Invariant ADR-0016 (§2.11 & §7.3)
          </h4>
        </div>
        <p className="text-slate-300 leading-relaxed text-xs">
          Les exports humanitaires OCHA / HXL agrègent les besoins opérationnels par zone et par grappe sectorielle (Cluster). <strong>Aucune identité de bénéficiaire, adresse privée, numéro de téléphone ou position GPS continue n'est exportée.</strong> Les identifiants sont strictement pseudonymisés.
        </p>
      </div>

      {/* Interactive HXL Matrix Table */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Table className="w-4 h-4 text-teal-700" />
            <span>Matrice de Données HXL (@apps/solidarity)</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            {rows.length} enregistrements balisés HXL
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <th className="p-3">Crise</th>
                <th className="p-3">Zone (Admin 1/2)</th>
                <th className="p-3">Secteur Cluster</th>
                <th className="p-3">Besoin & Unité</th>
                <th className="p-3 text-right">Demandé</th>
                <th className="p-3 text-right">Distribué</th>
                <th className="p-3 text-right">Couverture</th>
                <th className="p-3 text-center">Statut</th>
              </tr>
              {/* Ligne obligatoire des Tags HXL humanitaires standard */}
              <tr className="bg-teal-50/70 text-teal-800 font-mono text-[10px] border-b border-teal-200">
                <td className="p-2 font-bold">#crisis+name</td>
                <td className="p-2 font-bold">#adm1+code / #adm2+name</td>
                <td className="p-2 font-bold">#sector+cluster</td>
                <td className="p-2 font-bold">#item+name / #unit</td>
                <td className="p-2 font-bold text-right">#indicator+num+needed</td>
                <td className="p-2 font-bold text-right">#indicator+num+distributed</td>
                <td className="p-2 font-bold text-right">#indicator+pct+coverage</td>
                <td className="p-2 font-bold text-center">#status+code</td>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-semibold text-slate-900">{row.crisisName}</td>
                  <td className="p-3">
                    <span className="font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-bold mr-1">
                      {row.wilayaCode}
                    </span>
                    <span className="text-slate-800">{row.communeName}</span>
                  </td>
                  <td className="p-3">
                    <span className="font-mono text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200 text-[10px]">
                      {row.sectorCluster}
                    </span>
                  </td>
                  <td className="p-3 font-medium text-slate-800">
                    {row.needItem} <span className="text-slate-400">({row.unit})</span>
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-slate-900">
                    {row.quantityNeeded} {row.unit}
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-teal-700">
                    {row.quantityDistributed} {row.unit}
                  </td>
                  <td className="p-3 text-right font-mono font-bold">
                    <span className={row.coveragePct > 0 ? 'text-teal-700' : 'text-red-600'}>
                      {row.coveragePct}%
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      row.statusCode === 'PARTIALLY_SATISFIED'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-red-100 text-red-900'
                    }`}>
                      {row.statusCode}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
