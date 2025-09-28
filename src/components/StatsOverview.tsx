import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useContract } from "@/hooks/useContract";
import { TrendingUp, Users, DollarSign, AlertTriangle } from "lucide-react";

export const StatsOverview = () => {
  const { contractStats } = useContract();
  
  const currentPrice = parseFloat(contractStats.currentPrice);
  const liquidationThreshold = parseFloat(contractStats.liquidationThreshold);
  const isNearLiquidation = currentPrice > 0 && currentPrice < liquidationThreshold * 1.1;

  const stats = [
    {
      title: "BTC Price",
      value: currentPrice > 0 ? `$${currentPrice.toLocaleString()}` : "---",
      icon: TrendingUp,
      color: isNearLiquidation ? "text-warning" : "text-bitcoin-orange",
    },
    {
      title: "Total Stakers",
      value: contractStats.totalStakers,
      icon: Users,
      color: "text-primary",
    },
    {
      title: "Liquidation Threshold",
      value: `$${parseFloat(contractStats.liquidationThreshold).toLocaleString()}`,
      icon: AlertTriangle,
      color: "text-destructive",
    },
    {
      title: "Faucet Amount",
      value: `${contractStats.faucetAmount} rBTC`,
      icon: DollarSign,
      color: "text-accent",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};