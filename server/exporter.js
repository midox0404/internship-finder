import fs from 'node:fs/promises';
import path from 'node:path';

function csvEscape(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function applicationsToCsv(applications) {
  const headers = [
    'ID',
    'Company',
    'Title',
    'Location',
    'Contract Type',
    'Status',
    'Match Score (%)',
    'Track',
    'CV Used',
    'Deadline',
    'Applied Date',
    'Follow-up Date',
    'Source',
    'Apply URL',
    'Contact',
    'Notes'
  ];

  const rows = [headers.map(csvEscape).join(',')];
  for (const app of applications) {
    rows.push([
      app.id,
      app.company,
      app.title,
      app.location,
      app.contractType,
      app.status,
      app.match?.score ?? '',
      app.match?.bestTrack?.shortName || app.trackId || '',
      app.cvUsed || app.match?.bestTrack?.cvFile || '',
      app.deadline,
      app.appliedDate,
      app.followUpDate,
      app.source,
      app.applyUrl,
      app.contact,
      app.notes
    ].map(csvEscape).join(','));
  }

  return '\uFEFF' + rows.join('\r\n') + '\r\n';
}

export async function exportCsvToPath(applications, targetPath) {
  const csv = applicationsToCsv(applications);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, csv, 'utf8');
  return { path: targetPath, count: applications.length };
}
