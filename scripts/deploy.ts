import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer account. Configure DEPLOYER_PRIVATE_KEY locally.");
  console.log("Deploying from:", deployer.address);

  const Factory = await ethers.getContractFactory("HarvestShieldSeasonalSettlementMVP");
  const contract = await Factory.deploy(deployer.address);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("HarvestShieldSeasonalSettlementMVP:", address);
  console.log("Copy this address to NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local.");
  console.log("The deployer is configured as both admin and oracle for this demo.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
