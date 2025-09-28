import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useContract } from "@/hooks/useContract";
import { Bitcoin, Coins, DollarSign, Banknote, RefreshCw } from "lucide-react";

const tokenIcons = {
  rBTC: Bitcoin,
  PT: Coins,
  YT: Coins,
  PYUSD: DollarSign
};

const tokenColors = {
  rBTC: "text-bitcoin-orange",
  PT: "text-primary", 
  YT: "text-accent",
  PYUSD: "text-blue-400"
};

export const TokenBalances = () => {
  const { balances, isConnected, refreshData } = useContract();

  if (!isConnected) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="gradient-text">Token Balances</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Connect your wallet to view balances
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="gradient-text flex items-center justify-between">
          Token Balances
          <Button
            onClick={refreshData}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(balances).map(([token, balance]) => {
            const Icon = tokenIcons[token as keyof typeof tokenIcons];
            const colorClass = tokenColors[token as keyof typeof tokenColors];
            
            return (
              <div
                key={token}
                className="p-4 rounded-lg bg-secondary/50 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-5 w-5 ${colorClass}`} />
                  <div>
                    <p className="text-sm font-medium">{token}</p>
                    <p className="text-lg font-bold">
                      {parseFloat(balance).toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};