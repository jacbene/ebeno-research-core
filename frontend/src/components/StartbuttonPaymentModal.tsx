import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface StartbuttonPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  planId: string;
  planName: string;
  priceUSD: number;
  localEstimate?: string;
}

export function StartbuttonPaymentModal({
  isOpen,
  onClose,
  planId,
  planName,
  priceUSD,
  localEstimate
}: StartbuttonPaymentModalProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLoading(false);
      setError(null);
    }
  }, [isOpen]);

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Non authentifié. Veuillez vous reconnecter.');

      const response = await fetch(`${import.meta.env.VITE_API_URL}/startbutton/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ plan: planId })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création du paiement');
      }

      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        throw new Error('URL de paiement non reçue');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          {t('payment.title', 'Finaliser votre paiement')}
        </h3>

        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-300">Plan sélectionné :</p>
          <p className="font-bold text-gray-900 dark:text-white text-lg">{planName}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
              {priceUSD} $
            </p>
            {localEstimate && (
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                ({localEstimate})
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Le paiement sera traité en Dollars américains (USD) par carte bancaire.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm border border-red-200 dark:border-red-800">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 transition-colors"
          >
            {t('common.cancel', 'Annuler')}
          </button>
          <button
            onClick={handlePayment}
            disabled={loading}
            className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center transition-colors shadow-lg shadow-blue-500/30"
          >
            {loading ? t('common.loading', 'Chargement...') : t('payment.pay', 'Payer par carte')}
          </button>
        </div>
      </div>
    </div>
  );
}
