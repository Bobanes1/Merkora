/** What kind of material file this is (for the icon and the viewer). Pure – tested in scripts/test-srs.mts. */
export type FileKind =
  | 'pdf'
  | 'word'
  | 'powerpoint'
  | 'odt'
  | 'odp'
  | 'image'
  | 'audio'
  | 'video'
  | 'markdown'
  | 'csv'
  | 'html'
  | 'text'
  | 'other';

const CODE_TEXT_EXT = /^(txt|log|json|xml|ya?ml|toml|ini|sql|py|java|js|mjs|cjs|ts|tsx|jsx|c|cpp|h|hpp|cs|go|rs|rb|php|r|sh|bash|zsh|ps1|css|scss|tex|bib|ipynb)$/;

export function fileKind(name: string, type = ''): FileKind {
  const ext = (name.toLowerCase().match(/\.([a-z0-9]+)$/) ?? [])[1] ?? '';
  const t = type.toLowerCase();
  if (ext === 'pdf' || t === 'application/pdf') return 'pdf';
  if (ext === 'docx' || t.includes('wordprocessingml')) return 'word';
  if (ext === 'pptx' || t.includes('presentationml')) return 'powerpoint';
  if (ext === 'odt') return 'odt';
  if (ext === 'odp') return 'odp';
  if (/^(png|jpe?g|webp|bmp|gif)$/.test(ext) || (t.startsWith('image/') && t !== 'image/svg+xml')) return 'image';
  if (t.startsWith('video/') || /^(mp4|mov|mkv|avi|m4v)$/.test(ext)) return 'video';
  if (t.startsWith('audio/') || /^(mp3|wav|m4a|webm|ogg|oga|opus|aac|flac)$/.test(ext)) return 'audio';
  if (ext === 'md' || ext === 'markdown') return 'markdown';
  if (ext === 'csv') return 'csv';
  if (ext === 'html' || ext === 'htm') return 'html';
  if (CODE_TEXT_EXT.test(ext) || t.startsWith('text/')) return 'text';
  return 'other';
}

export const FILE_KIND_LABEL: Record<FileKind, string> = {
  pdf: 'PDF',
  word: 'Word',
  powerpoint: 'PowerPoint',
  odt: 'Text-Dokument',
  odp: 'Präsentation',
  image: 'Foto / Scan',
  audio: 'Audio',
  video: 'Video',
  markdown: 'Markdown',
  csv: 'Tabelle',
  html: 'Webseite',
  text: 'Text',
  other: 'Datei',
};

const AUDIO_EXT_MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  webm: 'audio/webm',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  opus: 'audio/opus',
  aac: 'audio/aac',
  flac: 'audio/flac',
};

const MIME: Partial<Record<FileKind, string>> = {
  pdf: 'application/pdf',
  word: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  powerpoint: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odt: 'application/vnd.oasis.opendocument.text',
  odp: 'application/vnd.oasis.opendocument.presentation',
  image: 'image/png',
  audio: 'audio/webm',
  video: 'video/mp4',
  markdown: 'text/markdown',
  csv: 'text/csv',
  html: 'text/html',
  text: 'text/plain',
};

export const mimeOf = (name: string, type = '') => {
  if (type) return type;
  const ext = (name.toLowerCase().match(/\.([a-z0-9]+)$/) ?? [])[1] ?? '';
  if (AUDIO_EXT_MIME[ext]) return AUDIO_EXT_MIME[ext];
  return MIME[fileKind(name, type)] || 'application/octet-stream';
};
