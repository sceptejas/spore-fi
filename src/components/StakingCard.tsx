import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useContract } from "@/hooks/useContract";
import { Coins, ArrowUpDown, TrendingUp, Calculator, Zap } from "lucide-react";

export const StakingCard = () => {
  const { balances, stakeInfo, stake, unstake, isConnected } = useContract();
  const [stakeAmount, setStakeAmount] = useState('');
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);

  const handleStake = async () => {
    if (!stakeAmount || parseFloat(stakeAmount) <= 0) return;
    
    setIsStaking(true);
    try {
      await stake(stakeAmount);
      setStakeAmount('');
    } finally {
      setIsStaking(false);
    }
  };

  const handleUnstake = async () => {
    setIsUnstaking(true);
    try {
      await unstake();
    } finally {
      setIsUnstaking(false);
    }
  };

  const maxStakeAmount = parseFloat(balances.rBTC);
  const hasActiveStake = stakeInfo.active;
  
  // Mock APY data - in real app this would come from contract/API
  const currentAPY = 8.5;
  const ptAPY = 5.2;
  const ytAPY = 3.3;
  
  // Calculate potential daily yield
  const calculateDailyYield = (amount: string) => {
    const amt = parseFloat(amount) || 0;
    return (amt * currentAPY / 365 / 100).toFixed(6);
  };

  if (!isConnected) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="gradient-text flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Staking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Connect your wallet to start staking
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
            <TrendingUp className="h-5 w-5" />
            rBTC Staking
          </div>
          <Badge variant="secondary" className="bg-primary/20 text-primary">
            {currentAPY}% APY
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Stake Info */}
        {hasActiveStake && (
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
            <h3 className="font-medium mb-3 text-primary">Active Stake</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Staked rBTC</p>
                <p className="font-bold">{parseFloat(stakeInfo.amount).toFixed(4)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">PT Tokens</p>
                <p className="font-bold">{parseFloat(stakeInfo.ptAmount).toFixed(4)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">YT Tokens</p>
                <p className="font-bold">{parseFloat(stakeInfo.ytAmount).toFixed(4)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Staking Form */}
        {!hasActiveStake && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="stake-amount">Stake Amount (rBTC)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="stake-amount"
                  type="number"
                  placeholder="0.0"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStakeAmount(maxStakeAmount.toString())}
                  disabled={maxStakeAmount <= 0}
                >
                  MAX
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Available: {maxStakeAmount.toFixed(4)} rBTC
              </p>
            </div>

            {/* Yield Information */}
            <div className="p-3 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Expected Yields</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">PT Yield</p>
                  <p className="font-bold text-primary">{ptAPY}% APY</p>
                </div>
                <div>
                  <p className="text-muted-foreground">YT Yield</p>
                  <p className="font-bold text-accent">{ytAPY}% APY</p>
                </div>
              </div>
            </div>

            {/* Stake Preview */}
            {stakeAmount && parseFloat(stakeAmount) > 0 && (
              <div className="p-3 rounded-lg bg-secondary/50 space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Staking Preview</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>You will receive:</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-primary" />
                      <span>{stakeAmount} PT</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-accent" />
                      <span>{stakeAmount} YT</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border/50">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Daily yield:</span>
                      <span className="text-success font-medium">
                        {calculateDailyYield(stakeAmount)} rBTC
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <Button
              onClick={handleStake}
              disabled={
                !stakeAmount || 
                parseFloat(stakeAmount) <= 0 || 
                parseFloat(stakeAmount) > maxStakeAmount ||
                isStaking
              }
              className="w-full"
            >
              {isStaking ? "Staking..." : "Stake rBTC"}
            </Button>
          </div>
        )}

        {/* Unstaking */}
        {hasActiveStake && (
          <>
            <Separator />
            <div className="space-y-4">
              <h3 className="font-medium">Unstake Tokens</h3>
              <p className="text-sm text-muted-foreground">
                Unstaking will return your {parseFloat(stakeInfo.amount).toFixed(4)} rBTC
              </p>
              <Button
                onClick={handleUnstake}
                disabled={isUnstaking}
                variant="outline"
                className="w-full"
              >
                {isUnstaking ? "Unstaking..." : "Unstake All"}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};