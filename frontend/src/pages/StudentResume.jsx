import { useEffect, useState } from 'react';
import { FileText, Trash2, Upload } from 'lucide-react';
import StudentLayout from '../components/StudentLayout';
import api from '../services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function formatSize(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function StudentResume() {
  const [resume, setResume] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileUrl, setFileUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    api.get('/resumes/mine')
      .then(({ data }) => setResume(data.resume))
      .catch((err) => setError(err.message || 'Could not load your resume.'))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  useEffect(() => () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
  }, [fileUrl]);

  function chooseFile(event) {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setError('');
    setMessage('');
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') || file.type !== 'application/pdf') {
      setError('Resume must be a PDF.');
      setSelectedFile(null);
      return;
    }
    if (file.size >= MAX_FILE_SIZE) {
      setError('Resume size must be less than 5 MB.');
      setSelectedFile(null);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!selectedFile) {
      setError('Choose a PDF resume to upload.');
      return;
    }

    setUploading(true);
    setError('');
    setMessage('');
    const form = event.currentTarget;
    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      const { data } = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage(data.message);
      setSelectedFile(null);
      setFileUrl('');
      form.reset();
      setRefreshKey((key) => key + 1);
    } catch (err) {
      setError(err.message || 'Could not upload this resume.');
    } finally {
      setUploading(false);
    }
  }

  async function viewResume() {
    if (!resume) return;
    setError('');
    try {
      const { data } = await api.get(`/resumes/${resume.id}/file`, { responseType: 'blob' });
      setFileUrl(URL.createObjectURL(data));
    } catch (err) {
      setError(err.message || 'Could not open this resume.');
    }
  }

  async function deleteResume() {
    if (!resume || !window.confirm('Delete your uploaded resume?')) return;
    setError('');
    try {
      await api.delete(`/resumes/${resume.id}`);
      setResume(null);
      setFileUrl('');
      setMessage('Resume deleted.');
    } catch (err) {
      setError(err.message || 'Could not delete this resume.');
    }
  }

  return (
    <StudentLayout>
      <h1 className="text-2xl font-bold text-slate-900">My Resume</h1>
      <p className="mt-1 text-sm text-slate-500">Upload a PDF. The server extracts its text and identifies skills for future job matching.</p>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {message && <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}

      <section className="mt-6 max-w-4xl rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-indigo-50 p-3 text-indigo-700"><Upload size={22} /></div>
          <div>
            <h2 className="font-bold text-slate-900">{resume ? 'Replace your resume' : 'Upload your resume'}</h2>
            <p className="mt-1 text-sm text-slate-500">PDF only, maximum 5 MB.</p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input type="file" accept=".pdf,application/pdf" required={!resume} onChange={chooseFile} className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-semibold file:text-slate-700" />
          <button disabled={uploading || !selectedFile} className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {uploading ? 'Parsing PDF...' : resume ? 'Replace resume' : 'Upload resume'}
          </button>
        </form>
        {selectedFile && <p className="mt-2 text-xs text-slate-500">Selected: {selectedFile.name} · {formatSize(selectedFile.size)}</p>}
      </section>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading resume...</p>
      ) : resume ? (
        <section className="mt-6 max-w-4xl rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-100 p-2 text-slate-600"><FileText size={20} /></div>
              <div><h2 className="font-semibold text-slate-900">{resume.originalName}</h2><p className="mt-1 text-xs text-slate-500">{formatSize(resume.size)} · Uploaded {new Date(resume.createdAt).toLocaleDateString()}</p></div>
            </div>
            <div className="flex gap-2">
              <button onClick={viewResume} className="rounded-lg border px-3 py-2 text-sm font-semibold text-slate-700">View PDF</button>
              <button onClick={deleteResume} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600"><Trash2 size={15} /> Delete</button>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-slate-900">Skills found in the PDF</h3>
            {resume.extractedSkills?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">{resume.extractedSkills.map((skill) => <span key={skill} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">{skill}</span>)}</div>
            ) : <p className="mt-2 text-sm text-slate-500">No listed skills were found in the extractable PDF text.</p>}
          </div>

          {resume.extractedText && (
            <details className="mt-5">
              <summary className="cursor-pointer text-sm font-semibold text-slate-700">Show extracted text</summary>
              <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-xs text-slate-600">{resume.extractedText}</pre>
            </details>
          )}
          {fileUrl && <iframe title="Resume PDF preview" src={fileUrl} className="mt-6 h-[640px] w-full rounded-lg border" />}
        </section>
      ) : (
        <section className="mt-6 max-w-4xl rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">No resume has been uploaded yet. Upload a PDF to extract your resume skills.</p>
        </section>
      )}
    </StudentLayout>
  );
}
