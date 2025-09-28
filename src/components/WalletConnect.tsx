import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet, LogOut, Copy, ExternalLink } from "lucide-react";
import { useContract } from "@/hooks/useContract";
import { useToast } from "@/hooks/use-toast";

export const WalletConnect = () => {
  const { isConnected, isConnecting, account, connectWallet, disconnectWallet } = useContract();
  const { toast } = useToast();

  const copyAddress = async () => {
    if (account) {
      await navigator.clipboard.writeText(account);
      toast({
        title: "Address copied",
        description: "Wallet address copied to clipboard",
      });
    }
  };

  const openExplorer = () => {
    if (account) {
      window.open(`https://explorer.testnet.rsk.co/address/${account}`, '_blank');
    }
  };

  if (!isConnected) {
    return (
      <Button 
        onClick={connectWallet} 
        variant="outline" 
        className="gap-2" 
        disabled={isConnecting}
      >
        <Wallet className="h-4 w-4" />
        {isConnecting ? "Connecting..." : "Connect Wallet"}
      </Button>
    );
  }

  return (
    <Card className="glass-card p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <div>
            <p className="text-sm font-medium">Connected</p>
            <p className="text-xs text-muted-foreground">
              {account.slice(0, 6)}...{account.slice(-4)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            onClick={copyAddress}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <Copy className="h-3 w-3" />
          </Button>
          
          <Button
            onClick={openExplorer}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <ExternalLink className="h-3 w-3" />
          </Button>
          
          <Button
            onClick={disconnectWallet}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
          >
            <LogOut className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </Card>
  );
};