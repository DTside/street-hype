'use client';

import { useState } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function StripePaymentForm({ amount, onSuccess }: { amount: number, onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setLoading(true);

    // 1. Подтверждаем оплату в Stripe
    const { error } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required', // Важно! Чтобы не перекидывало на другую страницу, если не нужно 3DSecure
    });

    if (error) {
      setErrorMessage(error.message || 'Payment failed');
      toast.error('Payment Failed', { description: error.message });
      setLoading(false);
    } else {
      // 2. Если успешно — вызываем колбек родителя (создание заказа в БД)
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 p-4 border rounded-xl bg-gray-50">
      <h4 className="font-bold text-sm mb-3">Enter Card Details</h4>
      
      <PaymentElement />
      
      {errorMessage && <div className="text-red-500 text-xs mt-2">{errorMessage}</div>}

      <button 
        type="submit" 
        disabled={!stripe || loading}
        className="w-full mt-4 bg-black text-white py-3 rounded-lg font-bold flex justify-center items-center gap-2 hover:bg-gray-800"
      >
        {loading ? <Loader2 className="animate-spin" /> : `Pay $${amount}`}
      </button>
    </form>
  );
}