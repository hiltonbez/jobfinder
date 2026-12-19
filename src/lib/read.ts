import 'server-only';

export const MAX_FILE = 5 * 1024 * 1024;
/** Reads an uploaded CV or LinkedIn PDF into plain text, in memory. The file itself is not kept. */
export async function fileText(f: File | null): Promise<{ text: string; name: string; error?: string }> {
  if (!f || !f.size) return { text: '', name: '' };
  if (f.size > MAX_FILE) return { text: '', name: f.name, error: 'That file is bigger than 5 MB.' };
  const buf = Buffer.from(await f.arrayBuffer()), name = f.name.slice(0, 120), low = name.toLowerCase();
  try {
    if (low.endsWith('.pdf') || buf.subarray(0, 4).toString() === '%PDF') {
      const { extractText, getDocumentProxy } = await import('unpdf');
      const doc = await getDocumentProxy(new Uint8Array(buf));
      const { text } = await extractText(doc, { mergePages: true });
      return { text: clean(text as string), name };
    }
    if (low.endsWith('.docx')) {
      const mammoth = await import('mammoth');
      return { text: clean((await mammoth.extractRawText({ buffer: buf })).value), name };
    }
    if (low.endsWith('.txt') || low.endsWith('.md')) return { text: clean(buf.toString('utf8')), name };
    return { text: '', name, error: 'Please upload a PDF, Word (.docx) or text file.' };
  } catch { return { text: '', name, error: 'We could not read that file. Try saving it as a PDF.' }; }
}
const clean = (t: string) => t.replace(/\u0000/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 60000);
