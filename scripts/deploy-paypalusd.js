const { ethers } = require("hardhat");

async function main() {
    console.log("Deploying PayPalUSDMinter contract...");

    // Get the ContractFactory and Signers here.
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);
    console.log("Account balance:", (await deployer.getBalance()).toString());

    // Deploy the contract
    const PayPalUSDMinter = await ethers.getContractFactory("PayPalUSDMinter");
    const paypalUSDMinter = await PayPalUSDMinter.deploy();

    await paypalUSDMinter.deployed();

    console.log("PayPalUSDMinter deployed to:", paypalUSDMinter.address);
    console.log("Transaction hash:", paypalUSDMinter.deployTransaction.hash);

    // Set initial BTC price (example: $65,000)
    const initialBTCPrice = ethers.utils.parseEther("65000");
    console.log("Setting initial BTC price to $65,000...");
    
    const setPriceTx = await paypalUSDMinter.updateBTCPrice(initialBTCPrice);
    await setPriceTx.wait();
    
    console.log("Initial BTC price set successfully!");
    console.log("Contract is ready to use!");
    
    // Display contract info
    console.log("\n=== CONTRACT DEPLOYMENT SUMMARY ===");
    console.log("Contract Address:", paypalUSDMinter.address);
    console.log("Owner:", deployer.address);
    console.log("Initial BTC Price: $65,000");
    console.log("Collateral Ratio: 70-80% (random)");
    console.log("PayPal USD Mainnet Reference:", "0x6c3ea9036406852006290770BEdFcAbA0e23A0e8");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
