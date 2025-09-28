import { StatsOverview } from "@/components/StatsOverview";
import { TokenBalances } from "@/components/TokenBalances";
import { StakingCard } from "@/components/StakingCard";
import { FaucetCard } from "@/components/FaucetCard";
import { LoanCard } from "@/components/LoanCard";
import { PriceCard } from "@/components/PriceCard";
import { YieldCalculator } from "@/components/YieldCalculator";
import { useContract } from "@/hooks/useContract";
import heroBg from "@/assets/bitcoin-hero-bg.jpg";

export const Index = () => {
  const { isConnected } = useContract();

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Hero Section */}
      <div 
        className="relative rounded-2xl overflow-hidden p-8 md:p-12"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(0,0,0,0.7), rgba(0,0,0,0.5)), url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-4">
            rBTC Yield Protocol
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-6">
            Stake rBTC • Earn PT & YT • Automated Liquidation Protection
          </p>
          {!isConnected && (
            <p className="text-lg text-muted-foreground">
              Connect your wallet to get started with decentralized Bitcoin staking
            </p>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      <StatsOverview />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <TokenBalances />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StakingCard />
            <LoanCard />
          </div>
        </div>
        
        {/* Right Column */}
        <div className="space-y-6">
          <FaucetCard />
          <YieldCalculator />
          <PriceCard />
        </div>
      </div>
    </div>
  );
};
