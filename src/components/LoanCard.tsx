import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useContract } from "@/hooks/useContract";
import { Banknote, TrendingUp, AlertTriangle, Calculator } from "lucide-react";

export const LoanCard = () => {
  const { stakeInfo, createLoan, isConnected, contractStats, getMaxLoanAmount } = useContract();
  const [loanAmount, setLoanAmount] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [maxLoanValue, setMaxLoanValue] = useState(0);

  const handleCreateLoan = async () => {
    if (!loanAmount || parseFloat(loanAmount) <= 0) return;
    
    setIsCreating(true);
    try {
      await createLoan(loanAmount);
      setLoanAmount('');
      // Refresh max loan amount after creating loan
      await loadMaxLoanAmount();
    } finally {
      setIsCreating(false);
    }
  };

  // Load maximum loan amount from contract
  const loadMaxLoanAmount = async () => {
    if (isConnected) {
      const maxAmount = await getMaxLoanAmount();
      setMaxLoanValue(parseFloat(maxAmount));
    }
  };

  // Load max loan amount when component mounts or stake info changes
  useEffect(() => {
    loadMaxLoanAmount();
  }, [isConnected, stakeInfo.amount, stakeInfo.active]);

  // Use staked amount as collateral
  const stakedCollateral = parseFloat(stakeInfo.amount || "0");
  const btcPrice = contractStats.btcPrice || 65000;
  
  // Display average percentage (75%) for UI purposes
  const displayPercentage = 75; // Average of 70-80%
  
  // Calculate estimated collateral value for display
  const collateralValueUSD = stakedCollateral * btcPrice;

  if (!isConnected) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="gradient-text flex items-center gap-2">
            <Banknote className="h-5 w-5" />
            Create Loan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Connect your wallet to create loans
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="gradient-text flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5" />
            Create Loan
          </div>
          <Badge variant="secondary" className="bg-blue-500/20 text-blue-400">
            {displayPercentage}% Max
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Collateral Information */}
        <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Calculator className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-medium text-blue-400">Your Collateral</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-muted-foreground">Staked rBTC</p>
              <p className="font-bold text-orange-400">{stakedCollateral.toFixed(4)} rBTC</p>
            </div>
            <div>
              <p className="text-muted-foreground">USD Value</p>
              <p className="font-bold text-green-400">${collateralValueUSD.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {stakedCollateral === 0 ? (
          <div className="p-3 rounded-lg bg-orange-500/20 border border-orange-500/30">
            <div className="flex items-center gap-2 text-orange-400">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">No Collateral Staked</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              You need to stake rBTC first to create loans
            </p>
          </div>
        ) : (
          <>
            {/* Loan Amount Input */}
            <div className="space-y-2">
              <Label htmlFor="loanAmount">Loan Amount (PYUSD)</Label>
              <div className="flex gap-2">
                <Input
                  id="loanAmount"
                  type="number"
                  placeholder="0.0"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLoanAmount(maxLoanValue.toString())}
                >
                  MAX
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Max loan: {maxLoanValue.toFixed(2)} PYUSD (75% of collateral value, {collateralValueUSD.toFixed(2)} USD)
              </p>
            </div>

            {/* Loan Preview */}
            {loanAmount && parseFloat(loanAmount) > 0 && (
              <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Loan Preview</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>You will receive:</span>
                    <span className="font-medium text-green-400">{loanAmount} PYUSD</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Collateral used:</span>
                    <span className="font-medium text-orange-400">{stakedCollateral.toFixed(4)} rBTC</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Loan-to-value:</span>
                    <span className="font-medium text-blue-400">75%</span>
                  </div>
                </div>
                
                {parseFloat(loanAmount) > maxLoanValue && (
                  <div className="flex items-center gap-2 p-2 rounded bg-destructive/20 text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="text-xs">Exceeds maximum loan amount</span>
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={handleCreateLoan}
              disabled={
                !loanAmount || 
                parseFloat(loanAmount) <= 0 || 
                parseFloat(loanAmount) > maxLoanValue ||
                isCreating
              }
              className="w-full"
            >
              {isCreating ? "Creating Loan..." : "Create Loan"}
            </Button>
          </>
        )}

        <div className="text-xs text-muted-foreground text-center space-y-1">
          <p>Loans are backed by your staked rBTC collateral</p>
          <p>PayPal USD mainnet: 0x6c3ea9036406852006290770BEdFcAbA0e23A0e8</p>
        </div>
      </CardContent>
    </Card>
  );
};
