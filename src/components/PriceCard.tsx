import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useContract } from "@/hooks/useContract";
import { TrendingUp, AlertTriangle, DollarSign } from "lucide-react";

export const PriceCard = () => {
  const { contractStats, setPrice, isOwner, isConnected } = useContract();
  const [newPrice, setNewPrice] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSetPrice = async () => {
    if (!newPrice || parseFloat(newPrice) <= 0) return;
    
    setIsUpdating(true);
    try {
      await setPrice(newPrice);
      setNewPrice('');
    } finally {
      setIsUpdating(false);
    }
  };

  const currentPriceNum = parseFloat(contractStats.currentPrice);
  const liquidationThreshold = parseFloat(contractStats.liquidationThreshold);
  const isNearLiquidation = currentPriceNum > 0 && currentPriceNum < liquidationThreshold * 1.1;
  const isBelowLiquidation = currentPriceNum > 0 && currentPriceNum < liquidationThreshold;

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="gradient-text flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          BTC Price Oracle
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Price Display */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <DollarSign className="h-6 w-6 text-bitcoin-orange" />
            <span className="text-3xl font-bold">
              {currentPriceNum > 0 ? currentPriceNum.toLocaleString() : '---'}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">Current BTC Price (USD)</p>
          
          {/* Price Status */}
          {currentPriceNum > 0 && (
            <div className="mt-3">
              {isBelowLiquidation ? (
                <Badge variant="destructive" className="animate-pulse">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Liquidation Active
                </Badge>
              ) : isNearLiquidation ? (
                <Badge variant="outline" className="border-warning text-warning">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Near Liquidation
                </Badge>
              ) : (
                <Badge variant="outline" className="border-success text-success">
                  Above Threshold
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Liquidation Threshold Info */}
        <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Liquidation Threshold:</span>
            <span className="font-medium">${liquidationThreshold.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Total Stakers:</span>
            <span className="font-medium">{contractStats.totalStakers}</span>
          </div>
        </div>

        {/* Owner Price Controls */}
        {isConnected && isOwner && (
          <>
            <Separator />
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <h3 className="font-medium">Owner Controls</h3>
              </div>
              
              <div>
                <Label htmlFor="new-price">Set New Price (USD)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="new-price"
                    type="number"
                    placeholder="85000"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleSetPrice}
                    disabled={
                      !newPrice || 
                      parseFloat(newPrice) <= 0 ||
                      isUpdating
                    }
                    variant="outline"
                  >
                    {isUpdating ? "Updating..." : "Update"}
                  </Button>
                </div>
              </div>

              <div className="text-xs text-muted-foreground space-y-1">
                <p>• Prices below ${liquidationThreshold.toLocaleString()} trigger auto-liquidation</p>
                <p>• All staked collateral converts to PayPal USD</p>
                <p>• Use this to simulate market conditions</p>
              </div>
            </div>
          </>
        )}

        {/* Non-owner message */}
        {isConnected && !isOwner && (
          <div className="text-center text-sm text-muted-foreground">
            Only the contract owner can update the BTC price
          </div>
        )}
      </CardContent>
    </Card>
  );
};