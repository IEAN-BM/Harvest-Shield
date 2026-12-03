import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer account. Configure DEPLOYER_PRIVATE_KEY locally.");
  console.log("Deploying from:", deployer.address);

  const Token = await ethers.getContractFactory("HarvestShieldDemoToken");
  const token = await Token.deploy();
  await token.waitForDeployment();

  const tokenAddress = await token.getAddress();
  const Factory = await ethers.getContractFactory("HarvestShieldTokenPayoutDemo");
  const contract = await Factory.deploy(deployer.address, tokenAddress);
  await contract.waitForDeployment();

  const reserveAmount = ethers.parseUnits("100000", 18);
  await (await token.mint(deployer.address, reserveAmount)).wait();
  await (await token.approve(await contract.getAddress(), reserveAmount)).wait();
  await (await contract.fundReserve(reserveAmount)).wait();

  console.log("HarvestShieldDemoToken:", tokenAddress);
  console.log("HarvestShieldTokenPayoutDemo:", await contract.getAddress());
  console.log("Funded test-token reserve: 100000 HSD");
  console.log("Copy the payout contract address to PAYOUT_CONTRACT_ADDRESS in .env.local.");
  console.log("The deployer is configured as both admin and oracle for this demo.");
  console.log("The deployer key must remain server-side; configure ORACLE_OPERATOR_ADDRESS as the wallet allowed to authorize demo requests.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
