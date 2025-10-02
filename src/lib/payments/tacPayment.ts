import { supabase } from '../supabase';

interface TACPaymentResponse {
  success: boolean;
  paymentReference?: string;
  error?: string;
}

interface TACConfirmationResponse {
  success: boolean;
  code?: string;
  error?: string;
}

// Helper function to generate TAC payment reference
const generateTACPaymentReference = (userId: string): string => {
  return `TAC-${Date.now()}-${userId}`;
};

// Generate unique TAC code
const generateTACCode = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `TAC-${timestamp}-${random}`;
};

// Initialize manual TAC payment process
export const initializeTACPayment = async (
  userId: string, 
  email: string, 
  customerName: string
): Promise<TACPaymentResponse> => {
  // Generate a reference for tracking manual payments
  const paymentRef = generateTACPaymentReference(userId);
  
  // Store the payment initiation in database for tracking
  try {
    const { error } = await supabase
      .from('tac_codes')
      .insert([{
        user_id: userId,
        code: generateTACCode(),
        is_valid: false, // Will be activated manually after payment verification
        payment_reference: paymentRef,
        amount_paid: 1400000, // ₦14,000 in kobo
        created_at: new Date().toISOString()
      }]);

    if (error) {
      console.error('Error creating TAC record:', error);
      return {
        success: false,
        error: 'Failed to initialize payment process'
      };
    }

    return {
      success: true,
      paymentReference: paymentRef
    };
  } catch (error) {
    console.error('Error initializing TAC payment:', error);
    return {
      success: false,
      error: 'Failed to initialize payment process'
    };
  }
};

// Confirm manual TAC payment (for admin use)
export const confirmTACPayment = async (reference: string, userId: string): Promise<TACConfirmationResponse> => {
  try {
    console.log('🔍 Confirming TAC payment with reference:', reference);
    
    // Find the TAC record by reference
    const { data: tacRecord, error: fetchError } = await supabase
      .from('tac_codes')
      .select('*')
      .eq('payment_reference', reference)
      .eq('user_id', userId)
      .single();

    if (fetchError || !tacRecord) {
      return {
        success: false,
        error: 'Payment reference not found'
      };
    }

    // Activate the TAC code
    const { error: updateError } = await supabase
      .from('tac_codes')
      .update({ 
        is_valid: true,
        created_at: new Date().toISOString() // Update timestamp when activated
      })
      .eq('id', tacRecord.id);

    if (updateError) {
      return {
        success: false,
        error: 'Failed to activate TAC code'
      };
    }

    return {
      success: true,
      code: tacRecord.code
    };
  } catch (error) {
    console.error('❌ Error confirming TAC payment:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to confirm payment'
    };
  }
};

// Create manual TAC activation (for admin use)
export const createManualTACActivation = async (
  userId: string,
  paymentReference: string,
  adminNotes?: string
): Promise<TACConfirmationResponse> => {
  try {
    const tacCode = generateTACCode();
    
    const { data, error } = await supabase
      .from('tac_codes')
      .insert([{
        user_id: userId,
        code: tacCode,
        is_valid: true,
        payment_reference: paymentReference,
        amount_paid: 1400000, // ₦14,000 in kobo
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating manual TAC:', error);
      return {
        success: false,
        error: 'Failed to create TAC activation'
      };
    }

    return {
      success: true,
      code: data.code
    };
  } catch (error) {
    console.error('Error creating manual TAC activation:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create TAC activation'
    };
  }
};

// Check if user has valid TAC
export const checkUserTAC = async (userId: string): Promise<{ hasValidTAC: boolean; tacCode?: string }> => {
  try {
    const { data, error } = await supabase
      .from('tac_codes')
      .select('code, is_valid')
      .eq('user_id', userId)
      .eq('is_valid', true)
      .maybeSingle();

    if (error) {
      console.error('Error checking TAC:', error);
      return { hasValidTAC: false };
    }

    return {
      hasValidTAC: !!data,
      tacCode: data?.code
    };
  } catch (error) {
    console.error('Error checking TAC:', error);
    return { hasValidTAC: false };
  }
};

// Verify TAC code (for admin use)
export const verifyTACCode = async (code: string) => {
  try {
    const { data, error } = await supabase
      .from('tac_codes')
      .select(`
        *,
        profiles!inner(name, email)
      `)
      .eq('code', code)
      .maybeSingle();

    if (error) {
      console.error('Error verifying TAC code:', error);
      return { isValid: false, error: error.message };
    }

    return {
      isValid: !!data,
      tacData: data
    };
  } catch (error) {
    console.error('Error verifying TAC code:', error);
    return { isValid: false, error: 'Failed to verify TAC code' };
  }
};

// Get random account for user payment
export const getRandomPaymentAccount = (userId: string) => {
  const accounts = [
    {
      accountNumber: '6306034687',
      accountName: 'Ogugua Goodness',
      bankName: 'Moniepoint',
      color: 'bg-blue-500'
    },
    {
      accountNumber: '2876206474',
      accountName: 'Ogugua Goodness',
      bankName: 'Paga',
      color: 'bg-green-500'
    },
    {
      accountNumber: '9006780986',
      accountName: 'Ogugua Goodness',
      bankName: 'Guaranty Trust Bank',
      color: 'bg-orange-500'
    },
    {
      accountNumber: '9151655581',
      accountName: 'Onuigbo Elizabeth Mmadudi',
      bankName: 'Opay',
      color: 'bg-purple-500'
    }
  ];

  // Use user ID to create a consistent but random selection
  const userHash = userId.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  const index = Math.abs(userHash) % accounts.length;
  return accounts[index];
};