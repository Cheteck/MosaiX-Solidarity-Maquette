/**
 * OCHA / HXL Report Generator Service (§2.11)
 * Generates standards-compliant HXL data exports without PII
 */

import { BACNeed, HXLExportRow } from '../domain/models';

export class HXLReportService {
  public static generateReport(
    incidentId: string,
    crisisName: string,
    wilayaCode: string,
    needs: BACNeed[],
    _donations?: any[]
  ) {
    const rows: HXLExportRow[] = needs.map(n => ({
      crisisName,
      wilayaCode: n.wilayaCode || wilayaCode,
      communeName: n.commune,
      sectorCluster: n.type,
      needItem: n.title,
      unit: n.unit,
      quantityNeeded: n.requested,
      quantityDistributed: n.distributed,
      coveragePct: n.requested > 0 ? Math.round((n.distributed / n.requested) * 100) : 100,
      statusCode: n.status,
      dateReported: n.reportedAt || new Date().toISOString(),
      coordinatingOrg: 'Solidarity MosaiX BAC'
    }));

    const hxlHeader = '#crisis+name,#adm1+code,#adm2+name,#sector+cluster,#item+name,#unit,#indicator+num+needed,#indicator+num+distributed,#indicator+pct+coverage,#status+code,#date+reported,#org+coordination';

    return {
      metadata: {
        schemaVersion: '1.0',
        dataDictionaryVersion: 'OCHA-HXL-2026-v1',
        incidentId,
        generatedAt: new Date().toISOString(),
        zeroPiiDisclaimer: 'Conforme §7.3 : Aucun PII inclus. Bénéficiaires pseudonymisés.'
      },
      hxlRow: hxlHeader,
      rows
    };
  }
}
