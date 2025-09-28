import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useContract } from "@/hooks/useContract";
import { Droplets, CheckCircle, Gift, Zap } from "lucide-react";

export const FaucetCard = () => {
  const { claimFromFaucet, hasClaimed, contractStats, isConnected, testContract } = useContract();
  const [isClaiming, setIsClaiming] = useState(false);

  const handleClaim = async () => {
    setIsClaiming(true);
    try {
      await claimFromFaucet();
    } finally {
      setIsClaiming(false);
    }
  };

  if (!isConnected) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="gradient-text flex items-center gap-2">
            <Droplets className="h-5 w-5" />
            rBTC Faucet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Connect your wallet to claim free rBTC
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
            <Gift className="h-5 w-5" />
            Free rBTC Faucet
          </div>
          <Badge variant="secondary" className="bg-success/20 text-success animate-pulse">
            FREE
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center p-4 rounded-lg bg-gradient-to-r from-success/10 to-primary/10 border border-success/20">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-success" />
            <span className="text-sm font-medium text-success">Claim Amount</span>
          </div>
          <p className="text-3xl font-bold gradient-text mb-1">
            {contractStats.faucetAmount} rBTC
          </p>
          <p className="text-xs text-muted-foreground">
            Perfect for testing staking features
          </p>
        </div>

        {hasClaimed ? (
          <div className="flex items-center justify-center gap-2 text-success">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">Already claimed</span>
          </div>
        ) : (
          <Button
            onClick={handleClaim}
            disabled={isClaiming}
          >
            {isClaiming ? "Claiming..." : "Claim Free rBTC"}
          </Button>
        )}

        <div className="text-xs text-muted-foreground text-center space-y-1">
          <p>One-time claim per wallet address</p>
          <p>Use these tokens to test staking functionality</p>
        </div>

        {/* Debug button - remove in production */}
        <Button
          onClick={testContract}
          variant="outline"
          size="sm"
          className="w-full mt-2"
        >
          Test Contract Connection
        </Button>
      </CardContent>
    </Card>
  );
};