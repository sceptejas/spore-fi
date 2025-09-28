import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { LENDING_CONTRACT_ADDRESS, LENDING_CONTRACT_ABI, RiskTier } from '@/config/lending';
import { useToast } from '@/hooks/use-toast';

export interface LoanDetails {
  collateral: string;
  loanAmount: string;
  interestRate: string;
  maturityTime: string;
  riskTier: RiskTier;
  loanToken: string;
  active: boolean;
}

export const useLending = (provider: ethers.BrowserProvider | null, account: string) => {
  const [lendingContract, setLendingContract] = useState<ethers.Contract | null>(null);
  const [loanDetails, setLoanDetails] = useState<LoanDetails | null>(null);
  const [borrowLimits, setBorrowLimits] = useState<string[]>([]);
  const [interestRates, setInterestRates] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (provider && account) {
      const initContract = async () => {
        try {
          const signer = await provider.getSigner();
          const contract = new ethers.Contract(LENDING_CONTRACT_ADDRESS, LENDING_CONTRACT_ABI, signer);
          setLendingContract(contract);
          
          // Load contract parameters
          const limits = await Promise.all([
            contract.borrowLimits(0),
            contract.borrowLimits(1),
            contract.borrowLimits(2)
          ]);
          
          const rates = await Promise.all([
            contract.interestRates(0),
            contract.interestRates(1),
            contract.interestRates(2)
          ]);
          
          setBorrowLimits(limits.map(l => l.toString()));
          setInterestRates(rates.map(r => (Number(r) / 100).toString()));
          
          // Load user loan details
          await loadLoanDetails(contract, account);
        } catch (error) {
          console.error('Failed to initialize lending contract:', error);
        }
      };
      
      initContract();
    }
  }, [provider, account]);

  const loadLoanDetails = async (contractToUse?: ethers.Contract, userAddress?: string) => {
    try {
      const contract = contractToUse || lendingContract;
      const address = userAddress || account;
      
      if (!contract || !address) return;

      const details = await contract.getLoanDetails(address);
      
      setLoanDetails({
        collateral: ethers.formatEther(details[0]),
        loanAmount: ethers.formatEther(details[1]),
        interestRate: (Number(details[2]) / 100).toString(),
        maturityTime: details[3].toString(),
        riskTier: details[4],
        loanToken: details[5],
        active: details[6]
      });
    } catch (error) {
      console.error('Failed to load loan details:', error);
    }
  };

  const depositAndBorrow = async (collateralAmount: string, riskTier: RiskTier, loanToken: string) => {
    if (!lendingContract) return;

    try {
      const amountWei = ethers.parseEther(collateralAmount);
      const tx = await lendingContract.depositAndBorrow(amountWei, riskTier, loanToken);
      
      toast({
        title: "Transaction submitted",
        description: "Processing loan request...",
      });

      await tx.wait();
      
      toast({
        title: "Loan successful!",
        description: `Successfully borrowed against ${collateralAmount} rBTC collateral`,
      });

      await loadLoanDetails();
    } catch (error: any) {
      console.error('Failed to create loan:', error);
      toast({
        title: "Transaction failed",
        description: error.reason || "Failed to create loan",
        variant: "destructive"
      });
    }
  };

  const repayLoan = async () => {
    if (!lendingContract) return;

    try {
      const tx = await lendingContract.repayLoan();
      
      toast({
        title: "Transaction submitted",
        description: "Repaying loan...",
      });

      await tx.wait();
      
      toast({
        title: "Loan repaid!",
        description: "Successfully repaid your loan",
      });

      await loadLoanDetails();
    } catch (error: any) {
      console.error('Failed to repay loan:', error);
      toast({
        title: "Transaction failed",
        description: error.reason || "Failed to repay loan",
        variant: "destructive"
      });
    }
  };

  return {
    loanDetails,
    borrowLimits,
    interestRates,
    depositAndBorrow,
    repayLoan,
    refreshLoan: loadLoanDetails
  };
};