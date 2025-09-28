import { WalletConnect } from "./WalletConnect";
import { RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { SidebarTrigger } from "./ui/sidebar";
import { useContract } from "@/hooks/useContract";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { refreshData } = useContract();

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="lg:hidden" />
              <div className="hidden md:flex text-sm text-muted-foreground">
                Rootstock Testnet
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                onClick={refreshData}
                variant="ghost"
                size="sm"
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <WalletConnect />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/50 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">
              <p>rBTC DeFi Protocol on Rootstock Testnet</p>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <a
                href="https://explorer.testnet.rsk.co"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Explorer
              </a>
              <a
                href="https://faucet.rsk.co"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Testnet Faucet
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};