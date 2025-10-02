import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle2, AlertCircle, Copy, CreditCard, Building, MessageCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { CurrencyDisplay } from '../ui/CurrencyDisplay';
import { useAuthStore } from '../../stores/authStore';
import { useCurrency } from '../../contexts/CurrencyContext';
import { checkUserTAC, getRandomPaymentAccount } from '../../lib/payments/tacPayment';
import toast from 'react-hot-toast';

const TACActivationCard: React.FC = () => {
  const { user } = useAuthStore();
  const { formatAmountSync } = useCurrency();
  const [hasValidTAC, setHasValidTAC] = useState(false);
  const [tacCode, setTacCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [assignedAccount, setAssignedAccount] = useState<any>(null);

  // TAC activation fee in NGN (₦14,000)
  const TAC_FEE_NGN = 14000; // ₦14,000

  useEffect(() => {
    if (user) {
      checkTACStatus();
      // Assign a random account to this user
      const account = getRandomPaymentAccount(user.id);
      setAssignedAccount(account);
    }
  }, [user]);

  const checkTACStatus = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { hasValidTAC, tacCode } = await checkUserTAC(user.id);
      setHasValidTAC(hasValidTAC);
      setTacCode(tacCode || '');
    } catch (error) {
      console.error('Error checking TAC status:', error);
    } finally {
      setIsLoading(false);
    }
  };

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

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
          <p className="text-gray-500 mt-2">Checking activation status...</p>
        </CardContent>
      </Card>
    );
  }

  if (hasValidTAC) {
    return (
      <Card className="border-success-200 bg-success-50">
        <CardHeader>
          <CardTitle className="flex items-center text-success-700">
            <CheckCircle2 className="h-5 w-5 mr-2" />
            Account Activated
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-success-700">
              🎉 Your TaskAfrik account is fully activated! You can now access all task features.
            </p>
            <div className="bg-white p-3 rounded-lg border border-success-200">
              <p className="text-sm text-gray-600 mb-1">Your TAC Code:</p>
              <p className="font-mono text-lg font-bold text-success-700">{tacCode}</p>
            </div>
            <p className="text-xs text-success-600">
              Keep your TAC code safe. You may need it for verification purposes.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-warning-200 bg-warning-50">
      <CardHeader>
        <CardTitle className="flex items-center text-warning-700">
          <Shield className="h-5 w-5 mr-2" />
          Account Activation Required
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-warning-500 mt-0.5 mr-2" />
            <div className="text-warning-700">
              <p className="font-medium">Activation Required</p>
              <p className="text-sm mt-1">
                To access task features and start earning, you need to activate your account with a TAC (TaskAfrik Activation Code).
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-warning-200">
            <h4 className="font-medium text-gray-900 mb-2">Activation Fee</h4>
            <div className="flex items-center justify-between">
              <div>
                <CurrencyDisplay 
                  amountInNGN={TAC_FEE_NGN}
                  size="lg"
                  className="text-2xl font-bold text-primary-600"
                />
              </div>
              <span className="text-sm text-gray-500">One-time payment</span>
            </div>
          </div>

          <div className="space-y-2 text-sm text-gray-600">
            <h4 className="font-medium text-gray-900">What you get:</h4>
            <ul className="space-y-1">
              <li className="flex items-center">
                <CheckCircle2 size={14} className="text-success-500 mr-2" />
                Access to all available tasks
              </li>
              <li className="flex items-center">
                <CheckCircle2 size={14} className="text-success-500 mr-2" />
                Unlimited earning potential
              </li>
              <li className="flex items-center">
                <CheckCircle2 size={14} className="text-success-500 mr-2" />
                Instant withdrawal capabilities
              </li>
              <li className="flex items-center">
                <CheckCircle2 size={14} className="text-success-500 mr-2" />
                Priority customer support
              </li>
            </ul>
          </div>

          {/* Payment Account Display */}
          {assignedAccount && (
            <div className="bg-white p-4 rounded-lg border border-primary-200">
              <h4 className="font-medium text-gray-900 mb-3 text-center">Make Payment To:</h4>
              
              <div className="bg-gradient-to-r from-primary-500 to-success-500 rounded-lg p-4 text-white mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mr-4">
                      <Building className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{assignedAccount.bankName}</p>
                      <p className="text-primary-100">{assignedAccount.accountName}</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 bg-white bg-opacity-20 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-primary-100 text-sm">Account Number</p>
                      <p className="font-mono text-2xl font-bold text-white">
                        {assignedAccount.accountNumber}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => copyToClipboard(assignedAccount.accountNumber, `${assignedAccount.bankName} account number`)}
                      leftIcon={<Copy size={16} />}
                      className="bg-white text-primary-600 hover:bg-gray-100"
                    >
                      Copy
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <div className="flex items-start">
                  <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5 mr-2" />
                  <div className="text-yellow-700 text-sm">
                    <p className="font-medium mb-1">Payment Instructions:</p>
                    <ol className="space-y-1 list-decimal list-inside">
                      <li>Transfer exactly <strong>₦14,000</strong> to the account above</li>
                      <li>Use your registered name as transfer description</li>
                      <li>Take a screenshot of successful payment</li>
                      <li>Contact support with payment proof for activation</li>
                    </ol>
                  </div>
                </div>
              </div>

              <Button
                variant="primary"
                fullWidth
                onClick={handleContactSupport}
                leftIcon={<MessageCircle size={16} />}
                className="text-lg py-3"
              >
                Contact Support After Payment
              </Button>
            </div>
          )}

          <div className="text-xs text-gray-500 text-center">
            <p>Secure bank transfer • Manual verification • 24/7 support available</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TACActivationCard;