import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useContract } from "@/hooks/useContract";
import { Calculator, TrendingUp, Coins, DollarSign } from "lucide-react";

export const YieldCalculator = () => {
  const { contractStats, isConnected } = useContract();
  const [stakeAmount, setStakeAmount] = useState('1');
  const [timeframe, setTimeframe] = useState('365'); // days
  
  // Mock APY calculation - in a real app, this would come from the contract or API
  const baseAPY = 8.5; // 8.5% APY
  const ptYield = 5.2; // 5.2% from PT tokens
  const ytYield = 3.3; // 3.3% from YT tokens
  
  const calculateYield = () => {
    const amount = parseFloat(stakeAmount) || 0;
    const days = parseFloat(timeframe) || 0;
    
    if (amount <= 0 || days <= 0) {
      return {
        totalYield: 0,
        ptYield: 0,
        ytYield: 0,
        totalValue: amount,
        dailyYield: 0
      };
    }
    
    const dailyRate = baseAPY / 365 / 100;
    const totalYieldAmount = amount * dailyRate * days;
    const ptYieldAmount = amount * (ptYield / 365 / 100) * days;
    const ytYieldAmount = amount * (ytYield / 365 / 100) * days;
    
    return {
      totalYield: totalYieldAmount,
      ptYield: ptYieldAmount,
      ytYield: ytYieldAmount,
      totalValue: amount + totalYieldAmount,
      dailyYield: amount * dailyRate
    };
  };
  
  const yields = calculateYield();
  
  if (!isConnected) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="gradient-text flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Yield Calculator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Connect your wallet to calculate potential yields
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="gradient-text flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Yield Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* APY Display */}
        <div className="text-center p-4 rounded-lg bg-primary/10 border border-primary/20">
          <div className="flex items-center justify-center gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">Current APY</span>
          </div>
          <div className="text-3xl font-bold gradient-text">{baseAPY}%</div>
          <div className="text-xs text-muted-foreground mt-1">
            PT: {ptYield}% + YT: {ytYield}%
          </div>
        </div>

        {/* Input Controls */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="calc-amount">Stake Amount (rBTC)</Label>
            <Input
              id="calc-amount"
              type="number"
              placeholder="1.0"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="calc-timeframe">Time Period (Days)</Label>
            <Input
              id="calc-timeframe"
              type="number"
              placeholder="365"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <Separator />

        {/* Yield Breakdown */}
        <div className="space-y-4">
          <h3 className="font-medium flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Projected Returns
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-2 mb-1">
                <Coins className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">PT Yield</span>
              </div>
              <p className="text-lg font-bold text-primary">
                {yields.ptYield.toFixed(6)} rBTC
              </p>
            </div>
            
            <div className="p-3 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-2 mb-1">
                <Coins className="h-4 w-4 text-accent" />
                <span className="text-sm font-medium">YT Yield</span>
              </div>
              <p className="text-lg font-bold text-accent">
                {yields.ytYield.toFixed(6)} rBTC
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">Total Yield</span>
              <Badge variant="secondary" className="bg-primary/20 text-primary">
                {timeframe} days
              </Badge>
            </div>
            <div className="text-2xl font-bold gradient-text mb-1">
              {yields.totalYield.toFixed(6)} rBTC
            </div>
            <div className="text-sm text-muted-foreground">
              Daily: {yields.dailyYield.toFixed(6)} rBTC
            </div>
          </div>

          <div className="text-center p-3 rounded-lg bg-success/10 border border-success/20">
            <p className="text-sm text-muted-foreground mb-1">Final Balance</p>
            <p className="text-xl font-bold text-success">
              {yields.totalValue.toFixed(6)} rBTC
            </p>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center space-y-1">
          <p>* Yields are projected estimates based on current rates</p>
          <p>* Actual returns may vary based on market conditions</p>
        </div>
      </CardContent>
    </Card>
  );
};
