import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export const PaymentReturnHandler = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Get URL parameters to check payment status
    const urlParams = new URLSearchParams(window.location.search);
    const razorpayPaymentId = urlParams.get('razorpay_payment_id');
    const razorpayOrderId = urlParams.get('razorpay_order_id');
    // Get signature for potential future use
    const razorpaySignature = urlParams.get('razorpay_signature');

    if (razorpayPaymentId && razorpayOrderId) {
      console.log('Payment signature:', razorpaySignature);
      console.log('✅ Payment completed successfully');
      toast.success('Payment completed successfully!');
    } else {
      console.log('❌ Payment was cancelled or failed');
      toast.error('Payment was cancelled or failed');
    }

    // Clear session storage
    sessionStorage.removeItem('paymentSessionId');
    sessionStorage.removeItem('paymentReturnUrl');
    sessionStorage.removeItem('checkoutUrl');

    // Redirect to billing dashboard
    navigate('/dashboard/billing');
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold mb-2">Processing Payment...</h2>
        <p className="text-gray-600">Please wait while we process your payment.</p>
      </div>
    </div>
  );
};
