import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { ShieldCheck, Download, Award, Calendar, User, BookOpen, AlertCircle, Search, ExternalLink } from 'lucide-react';

interface CertificateData {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: string;
  pdfUrl: string;
  completionPercentage: number;
  isValid: boolean;
}

export const VerifyCertificatePage: React.FC = () => {
  const { code } = useParams<{ code?: string }>();
  const [inputCode, setInputCode] = useState(code || '');
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookupCertificate = async (lookupCode: string) => {
    if (!lookupCode.trim()) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<CertificateData>(`/certificates/verify/${encodeURIComponent(lookupCode.trim().toUpperCase())}`);
      setCertificate(res);
    } catch (err: any) {
      setCertificate(null);
      setError(err.response?.data?.error || 'No valid certificate found for this credential code.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code) {
      lookupCertificate(code);
    }
  }, [code]);

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    lookupCertificate(inputCode);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-3">
          <ShieldCheck className="w-4 h-4" />
          CollabLearn Credential Registry
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-light dark:text-ink-dark">
          Public Certificate Verification
        </h1>
        <p className="text-sm text-muted-light dark:text-muted-dark mt-2 max-w-xl mx-auto">
          Verify the authenticity and completion status of credentials issued to CollabLearn students and professionals.
        </p>

        {/* Verification Code Search Form */}
        <form onSubmit={handleManualSearch} className="mt-6 max-w-md mx-auto flex gap-2">
          <input
            type="text"
            placeholder="e.g. CL-2026-A1B2C3D4"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            className="flex-1 px-3.5 py-2 text-sm rounded-md border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark uppercase tracking-wider font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <Button type="submit" variant="primary" size="sm" isLoading={loading}>
            <Search className="w-4 h-4 mr-1.5" /> Verify
          </Button>
        </form>
      </div>

      {/* Error state */}
      {error && (
        <Card className="p-8 text-center border-danger/30 bg-danger/5 my-6">
          <AlertCircle className="w-10 h-10 text-danger mx-auto mb-3" />
          <h3 className="font-serif text-lg font-bold text-ink-light dark:text-ink-dark">
            Invalid Credential Code
          </h3>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 max-w-sm mx-auto">
            {error}
          </p>
        </Card>
      )}

      {/* Verified Certificate Display */}
      {certificate && (
        <div className="space-y-6">
          {/* Certificate Credential Canvas Card */}
          <Card className="p-8 sm:p-12 relative overflow-hidden border-2 border-primary/30 shadow-md">
            {/* Accent Corner Ornaments */}
            <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-accent" />
            <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-accent" />
            <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-accent" />
            <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-accent" />

            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-primary" /> Verified Authenticity
              </div>

              <div>
                <p className="text-xs tracking-widest uppercase font-semibold text-muted-light dark:text-muted-dark">
                  CollabLearn Academic Platform
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink-light dark:text-ink-dark mt-1">
                  Certificate of Achievement
                </h2>
              </div>

              <p className="text-xs text-muted-light dark:text-muted-dark italic">
                This document certifies that
              </p>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-primary dark:text-primary-light border-b border-border-light dark:border-border-dark pb-2 inline-block px-8">
                {certificate.studentName}
              </h3>

              <p className="text-xs sm:text-sm text-ink-light dark:text-ink-dark max-w-lg mx-auto leading-relaxed">
                has successfully fulfilled all curriculum requirements, modular coursework, and rigorous technical evaluations with a final score of{' '}
                <span className="font-semibold">{certificate.completionPercentage}%</span> in
              </p>

              <h4 className="font-serif text-xl sm:text-2xl font-bold text-ink-light dark:text-ink-dark">
                "{certificate.courseTitle}"
              </h4>

              {/* Signatures & Seal */}
              <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center text-center border-t border-border-light dark:border-border-dark mt-6">
                <div>
                  <p className="text-xs font-semibold text-ink-light dark:text-ink-dark">{certificate.instructorName}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-light dark:text-muted-dark mt-0.5">
                    Course Instructor
                  </p>
                </div>

                {/* Verification Seal Graphic */}
                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full border-2 border-accent bg-canvas-light dark:bg-canvas-dark flex flex-col items-center justify-center text-primary shadow-inner">
                    <Award className="w-6 h-6 text-accent mb-0.5" />
                    <span className="text-[8px] font-bold tracking-tighter uppercase">VERIFIED</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-ink-light dark:text-ink-dark">CollabLearn Regents</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-light dark:text-muted-dark mt-0.5">
                    Academic Accreditation
                  </p>
                </div>
              </div>

              {/* Metadata Footer */}
              <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-light dark:text-muted-dark border-t border-dashed border-border-light dark:border-border-dark">
                <span className="font-mono">ID: {certificate.certificateCode}</span>
                <span>Conferred on {new Date(certificate.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </Card>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={`/api/v1/certificates/download/${certificate.certificateCode}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="primary" size="md">
                <Download className="w-4 h-4 mr-2" /> Download Official PDF Certificate
              </Button>
            </a>

            <Link to="/courses">
              <Button variant="outline" size="md">
                <BookOpen className="w-4 h-4 mr-2" /> Explore More Courses
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
export default VerifyCertificatePage;
