/**
 * Helper utility to export campaign, insights, and messaging performance data to CSV format.
 * Includes UTF-8 BOM so Excel opens Arabic text correctly without corrupting characters.
 */

export interface ExportDataRow {
  [key: string]: string | number | boolean | null | undefined;
}

export function exportToCSV(filename: string, headers: { key: string; label: string }[], data: ExportDataRow[]) {
  if (!data || data.length === 0) {
    alert('لا توجد بيانات متاحة للتصدير حالياً');
    return;
  }

  // Create header line
  const headerLine = headers.map((h) => `"${h.label.replace(/"/g, '""')}"`).join(',');

  // Create row lines
  const rowLines = data.map((row) => {
    return headers
      .map((h) => {
        const val = row[h.key];
        if (val === null || val === undefined) return '""';
        const strVal = String(val).replace(/"/g, '""');
        return `"${strVal}"`;
      })
      .join(',');
  });

  const csvContent = '\uFEFF' + [headerLine, ...rowLines].join('\r\n'); // UTF-8 BOM

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
