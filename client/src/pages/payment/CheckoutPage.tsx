import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { ShieldCheck, CheckCircle2, CreditCard, ArrowLeft, Loader2, Lock, AlertCircle } from 'lucide-react';

interface CourseCheckoutData {
  _id: string;
  title: string;
  category: string;
  level: string;
  price: number;
  thumbnail?: string;
  instructorId: {
    name: string;
  };
}

export const CheckoutPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [course, setCourse] = useState<CourseCheckoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/checkout/${courseId}`);
      return;
    }

    const fetchCourse = async () => {
      try {
        setLoading(true);
        const res = await api.get<{ course: CourseCheckoutData }>(`/courses/${courseId}`);
        setCourse(res.course);
      } catch (err: any) {
        setError('Course not found or inaccessible for checkout.');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, isAuthenticated, navigate]);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayNow = async () => {
    if (!course) return;
    setProcessing(true);
    setError(null);

    try {
      // 1. Initialize Order on Backend
      const orderData = await api.post<any>('/payments/order', {
        courseId: course._id,
      });

      // 2. Try loading official Razorpay modal
      const scriptLoaded = await loadRazorpayScript();

      if (scriptLoaded && (window as any).Razorpay && !orderData.orderId.startsWith('order_test_')) {
        const options = {
          key: orderData.keyId,
          amount: orderData.amountInPaise,
          currency: orderData.currency,
          name: 'CollabLearn Academy',
          description: `Enrollment: ${course.title}`,
          order_id: orderData.orderId,
          prefill: {
            name: user?.name,
            email: user?.email,
          },
          theme: {
            color: '#1F4D3A',
          },
          handler: async (response: any) => {
            await handleVerification({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          },
          modal: {
            ondismiss: () => {
              setProcessing(false);
            },
          },
        };

        const rzpInstance = new (window as any).Razorpay(options);
        rzpInstance.open();
      } else {
        // Simulated Sandbox Mode (works completely offline and without external API keys)
        const simulatedPaymentId = `pay_sim_${Date.now()}`;
        const simulatedSignature = `sig_sim_${Date.now()}`;

        await handleVerification({
          razorpayOrderId: orderData.orderId,
          razorpayPaymentId: simulatedPaymentId,
          razorpaySignature: simulatedSignature,
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Payment initialization failed.');
      setProcessing(false);
    }
  };

  const handleVerification = async (payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => {
    try {
      const verifyRes = await api.post<any>('/payments/verify', payload);
      if (verifyRes) {
        setIsSuccess(true);
        setTimeout(() => {
          navigate(`/learn/${course?._id}`);
        }, 2000);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Payment signature verification failed.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs text-muted-light">Preparing secure checkout gateway...</p>
      </div>
    );
  }

  if (error && !course) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-12 h-12 text-danger mx-auto mb-3" />
        <h2 className="font-serif text-2xl font-bold">Curriculum Unavailable</h2>
        <p className="text-xs text-muted-light mt-1">{error}</p>
        <Link to="/courses" className="mt-4 inline-block">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Return to Catalog
          </Button>
        </Link>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Card className="p-8 border-primary/30">
          <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-3 animate-bounce" />
          <h2 className="font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
            Enrollment Confirmed!
          </h2>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-2">
            Payment verified successfully. Redirecting you into the learning classroom...
          </p>
          <div className="mt-6 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back button */}
      <Link
        to={`/courses/${courseId}`}
        className="inline-flex items-center gap-1.5 text-xs text-muted-light hover:text-primary mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Course Overview
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        {/* Left: Course Summary */}
        <div className="md:col-span-3 space-y-6">
          <div>
            <Badge variant="accent" className="mb-2 uppercase text-[10px] tracking-wider">
              {course?.category}
            </Badge>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-light dark:text-ink-dark">
              {course?.title}
            </h1>
            <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
              Instructed by <span className="font-medium text-ink-light dark:text-ink-dark">{course?.instructorId?.name || 'CollabLearn Faculty'}</span>
            </p>
          </div>

          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-base font-bold text-ink-light dark:text-ink-dark border-b border-border-light dark:border-border-dark pb-2">
              What's Included in Your Enrollment
            </h3>
            <ul className="space-y-2.5 text-xs text-ink-light dark:text-ink-dark">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <span>Full lifetime access to all video lessons & technical notes</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <span>AI Doubt Solver (RAG context & OCR vision analysis)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <span>Live interactive WebRTC cohort sessions & code rooms</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <span>Verifiable digital PDF Certificate upon 100% completion</span>
              </li>
            </ul>
          </Card>

          {/* Test Mode Banner */}
          <div className="p-4 rounded-md bg-accent/10 border border-accent/30 text-ink-light dark:text-ink-dark">
            <div className="flex items-center gap-2 text-accent font-semibold text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Razorpay Test Gateway Environment</span>
            </div>
            <p className="text-[11px] text-muted-light dark:text-muted-dark mt-1 leading-relaxed">
              This checkout is running in simulated test sandbox mode. No real bank or card transactions are debited. Click below to verify instant enrollment.
            </p>
          </div>
        </div>

        {/* Right: Payment Breakdown Card */}
        <div className="md:col-span-2">
          <Card className="p-6 sticky top-24 space-y-6">
            <h2 className="font-serif text-lg font-bold text-ink-light dark:text-ink-dark border-b border-border-light dark:border-border-dark pb-3">
              Order Summary
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-muted-light dark:text-muted-dark">
                <span>Course Tuition</span>
                <span className="font-mono text-ink-light dark:text-ink-dark font-medium">
                  ₹{course?.price?.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-muted-light dark:text-muted-dark">
                <span>Platform Academic Subsidy</span>
                <span className="font-mono text-primary font-medium">- ₹0</span>
              </div>
              <div className="flex justify-between text-muted-light dark:text-muted-dark">
                <span>Taxes & GST (18% included)</span>
                <span className="font-mono text-ink-light dark:text-ink-dark">Included</span>
              </div>
              <div className="border-t border-border-light dark:border-border-dark pt-3 flex justify-between font-bold text-sm text-ink-light dark:text-ink-dark">
                <span>Total Due</span>
                <span className="font-mono text-primary text-base">₹{course?.price?.toLocaleString()}</span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded bg-danger/10 text-danger text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center"
              onClick={handlePayNow}
              isLoading={processing}
            >
              <CreditCard className="w-4 h-4 mr-2" /> Pay with Razorpay Test
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-light dark:text-muted-dark text-center">
              <Lock className="w-3.5 h-3.5 text-primary" />
              <span>256-bit Encrypted Test Payment Gateway</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default CheckoutPage;
