import React from 'react';
import { X, Copy, CreditCard, Building, AlertCircle, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { CurrencyDisplay } from '../ui/CurrencyDisplay';
import { getRandomPaymentAccount } from '../../lib/payments/tacPayment';
import toast from 'react-hot-toast';

interface ManualPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  userId: string;
}

const ManualPaymentModal: React.FC<ManualPaymentModalProps> = ({ isOpen, onClose, amount, userId }) => {
  const assignedAccount = getRandomPaymentAccount(userId);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(`${label} copied to clipboard!`);
    }).catch(() => {
      toast.error('Failed to copy to clipboard');
    });
  };

  const handleContactSupport = () => {
    window.open('https://t.me/Taskafrikcustomerservice', '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose} />
      
      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-gray-400 hover:text-gray-500 focus:outline-none z-10"
          >
            <X size={24} />
          </button>

          <div className="bg-gradient-to-r from-primary-500 to-success-500 px-6 pt-8 pb-6 text-white">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <CreditCard className="h-8 w-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-2">
                Complete Your Payment
              </h2>
              <p className="text-primary-100 mb-4">
                Transfer to the account below to activate your TaskAfrik account
              </p>
              <div className="bg-white bg-opacity-20 rounded-lg p-3 inline-block">
                <CurrencyDisplay 
                  amountInNGN={amount}
                  size="lg"
                  className="text-2xl font-bold text-white"
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-6">
            <div className="space-y-4 mb-6">
              <h3 className="font-medium text-gray-900 text-center">Your Assigned Payment Account:</h3>
              
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border-2 border-primary-200 p-6 hover:border-primary-300 transition-all">
                <div className="text-center">
                  <div className={`w-16 h-16 ${assignedAccount.color} rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <Building className="h-8 w-8 text-white" />
                  </div>
                  
                  <h4 className="text-xl font-bold text-gray-900 mb-1">{assignedAccount.bankName}</h4>
                  <p className="text-gray-600 mb-4">{assignedAccount.accountName}</p>
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-dashed border-primary-300 mb-4">
                    <p className="text-sm text-gray-600 mb-2">Account Number</p>
                    <p className="font-mono text-3xl font-bold text-primary-600 tracking-wider">
                      {assignedAccount.accountNumber}
                    </p>
                  </div>
                  
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => copyToClipboard(assignedAccount.accountNumber, `${assignedAccount.bankName} account number`)}
                    leftIcon={<Copy size={18} />}
                    className="w-full text-lg py-3"
                  >
                    Copy Account Number
                  </Button>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5 mr-3 flex-shrink-0" />
                <div className="text-yellow-700">
                  <p className="font-medium mb-2">Payment Instructions:</p>
                  <ol className="text-sm space-y-1 list-decimal list-inside">
                    <li>Transfer exactly <strong>₦14,000</strong> to the account above</li>
                    <li>Use your registered name as transfer description/narration</li>
                    <li>Take a screenshot of the successful payment</li>
                    <li>Contact support immediately with your payment proof</li>
                    <li>Your account will be activated within 30 minutes</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                variant="success"
                fullWidth
                onClick={handleContactSupport}
                leftIcon={<MessageCircle size={16} />}
                className="text-lg py-3"
              >
                Contact Support After Payment
              </Button>
              
              <Button
                variant="outline"
                fullWidth
                onClick={onClose}
                className="text-lg py-3"
              >
                I'll Pay Later
              </Button>
            </div>

            <div className="mt-4 text-center">
              <p className="text-xs text-gray-500">
                Secure bank transfer • Manual verification • 24/7 support available
              </p>
              <p className="text-xs text-gray-400 mt-1">
                This account is randomly assigned to you for security purposes
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManualPaymentModal;