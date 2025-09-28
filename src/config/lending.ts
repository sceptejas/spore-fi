export const LENDING_CONTRACT_ADDRESS = "0xb0b86CCeA1A5EF57C7B479691bDb41459f798004";

export const LENDING_CONTRACT_ABI = [
  {
    "inputs": [],
    "name": "MATURITY_PERIOD",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "PAYPAL_USD_ADDRESS",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "TRBTC_ADDRESS",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "USDRIF_ADDRESS",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "borrowLimits",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "collateralAmount",
        "type": "uint256"
      },
      {
        "internalType": "enum SimpleLending.RiskTier",
        "name": "riskTier",
        "type": "uint8"
      },
      {
        "internalType": "address",
        "name": "loanToken",
        "type": "address"
      }
    ],
    "name": "depositAndBorrow",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      }
    ],
    "name": "getLoanDetails",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "collateral",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "loanAmount",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "interestRate",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "maturityTime",
        "type": "uint256"
      },
      {
        "internalType": "enum SimpleLending.RiskTier",
        "name": "riskTier",
        "type": "uint8"
      },
      {
        "internalType": "address",
        "name": "loanToken",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "active",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "interestRates",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "loans",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "collateralAmount",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "loanAmount",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "interestRate",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "maturityTime",
        "type": "uint256"
      },
      {
        "internalType": "enum SimpleLending.RiskTier",
        "name": "riskTier",
        "type": "uint8"
      },
      {
        "internalType": "address",
        "name": "loanToken",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "active",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "repayLoan",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_trbtc",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "_paypalUsd",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "_usdRif",
        "type": "address"
      }
    ],
    "name": "setAddresses",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export enum RiskTier {
  LOW = 0,
  MID = 1,
  HIGH = 2
}

export const RISK_TIER_CONFIG = {
  [RiskTier.LOW]: {
    name: "Low Risk",
    borrowLimit: 30,
    interestRate: 3,
    color: "text-green-500"
  },
  [RiskTier.MID]: {
    name: "Medium Risk", 
    borrowLimit: 65,
    interestRate: 7,
    color: "text-yellow-500"
  },
  [RiskTier.HIGH]: {
    name: "High Risk",
    borrowLimit: 90,
    interestRate: 10,
    color: "text-red-500"
  }
};