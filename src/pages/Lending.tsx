import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useContract } from "@/hooks/useContract";
import { useLending } from "@/hooks/useLending";
import { RiskTier, RISK_TIER_CONFIG } from "@/config/lending";
import { DollarSign, TrendingDown, Clock, AlertTriangle, BarChart3 } from "lucide-react";
import { BitcoinChart } from "@/components/BitcoinChart";

export const Lending = () => {
  const { isConnected, account, provider, balances } = useContract();
  const { loanDetails, depositAndBorrow, repayLoan } = useLending(provider, account);
  
  const [collateralAmount, setCollateralAmount] = useState("");
  const [selectedRiskTier, setSelectedRiskTier] = useState<RiskTier>(RiskTier.LOW);
  const [selectedLoanToken, setSelectedLoanToken] = useState<string>("PYUSD");

  const handleBorrow = async () => {
    if (!collateralAmount) return;
    
    const loanTokenAddress = selectedLoanToken === "PYUSD" 
      ? "0x0000000000000000000000000000000000000000" // Placeholder
      : "0x0000000000000000000000000000000000000000"; // Placeholder
      
    await depositAndBorrow(collateralAmount, selectedRiskTier, loanTokenAddress);
    setCollateralAmount("");
  };

  const calculateMaxBorrow = () => {
    if (!collateralAmount) return "0";
    const amount = parseFloat(collateralAmount);
    const borrowLimit = RISK_TIER_CONFIG[selectedRiskTier].borrowLimit;
    return (amount * borrowLimit / 100).toFixed(4);
  };

  const formatMaturityDate = (timestamp: string) => {
    if (!timestamp || timestamp === "0") return "N/A";
    return new Date(parseInt(timestamp) * 1000).toLocaleDateString();
  };

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <DollarSign className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
          <p className="text-muted-foreground">
            Connect your wallet to access lending features
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold gradient-text">DeFi Lending</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Borrow against your rBTC collateral with flexible risk tiers and competitive rates
        </p>
      </div>

      {/* Bitcoin Chart */}
      <Card className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Bitcoin Price History</h2>
        </div>
        <BitcoinChart />
      </Card>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Lending Interface */}
        <div className="space-y-6">
          <Card className="glass-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <DollarSign className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Create Loan</h2>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="collateral">Collateral Amount (rBTC)</Label>
                <Input
                  id="collateral"
                  type="number"
                  placeholder="0.0"
                  value={collateralAmount}
                  onChange={(e) => setCollateralAmount(e.target.value)}
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Available: {parseFloat(balances.rBTC).toFixed(4)} rBTC
                </p>
              </div>

              <div>
                <Label>Risk Tier</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {Object.entries(RISK_TIER_CONFIG).map(([tier, config]) => (
                    <Button
                      key={tier}
                      variant={selectedRiskTier === parseInt(tier) ? "default" : "outline"}
                      onClick={() => setSelectedRiskTier(parseInt(tier) as RiskTier)}
                      className="h-auto p-3 flex flex-col gap-1"
                    >
                      <span className="font-medium">{config.name}</span>
                      <span className="text-xs">{config.borrowLimit}% LTV</span>
                      <span className="text-xs">{config.interestRate}% APR</span>
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Loan Token</Label>
                <Select value={selectedLoanToken} onValueChange={setSelectedLoanToken}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PYUSD">PayPal USD (PYUSD)</SelectItem>
                    <SelectItem value="USDRIF">USD RIF</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Max Borrow Amount:</span>
                  <span className="font-medium">{calculateMaxBorrow()} {selectedLoanToken}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Interest Rate:</span>
                  <span className="font-medium">{RISK_TIER_CONFIG[selectedRiskTier].interestRate}% APR</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Loan Term:</span>
                  <span className="font-medium">30 days</span>
                </div>
              </div>

              <Button 
                onClick={handleBorrow} 
                className="w-full" 
                disabled={!collateralAmount || parseFloat(collateralAmount) <= 0}
              >
                Create Loan
              </Button>
            </div>
          </Card>

          {/* Risk Information */}
          <Card className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <h3 className="font-semibold">Risk Information</h3>
            </div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p><strong>Low Risk (30% LTV):</strong> Conservative borrowing with 3% APR</p>
              <p><strong>Medium Risk (65% LTV):</strong> Balanced approach with 7% APR</p>
              <p><strong>High Risk (90% LTV):</strong> Maximum leverage with 10% APR</p>
              <p className="text-yellow-600 dark:text-yellow-400">
                <strong>Warning:</strong> Higher LTV ratios increase liquidation risk
              </p>
            </div>
          </Card>
        </div>

        {/* Active Loan */}
        <div className="space-y-6">
          {loanDetails?.active ? (
            <Card className="glass-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <Clock className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">Active Loan</h2>
                <Badge variant="default" className="ml-auto">Active</Badge>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Collateral</p>
                    <p className="text-lg font-semibold">{parseFloat(loanDetails.collateral).toFixed(4)} rBTC</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Borrowed</p>
                    <p className="text-lg font-semibold">{parseFloat(loanDetails.loanAmount).toFixed(4)} USD</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Interest Rate</p>
                    <p className="text-lg font-semibold">{loanDetails.interestRate}% APR</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Maturity Date</p>
                    <p className="text-lg font-semibold">{formatMaturityDate(loanDetails.maturityTime)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Risk Tier</p>
                  <Badge variant="outline" className={RISK_TIER_CONFIG[loanDetails.riskTier].color}>
                    {RISK_TIER_CONFIG[loanDetails.riskTier].name}
                  </Badge>
                </div>

                <Separator />

                <Button 
                  onClick={repayLoan}
                  className="w-full"
                  variant="outline"
                >
                  <TrendingDown className="h-4 w-4 mr-2" />
                  Repay Loan
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="glass-card p-6">
              <div className="text-center py-8">
                <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Active Loans</h3>
                <p className="text-muted-foreground">
                  Create your first loan using rBTC as collateral
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};