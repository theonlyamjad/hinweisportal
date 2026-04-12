import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createHint } from '../../api/hints';
import type { HintCategory } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Paperclip, ChevronRight, ChevronLeft } from 'lucide-react';

const categories: { value: HintCategory; label: string }[] = [
  { value: 'corruption', label: 'Korruption' },
  { value: 'fraud', label: 'Betrug' },
  { value: 'harassment', label: 'Belästigung' },
  { value: 'safety_violation', label: 'Sicherheitsverstoß' },
  { value: 'data_breach', label: 'Datenschutzverletzung' },
  { value: 'other', label: 'Sonstiges' },
];

const steps = [
  'Aufklärung',
  'Bericht erstellen',
  'Ihre Daten',
  'Einverständnis',
  'Überprüfen & senden',
];

export default function SubmitHint() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: '',
    company: '',
    category: 'other' as HintCategory,
    incident_date: '',
    location: '',
    involved_persons: '',
    description: '',
    is_anonymous: false,
  });
  const [files, setFiles] = useState<FileList | null>(null);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [anonymousCredentials, setAnonymousCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('company', form.company);
      formData.append('description', form.description);
      formData.append('category', form.category);
      formData.append('is_anonymous', form.is_anonymous ? '1' : '0');
      formData.append('incident_date', form.incident_date);
      formData.append('location', form.location);
      formData.append('involved_persons', form.involved_persons);
      if (files) {
        Array.from(files).forEach((file) => formData.append('attachments[]', file));
      }
      const data = await createHint(formData);
      setTrackingCode(data.tracking_code);
      setAnonymousCredentials(data.anonymous_credentials);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Einreichung fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  // Success screen
  if (trackingCode) {
    return (
      <div className="max-w-lg space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Hinweis eingereicht</h1>
          <p className="text-sm text-zinc-500 mt-1">Ihre Meldung wurde erfolgreich übermittelt.</p>
        </div>

        <Card className="border-emerald-200 bg-emerald-50 shadow-none">
          <CardContent className="px-6 py-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-900">Erfolgreich eingereicht</p>
                <p className="text-xs text-emerald-700">Speichern Sie Ihre Zugangsdaten</p>
              </div>
            </div>

            <div className="bg-white border border-emerald-200 rounded-lg px-5 py-4 text-center">
              <p className="text-xs text-zinc-400 mb-1">Verfolgungscode</p>
              <p className="font-mono text-2xl font-bold tracking-widest text-zinc-900">
                {trackingCode}
              </p>
            </div>

            {anonymousCredentials && (
              <div className="bg-white border border-amber-200 rounded-lg px-5 py-4 space-y-3">
                <p className="text-xs font-semibold text-zinc-700">
                  Anonymer Zugang — nur einmal angezeigt, bitte sichern!
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400">E-Mail</span>
                    <span className="text-xs font-mono font-medium text-zinc-900">
                      {anonymousCredentials.email}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400">Passwort</span>
                    <span className="text-xs font-mono font-medium text-zinc-900">
                      {anonymousCredentials.password}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-amber-600">
                  ⚠ Diese Zugangsdaten werden nicht erneut angezeigt.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setTrackingCode(null);
              setAnonymousCredentials(null);
              setStep(0);
              setForm({
                title: '', company: '', category: 'other',
                incident_date: '', location: '', involved_persons: '',
                description: '', is_anonymous: false,
              });
              setFiles(null);
              setConsent(false);
            }}
            className="flex-1"
          >
            Weiteren Hinweis einreichen
          </Button>
          <Button
            onClick={() => navigate('/my-hints')}
            className="flex-1 bg-zinc-900 hover:bg-zinc-700 text-white"
          >
            Meine Hinweise anzeigen
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Hinweis einreichen</h1>
        <p className="text-sm text-zinc-500 mt-1">Alle Meldungen werden vertraulich behandelt.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-0">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${
                i < step
                  ? 'bg-zinc-900 border-zinc-900'
                  : i === step
                  ? 'border-zinc-900 bg-white'
                  : 'border-zinc-300 bg-white'
              }`}>
                {i < step ? (
                  <CheckCircle className="w-4 h-4 text-white" />
                ) : (
                  <span className={`text-xs font-semibold ${i === step ? 'text-zinc-900' : 'text-zinc-300'}`}>
                    {i + 1}
                  </span>
                )}
              </div>
              <span className={`text-xs font-medium whitespace-nowrap ${
                i === step ? 'text-zinc-900' : 'text-zinc-400'
              }`}>
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px mx-2 mb-4 ${i < step ? 'bg-zinc-900' : 'bg-zinc-200'}`} />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Step 0 — Aufklärung */}
      {step === 0 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100">
            <CardTitle className="text-sm font-semibold text-zinc-700">Aufklärung</CardTitle>
          </CardHeader>
          <CardContent className="px-6 py-5 space-y-4">
            <p className="text-sm text-zinc-600 leading-relaxed">
              Dieses Portal dient der sicheren und vertraulichen Abgabe von Hinweisen gemäß dem Hinweisgeberschutzgesetz (HinSchG).
            </p>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                Ihre Angaben werden streng vertraulich behandelt.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                Sie können Ihren Hinweis auch vollständig anonym einreichen.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                Nach dem Absenden erhalten Sie einen Verfolgungscode.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                Der Zugang zur Kommunikation bleibt anonym und geschützt.
              </li>
            </ul>
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <p className="text-xs text-amber-700">
                <strong>Wichtig:</strong> Bitte reichen Sie nur Hinweise ein, die Sie in gutem Glauben für zutreffend halten. Wissentlich falsche Angaben können rechtliche Folgen haben.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 1 — Bericht erstellen */}
      {step === 1 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100">
            <CardTitle className="text-sm font-semibold text-zinc-700">Angaben zum Vorfall</CardTitle>
          </CardHeader>
          <CardContent className="px-6 py-5 space-y-5">
            <div className="space-y-1.5">
              <Label className="text-zinc-700">
                Welche Gesellschaft ist involviert? <span className="text-red-500">*</span>
              </Label>
              <Input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Name des Unternehmens oder der Organisation"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-zinc-700">
                Was ist Ihr Anliegen? <span className="text-red-500">*</span>
              </Label>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setForm({ ...form, category: c.value })}
                    className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors border ${
                      form.category === c.value
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-zinc-700">
                  Wann ist es passiert? <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="date"
                  value={form.incident_date}
                  onChange={(e) => setForm({ ...form, incident_date: e.target.value })}
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-zinc-700">
                  Wo ist es passiert? <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Ort oder Abteilung"
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-zinc-700">
                Wer ist beteiligt oder betroffen? <span className="text-red-500">*</span>
              </Label>
              <Input
                value={form.involved_persons}
                onChange={(e) => setForm({ ...form, involved_persons: e.target.value })}
                placeholder="Namen oder Funktionen der beteiligten Personen"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-zinc-700">
                Titel <span className="text-red-500">*</span>
              </Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Kurze Zusammenfassung des Problems"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-zinc-700">
                Einzelheiten zu Ihrem Bericht <span className="text-red-500">*</span>
              </Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={6}
                placeholder="Beschreiben Sie das Problem ausführlich..."
                className="resize-none text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-700 flex items-center gap-2">
                <Paperclip className="w-3.5 h-3.5" />
                Anhänge
                <span className="text-zinc-400 font-normal">(optional, max. 5 Dateien, je 10 MB)</span>
              </Label>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={(e) => setFiles(e.target.files)}
                className="w-full text-sm text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-zinc-200 file:text-xs file:font-medium file:bg-white file:text-zinc-700 hover:file:bg-zinc-50 cursor-pointer"
              />
              {files && files.length > 0 && (
                <ul className="space-y-1 mt-2">
                  {Array.from(files).map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-zinc-500">
                      <Paperclip className="w-3 h-3 text-zinc-400" />
                      {f.name}
                      <span className="text-zinc-300">·</span>
                      {(f.size / 1024).toFixed(1)} KB
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2 — Ihre Daten */}
      {step === 2 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100">
            <CardTitle className="text-sm font-semibold text-zinc-700">Ihre Daten (optional)</CardTitle>
          </CardHeader>
          <CardContent className="px-6 py-5 space-y-4">
            <p className="text-sm text-zinc-500 leading-relaxed">
              Sie können Ihren Hinweis vollständig anonym einreichen. Die Angabe persönlicher Daten ist freiwillig und hat keinen Einfluss auf die Bearbeitung Ihres Hinweises.
            </p>
            <label className="flex items-start gap-3 cursor-pointer p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors">
              <input
                type="checkbox"
                checked={form.is_anonymous}
                onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })}
                className="rounded border-zinc-300 w-4 h-4 mt-0.5"
              />
              <div>
                <span className="text-sm font-medium text-zinc-700">Anonym einreichen</span>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Es wird automatisch ein anonymer Zugang erstellt, über den Sie Ihren Hinweis verfolgen und mit uns kommunizieren können, ohne Ihre Identität preiszugeben.
                </p>
              </div>
            </label>
          </CardContent>
        </Card>
      )}

      {/* Step 3 — Einverständnis */}
      {step === 3 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100">
            <CardTitle className="text-sm font-semibold text-zinc-700">Einverständnis</CardTitle>
          </CardHeader>
          <CardContent className="px-6 py-5 space-y-4">
            <p className="text-sm text-zinc-600 leading-relaxed">
              Bitte lesen Sie die folgenden Punkte sorgfältig durch und bestätigen Sie Ihr Einverständnis, bevor Sie Ihren Hinweis einreichen.
            </p>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li className="flex items-start gap-2">
                <span className="text-zinc-400 shrink-0">•</span>
                Ich reiche diesen Hinweis in gutem Glauben und nach bestem Wissen ein.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-zinc-400 shrink-0">•</span>
                Ich bin mir bewusst, dass wissentlich falsche Angaben rechtliche Folgen haben können.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-zinc-400 shrink-0">•</span>
                Ich stimme der vertraulichen Verarbeitung meiner Angaben zu.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-zinc-400 shrink-0">•</span>
                Ich habe die Aufklärungsinformationen gelesen und verstanden.
              </li>
            </ul>
            <label className="flex items-start gap-3 cursor-pointer p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="rounded border-zinc-300 w-4 h-4 mt-0.5"
              />
              <span className="text-sm font-medium text-zinc-700">
                Ich bestätige, dass ich alle oben genannten Punkte gelesen habe und damit einverstanden bin.
              </span>
            </label>
          </CardContent>
        </Card>
      )}

      {/* Step 4 — Überprüfen & senden */}
      {step === 4 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100">
            <CardTitle className="text-sm font-semibold text-zinc-700">Überprüfen & senden</CardTitle>
          </CardHeader>
          <CardContent className="px-6 py-5 space-y-4">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-400">Gesellschaft</span>
                <span className="text-zinc-900 font-medium">{form.company || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-400">Kategorie</span>
                <span className="text-zinc-900 font-medium capitalize">
                  {categories.find(c => c.value === form.category)?.label}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-400">Datum</span>
                <span className="text-zinc-900 font-medium">{form.incident_date || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-400">Ort</span>
                <span className="text-zinc-900 font-medium">{form.location || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-400">Beteiligte</span>
                <span className="text-zinc-900 font-medium">{form.involved_persons || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-400">Titel</span>
                <span className="text-zinc-900 font-medium">{form.title}</span>
              </div>
              <div className="py-2 border-b border-zinc-100">
                <span className="text-zinc-400 block mb-1">Beschreibung</span>
                <span className="text-zinc-900">{form.description}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-400">Anhänge</span>
                <span className="text-zinc-900 font-medium">
                  {files && files.length > 0 ? `${files.length} Datei(en)` : 'Keine'}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-zinc-400">Einreichung</span>
                <span className={`font-medium ${form.is_anonymous ? 'text-amber-600' : 'text-zinc-900'}`}>
                  {form.is_anonymous ? 'Anonym' : 'Mit Konto'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Zurück
        </Button>

        {step < steps.length - 1 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={
              (step === 1 && (!form.title || !form.description)) ||
              (step === 3 && !consent)
            }
            className="bg-zinc-900 hover:bg-zinc-700 text-white gap-2"
          >
            Weiter
            <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-zinc-900 hover:bg-zinc-700 text-white"
          >
            {loading ? 'Wird eingereicht...' : 'Hinweis einreichen'}
          </Button>
        )}
      </div>
    </div>
  );
}