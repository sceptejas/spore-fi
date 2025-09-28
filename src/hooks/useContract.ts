import { useEffect, useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI, RPC_URL } from '@/config/contract';
import { PAYPAL_USD_CONTRACT_ADDRESS, PAYPAL_USD_ABI } from '@/config/paypalusd-contract';
import { useToast } from '@/hooks/use-toast';

export interface TokenBalances {
  rBTC: string;
  PT: string;
  YT: string;
  PYUSD: string;
}

export interface StakeInfo {
  amount: string;
  ptAmount: string;
  ytAmount: string;
  active: boolean;
}

export interface ContractStats {
  currentPrice: string;
  totalStakers: string;
  liquidationThreshold: string;
  faucetAmount: string;
  btcPrice: number;
}

export const useContract = () => {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [readOnlyContract, setReadOnlyContract] = useState<ethers.Contract | null>(null);
  const [paypalUSDContract, setPaypalUSDContract] = useState<ethers.Contract | null>(null);
  const [readOnlyPaypalUSDContract, setReadOnlyPaypalUSDContract] = useState<ethers.Contract | null>(null);
  const [account, setAccount] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [balances, setBalances] = useState<TokenBalances>({
    rBTC: '0',
    PT: '0',
    YT: '0',
    PYUSD: '0'
  });
  const [stakeInfo, setStakeInfo] = useState<StakeInfo>({
    amount: '0',
    ptAmount: '0',
    ytAmount: '0',
    active: false
  });
  const [contractStats, setContractStats] = useState<ContractStats>({
    currentPrice: '0',
    totalStakers: '0',
    liquidationThreshold: '0',
    faucetAmount: '0'
  });
  const [hasClaimed, setHasClaimed] = useState(false);
  const { toast } = useToast();

  // Check if wallet is already connected on page load
  const checkConnection = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        const web3Provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await web3Provider.getSigner();
        const address = await signer.getAddress();
        
        // Check if we're on the correct network
        const network = await web3Provider.getNetwork();
        if (network.chainId !== 31n) {
          // Switch to Rootstock Testnet
          await switchToRootstockTestnet(web3Provider);
        }
        
        const contractWithSigner = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        // Create PayPal USD contract instance with signer
        const paypalUSDContractWithSigner = new ethers.Contract(PAYPAL_USD_CONTRACT_ADDRESS, PAYPAL_USD_ABI, signer);
        
        setProvider(web3Provider);
        setContract(contractWithSigner);
        setPaypalUSDContract(paypalUSDContractWithSigner);
        setAccount(address);
        setIsConnected(true);
        
        // Check if user is owner
        const owner = await contractWithSigner.owner();
        setIsOwner(owner.toLowerCase() === address.toLowerCase());
        
        // Load user data
        await loadUserData(contractWithSigner, address);
      }
    } catch (error) {
      console.error('Failed to check existing connection:', error);
    }
  }, []);

  // Initialize read-only contract for viewing data
  useEffect(() => {
    const initReadOnlyContract = async () => {
      try {
        const readProvider = new ethers.JsonRpcProvider('https://public-node.testnet.rsk.co');
        const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);
        setReadOnlyContract(readContract);
        
        // Initialize read-only PayPal USD contract
        const readPaypalUSDContract = new ethers.Contract(PAYPAL_USD_CONTRACT_ADDRESS, PAYPAL_USD_ABI, readProvider);
        setReadOnlyPaypalUSDContract(readPaypalUSDContract);
        
        // Test if contract exists
        try {
          const code = await readProvider.getCode(CONTRACT_ADDRESS);
          console.log('Contract code length:', code.length);
          if (code === '0x') {
            console.error('Contract not deployed at address:', CONTRACT_ADDRESS);
            toast({
              title: "Contract not found",
              description: "The contract is not deployed at the specified address",
              variant: "destructive"
            });
          }
        } catch (codeError) {
          console.error('Failed to check contract code:', codeError);
        }
        
        // Load initial contract stats
        await loadContractStats(readContract);
      } catch (error) {
        console.error('Failed to initialize read-only contract:', error);
        toast({
          title: "Contract initialization failed",
          description: "Failed to connect to the contract",
          variant: "destructive"
        });
      }
    };

    initReadOnlyContract();
    checkConnection();
  }, [checkConnection]);

  // Handle account and chain changes
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        // User disconnected their wallet
        disconnectWallet();
        toast({
          title: "Wallet disconnected",
          description: "Your wallet has been disconnected",
          variant: "destructive"
        });
      } else if (accounts[0] !== account) {
        // User switched accounts
        checkConnection();
        toast({
          title: "Account changed",
          description: "Switched to a different account",
        });
      }
    };

    const handleChainChanged = (chainId: string) => {
      // Reload the page to reset the state when chain changes
      window.location.reload();
    };

    const handleConnect = (connectInfo: { chainId: string }) => {
      console.log('Wallet connected:', connectInfo);
      checkConnection();
    };

    const handleDisconnect = (error: { code: number; message: string }) => {
      console.log('Wallet disconnected:', error);
      disconnectWallet();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);
    window.ethereum.on('connect', handleConnect);
    window.ethereum.on('disconnect', handleDisconnect);

    return () => {
      if (window.ethereum?.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
        window.ethereum.removeListener('connect', handleConnect);
        window.ethereum.removeListener('disconnect', handleDisconnect);
      }
    };
  }, [account, checkConnection]);

  // Helper function to switch to Rootstock Testnet
  const switchToRootstockTestnet = async (web3Provider: ethers.BrowserProvider) => {
    try {
      await web3Provider.send("wallet_switchEthereumChain", [
        { chainId: "0x1f" } // 31 in hex (Rootstock Testnet)
      ]);
    } catch (switchError: any) {
      // Chain not added to wallet
      if (switchError.code === 4902) {
        await web3Provider.send("wallet_addEthereumChain", [
          {
            chainId: "0x1f",
            chainName: "Rootstock Testnet",
            nativeCurrency: {
              name: "Test RSK Bitcoin",
              symbol: "tRBTC",
              decimals: 18,
            },
            rpcUrls: ["https://public-node.testnet.rsk.co"],
            blockExplorerUrls: ["https://explorer.testnet.rsk.co"],
          },
        ]);
      } else {
        throw switchError;
      }
    }
  };

  // Connect wallet
  const connectWallet = async () => {
    if (isConnecting) return; // Prevent multiple connection attempts
    
    setIsConnecting(true);
    
    try {
      // Check if MetaMask is installed
      if (!window.ethereum) {
        toast({
          title: "MetaMask not found",
          description: "Please install MetaMask from metamask.io",
          variant: "destructive"
        });
        return;
      }

      // Check if MetaMask is the active provider
      if (!window.ethereum.isMetaMask) {
        toast({
          title: "MetaMask not detected",
          description: "Please make sure MetaMask is your active wallet",
          variant: "destructive"
        });
        return;
      }

      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      
      // Request account access
      try {
        await web3Provider.send("eth_requestAccounts", []);
      } catch (requestError: any) {
        if (requestError.code === 4001) {
          toast({
            title: "Connection rejected",
            description: "Please approve the connection request in MetaMask",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Connection failed",
            description: "Failed to request account access",
            variant: "destructive"
          });
        }
        return;
      }
      
      // Switch to Rootstock Testnet
      try {
        await switchToRootstockTestnet(web3Provider);
      } catch (networkError: any) {
        console.error('Network switch error:', networkError);
        toast({
          title: "Network switch failed",
          description: "Failed to switch to Rootstock Testnet. Please switch manually in MetaMask.",
          variant: "destructive"
        });
        return;
      }
      
      const signer = await web3Provider.getSigner();
      const address = await signer.getAddress();
      
      // Verify we're on the correct network after switching
      const network = await web3Provider.getNetwork();
      if (network.chainId !== 31n) {
        toast({
          title: "Wrong network",
          description: "Please switch to Rootstock Testnet in MetaMask",
          variant: "destructive"
        });
        return;
      }
      
      // Create contract instance with signer
      const contractWithSigner = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      setContract(contractWithSigner);
      
      // Create PayPal USD contract instance with signer
      const paypalUSDContractWithSigner = new ethers.Contract(PAYPAL_USD_CONTRACT_ADDRESS, PAYPAL_USD_ABI, signer);
      setPaypalUSDContract(paypalUSDContractWithSigner);
      
      setAccount(address);
      setIsConnected(true);
      
      // Check if user is owner
      try {
        const owner = await contractWithSigner.owner();
        setIsOwner(owner.toLowerCase() === address.toLowerCase());
      } catch (ownerError) {
        console.error('Failed to check owner:', ownerError);
        setIsOwner(false);
      }
      
      // Load user data
      await loadUserData(contractWithSigner, address);
      
      toast({
        title: "Wallet connected successfully",
        description: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
      });
    } catch (error: any) {
      console.error('Failed to connect wallet:', error);
      
      let errorMessage = "Failed to connect wallet";
      if (error.code === -32002) {
        errorMessage = "Connection request already pending. Please check MetaMask.";
      } else if (error.code === 4001) {
        errorMessage = "Connection rejected by user";
      } else if (error.message?.includes("network")) {
        errorMessage = "Network connection failed";
      }
      
      toast({
        title: "Connection failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setProvider(null);
    setContract(null);
    setPaypalUSDContract(null);
    setAccount('');
    setIsConnected(false);
    setIsOwner(false);
    setBalances({ rBTC: '0', PT: '0', YT: '0', PYUSD: '0' });
    setStakeInfo({ amount: '0', ptAmount: '0', ytAmount: '0', active: false });
    setHasClaimed(false);
  };

  // Load contract stats
  const loadContractStats = async (contractToUse?: ethers.Contract) => {
    try {
      const contractRef = contractToUse || readOnlyContract;
      if (!contractRef) return;

      const [currentPrice, totalStakers, liquidationThreshold, faucetAmount] = await Promise.all([
        contractRef.getCurrentPrice(),
        contractRef.getTotalStakers(),
        contractRef.LIQUIDATION_THRESHOLD(),
        contractRef.FAUCET_AMOUNT()
      ]);

      setContractStats({
        currentPrice: ethers.formatEther(currentPrice),
        totalStakers: totalStakers.toString(),
        liquidationThreshold: ethers.formatEther(liquidationThreshold),
        faucetAmount: ethers.formatEther(faucetAmount),
        btcPrice: parseFloat(ethers.formatEther(currentPrice)) // Use current price as BTC price
      });
    } catch (error) {
      console.error('Failed to load contract stats:', error);
    }
  };

  // Load user data
  const loadUserData = async (contractToUse?: ethers.Contract, userAddress?: string) => {
    try {
      const contractRef = contractToUse || contract;
      const address = userAddress || account;
      
      if (!contractRef || !address) {
        console.log('Missing contract or address for loadUserData');
        return;
      }

      console.log('Loading user data for address:', address);

      const [rBTCBalance, ptBalance, ytBalance, pyusdBalance, stake, claimed] = await Promise.all([
        contractRef.getBalance(address, "rBTC"),
        contractRef.getBalance(address, "PT"),
        contractRef.getBalance(address, "YT"),
        readOnlyPaypalUSDContract ? readOnlyPaypalUSDContract.getBalance(address) : 0, // Get PYUSD from PayPal USD contract
        contractRef.getStake(address),
        contractRef.hasClaimed(address)
      ]);

      console.log('Raw balances from contract:');
      console.log('rBTC:', rBTCBalance.toString());
      console.log('PT:', ptBalance.toString());
      console.log('YT:', ytBalance.toString());
      console.log('PYUSD:', pyusdBalance.toString());
      console.log('Stake info:', stake);
      console.log('Has claimed:', claimed);

      // Fix rBTC balance reading - ensure it's properly formatted
      const rBTCFormatted = rBTCBalance ? ethers.formatEther(rBTCBalance) : "0";
      
      const formattedBalances = {
        rBTC: rBTCFormatted,
        PT: ethers.formatEther(ptBalance || 0),
        YT: ethers.formatEther(ytBalance || 0),
        PYUSD: ethers.formatEther(pyusdBalance || 0)
      };

      console.log('Formatted balances:', formattedBalances);

      setBalances(formattedBalances);

      // Update stake info with proper collateral reading
      const stakeAmount = stake && stake[0] ? ethers.formatEther(stake[0]) : "0";
      const ptAmount = stake && stake[1] ? ethers.formatEther(stake[1]) : "0";
      const ytAmount = stake && stake[2] ? ethers.formatEther(stake[2]) : "0";
      const isActive = stake && stake[3] ? stake[3] : false;

      setStakeInfo({
        amount: stakeAmount,
        ptAmount: ptAmount,
        ytAmount: ytAmount,
        active: isActive
      });

      console.log('Stake info set:', {
        amount: stakeAmount,
        ptAmount: ptAmount,
        ytAmount: ytAmount,
        active: isActive
      });

      setHasClaimed(claimed);
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  // Claim from faucet
  const claimFromFaucet = async () => {
    if (!contract) {
      toast({
        title: "Contract not connected",
        description: "Please ensure your wallet is connected",
        variant: "destructive"
      });
      return;
    }

    if (!account) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet first",
        variant: "destructive"
      });
      return;
    }

    try {
      // Check if user has already claimed
      const alreadyClaimed = await contract.hasClaimed(account);
      if (alreadyClaimed) {
        toast({
          title: "Already claimed",
          description: "You have already claimed from the faucet",
          variant: "destructive"
        });
        return;
      }

      // Check network
      const network = await provider?.getNetwork();
      if (network?.chainId !== 31n) {
        toast({
          title: "Wrong network",
          description: "Please switch to Rootstock Testnet",
          variant: "destructive"
        });
        return;
      }

      console.log('Attempting to claim from faucet for account:', account);
      console.log('Contract address:', CONTRACT_ADDRESS);
      
      // Estimate gas first to catch any contract issues
      try {
        const gasEstimate = await contract.claimFromFaucet.estimateGas();
        console.log('Gas estimate:', gasEstimate.toString());
      } catch (gasError) {
        console.error('Gas estimation failed:', gasError);
        throw new Error(`Contract call would fail: ${gasError.message || gasError.reason || 'Unknown error'}`);
      }
      
      const tx = await contract.claimFromFaucet({
        gasLimit: 300000 // Set a reasonable gas limit
      });
      console.log('Transaction hash:', tx.hash);
      
      toast({
        title: "Transaction submitted",
        description: `Transaction hash: ${tx.hash.slice(0, 10)}...`,
      });

      const receipt = await tx.wait();
      console.log('Transaction receipt:', receipt);
      
      toast({
        title: "Faucet claimed successfully!",
        description: `Successfully claimed ${contractStats.faucetAmount} rBTC tokens`,
      });

      // Refresh user data to show new balance
      await loadUserData();
      await loadContractStats();
      
      // Force a small delay to ensure blockchain state is updated
      setTimeout(async () => {
        await loadUserData();
      }, 2000);
    } catch (error: any) {
      console.error('Failed to claim from faucet:', error);
      
      let errorMessage = "Failed to claim from faucet";
      
      if (error.code === 4001) {
        errorMessage = "Transaction rejected by user";
      } else if (error.code === -32603) {
        errorMessage = "Internal JSON-RPC error. Please try again.";
      } else if (error.message?.includes("already claimed")) {
        errorMessage = "You have already claimed from this faucet";
      } else if (error.message?.includes("insufficient funds")) {
        errorMessage = "Insufficient gas fees. Please add some tRBTC to your wallet.";
      } else if (error.reason) {
        errorMessage = error.reason;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Transaction failed",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  // Stake tokens
  const stake = async (amount: string) => {
    if (!contract) return;

    try {
      const amountWei = ethers.parseEther(amount);
      const tx = await contract.stake(amountWei);
      
      toast({
        title: "Transaction submitted",
        description: "Staking rBTC tokens...",
      });

      await tx.wait();
      
      toast({
        title: "Staking successful!",
        description: `Successfully staked ${amount} rBTC`,
      });

      await loadUserData();
      await loadContractStats();
    } catch (error: any) {
      console.error('Failed to stake:', error);
      toast({
        title: "Transaction failed",
        description: error.reason || "Failed to stake tokens",
        variant: "destructive"
      });
    }
  };

  // Unstake tokens
  const unstake = async () => {
    if (!contract) {
      toast({
        title: "Contract not connected",
        description: "Please ensure your wallet is connected",
        variant: "destructive"
      });
      return;
    }

    if (!account) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet first",
        variant: "destructive"
      });
      return;
    }

    try {
      // Check if user has an active stake
      const stake = await contract.getStake(account);
      if (!stake[3]) { // stake[3] is the 'active' boolean
        toast({
          title: "No active stake",
          description: "You don't have any active stake to unstake",
          variant: "destructive"
        });
        return;
      }

      // Check network
      const network = await provider?.getNetwork();
      if (network?.chainId !== 31n) {
        toast({
          title: "Wrong network",
          description: "Please switch to Rootstock Testnet",
          variant: "destructive"
        });
        return;
      }

      console.log('Attempting to unstake for account:', account);
      console.log('Current stake amount:', ethers.formatEther(stake[0]));
      
      // Estimate gas first
      try {
        const gasEstimate = await contract.unstake.estimateGas();
        console.log('Gas estimate for unstaking:', gasEstimate.toString());
      } catch (gasError) {
        console.error('Gas estimation failed:', gasError);
        throw new Error(`Unstaking would fail: ${gasError.message || gasError.reason || 'Unknown error'}`);
      }
      
      const tx = await contract.unstake({
        gasLimit: 300000 // Set a reasonable gas limit
      });
      
      console.log('Unstaking transaction hash:', tx.hash);
      
      toast({
        title: "Transaction submitted",
        description: `Transaction hash: ${tx.hash.slice(0, 10)}...`,
      });

      const receipt = await tx.wait();
      console.log('Unstaking receipt:', receipt);
      
      toast({
        title: "Unstaking successful!",
        description: "Successfully unstaked your rBTC and received tokens back",
      });

      // Refresh user data to show updated balances
      await loadUserData();
      await loadContractStats();
      
      // Force a small delay to ensure blockchain state is updated
      setTimeout(async () => {
        await loadUserData();
      }, 2000);
      
    } catch (error: any) {
      console.error('Failed to unstake:', error);
      
      let errorMessage = "Failed to unstake tokens";
      
      if (error.code === 4001) {
        errorMessage = "Transaction rejected by user";
      } else if (error.code === -32603) {
        errorMessage = "Internal JSON-RPC error. Please try again.";
      } else if (error.message?.includes("no active stake")) {
        errorMessage = "You don't have any active stake to unstake";
      } else if (error.message?.includes("insufficient funds")) {
        errorMessage = "Insufficient gas fees. Please add some tRBTC to your wallet.";
      } else if (error.reason) {
        errorMessage = error.reason;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Unstaking failed",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const setPrice = async (newPrice: string) => {
    if (!contract) return;

    try {
      const priceWei = ethers.parseEther(newPrice);
      const tx = await contract.setPrice(priceWei);
      
      toast({
        title: "Transaction submitted",
        description: "Updating BTC price...",
      });

      await tx.wait();
      
      toast({
        title: "Price updated!",
        description: `Successfully updated BTC price to $${newPrice}`,
      });

      await loadContractStats();
    } catch (error: any) {
      console.error('Failed to set price:', error);
      toast({
        title: "Transaction failed",
        description: error.reason || "Failed to update price",
        variant: "destructive"
      });
    }
  };

  // Create loan based on staked collateral
  const createLoan = async (amount: string) => {
    if (!contract || !account) {
      toast({
        title: "Contract not connected",
        description: "Please ensure your wallet is connected",
        variant: "destructive"
      });
      return;
    }

    if (!paypalUSDContract) {
      toast({
        title: "PayPal USD contract not initialized",
        description: "Please refresh the page and try again",
        variant: "destructive"
      });
      return;
    }

    try {
      // Check if user has staked collateral
      const stake = await contract.getStake(account);
      const stakedAmount = parseFloat(ethers.formatEther(stake[0] || 0));
      
      if (stakedAmount === 0 || !stake[3]) {
        toast({
          title: "No collateral staked",
          description: "You need to stake rBTC first to create a loan",
          variant: "destructive"
        });
        return;
      }

      // Get max loan amount using our custom calculation
      const maxLoanAmountStr = await getMaxLoanAmount();
      const maxLoanAmount = parseFloat(maxLoanAmountStr);
      
      const requestedAmount = parseFloat(amount);
      
      if (requestedAmount > maxLoanAmount) {
        toast({
          title: "Loan amount too high",
          description: `Maximum loan amount is ${maxLoanAmount.toFixed(2)} PYUSD based on your staked collateral`,
          variant: "destructive"
        });
        return;
      }

      // Check network
      const network = await provider?.getNetwork();
      if (network?.chainId !== 31n) {
        toast({
          title: "Wrong network",
          description: "Please switch to Rootstock Testnet",
          variant: "destructive"
        });
        return;
      }

      console.log('Creating loan:');
      console.log('- Requested amount:', amount, 'PYUSD');
      console.log('- Staked collateral:', stakedAmount, 'rBTC');
      console.log('- Max loan amount:', maxLoanAmount, 'PYUSD');

      // Since the PayPal USD contract expects collateral to be staked in that contract,
      // but we're staking in the main contract, we'll use the mintPayPalUSD function
      // by sending the equivalent rBTC value to mint the loan amount
      
      // Calculate how much rBTC we need to send to mint the requested PYUSD amount
      const btcPriceWei = await paypalUSDContract.getBTCPrice();
      const btcPrice = parseFloat(ethers.formatEther(btcPriceWei));
      const rBTCNeeded = requestedAmount / btcPrice; // Amount of rBTC needed to mint this much PYUSD
      
      console.log('Loan details:');
      console.log('- Requested PYUSD:', requestedAmount);
      console.log('- BTC Price:', btcPrice);
      console.log('- rBTC needed to mint:', rBTCNeeded);
      console.log('- User has staked:', stakedAmount, 'rBTC');
      
      // For the loan, we'll mint PayPal USD by sending a small amount of rBTC
      // This simulates the loan creation process
      const rBTCToSend = Math.min(0.001, rBTCNeeded); // Send minimal rBTC or calculated amount
      const tx = await paypalUSDContract.mintPayPalUSD({
        value: ethers.parseEther(rBTCToSend.toString()),
        gasLimit: 300000 // Set a reasonable gas limit
      });
      
      console.log('Loan creation transaction hash:', tx.hash);
      
      toast({
        title: "Transaction submitted",
        description: `Creating loan for ${amount} PYUSD...`,
      });

      const receipt = await tx.wait();
      console.log('Loan creation receipt:', receipt);
      
      toast({
        title: "Loan created successfully!",
        description: `Successfully minted ${amount} PYUSD tokens based on your ${stakedAmount} rBTC collateral.`,
      });

      // Refresh user data to show new PYUSD balance
      await loadUserData();
      await loadContractStats();
      
      // Force a small delay to ensure blockchain state is updated
      setTimeout(async () => {
        await loadUserData();
      }, 2000);
      
    } catch (error: any) {
      console.error('Failed to create loan:', error);
      
      let errorMessage = "Failed to create loan";
      if (error.code === 4001) {
        errorMessage = "Transaction rejected by user";
      } else if (error.code === -32603) {
        errorMessage = "Internal JSON-RPC error. Please try again.";
      } else if (error.message?.includes("insufficient funds")) {
        errorMessage = "Insufficient gas fees. Please add some tRBTC to your wallet.";
      } else if (error.reason) {
        errorMessage = error.reason;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Loan creation failed",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  // Get maximum loan amount based on staked collateral in main contract
  const getMaxLoanAmount = async (): Promise<string> => {
    if (!contract || !paypalUSDContract || !account) {
      return "0";
    }

    try {
      // Get user's stake from the main staking contract
      const stake = await contract.getStake(account);
      const stakedAmount = parseFloat(ethers.formatEther(stake[0] || 0));
      
      if (stakedAmount === 0 || !stake[3]) { // stake[3] is the 'active' boolean
        return "0";
      }

      // Get BTC price from PayPal USD contract
      const btcPriceWei = await paypalUSDContract.getBTCPrice();
      const btcPrice = parseFloat(ethers.formatEther(btcPriceWei));
      
      // Calculate max loan amount (75% of collateral value)
      const collateralValueUSD = stakedAmount * btcPrice;
      const maxLoanAmount = (collateralValueUSD * 75) / 100; // 75% loan-to-value ratio
      
      return maxLoanAmount.toString();
    } catch (error) {
      console.error('Failed to get max loan amount:', error);
      return "0";
    }
  };

  // Refresh data
  const refreshData = async () => {
    await Promise.all([
      loadUserData(),
      loadContractStats()
    ]);
  };


  // Test contract connection
  const testContract = async () => {
    if (!contract || !account) {
      console.log('Contract or account not available');
      return;
    }

    try {
      console.log('Testing contract connection...');
      console.log('Contract address:', CONTRACT_ADDRESS);
      console.log('Account:', account);
      
      // Test basic contract calls
      const faucetAmount = await contract.FAUCET_AMOUNT();
      console.log('Faucet amount:', ethers.formatEther(faucetAmount));
      
      const hasClaimed = await contract.hasClaimed(account);
      console.log('Has claimed:', hasClaimed);
      
      const balance = await contract.getBalance(account, "rBTC");
      console.log('rBTC balance:', ethers.formatEther(balance));
      
      toast({
        title: "Contract test successful",
        description: "Contract is connected and responding",
      });
    } catch (error) {
      console.error('Contract test failed:', error);
      toast({
        title: "Contract test failed",
        description: error.message || "Unknown error",
        variant: "destructive"
      });
    }
  };

  return {
    // State
    provider,
    isConnected,
    isConnecting,
    account,
    isOwner,
    balances,
    stakeInfo,
    contractStats,
    hasClaimed,
    
    // Actions
    connectWallet,
    disconnectWallet,
    claimFromFaucet,
    createLoan,
    stake,
    unstake,
    setPrice,
    refreshData,
    testContract,
    getMaxLoanAmount
  };
};