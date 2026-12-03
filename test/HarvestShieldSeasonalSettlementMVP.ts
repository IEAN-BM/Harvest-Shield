import { expect } from "chai";
import { ethers } from "hardhat";

describe("HarvestShieldSeasonalSettlementMVP", function () {
  async function deployFixture() {
    const [admin, oracle, stranger] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("HarvestShieldSeasonalSettlementMVP");
    const contract = await Factory.deploy(oracle.address);
    await contract.waitForDeployment();
    return { contract, admin, oracle, stranger };
  }

  async function createExpiredPolicy(contract: any, cap = 5000n) {
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    const start = now - 200;
    const end = now - 100;
    const policyId = await contract.nextPolicyId();
    const tx = await contract.createPolicy(
      ethers.keccak256(ethers.toUtf8Bytes("KOLAR_TOMATO_TEST")),
      start, end, 1300, 10, 1500, 1500, cap
    );
    await tx.wait();
    return policyId;
  }

  it("records a combined cumulative settlement, capped at the policy maximum", async function () {
    const { contract, oracle } = await deployFixture();
    const id = await createExpiredPolicy(contract, 3000n);
    await expect(contract.connect(oracle).settleSeason(id, 2000, 200))
      .to.emit(contract, "SeasonSettled");
    const [settled, weather, price, due] = await contract.getSettlement(id);
    expect(settled).to.equal(true);
    expect(weather).to.equal(1500n);
    expect(price).to.equal(2000n);
    expect(due).to.equal(3000n);
  });

  it("allows weather and price components to trigger independently", async function () {
    const { contract, oracle } = await deployFixture();
    const id = await createExpiredPolicy(contract);
    await contract.connect(oracle).settleSeason(id, 0, 200);
    const [, weather, price, due] = await contract.getSettlement(id);
    expect(weather).to.equal(0n);
    expect(price).to.equal(2000n);
    expect(due).to.equal(2000n);
  });

  it("blocks settlement before season end and duplicate settlement", async function () {
    const { contract, oracle } = await deployFixture();
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    await contract.createPolicy(ethers.keccak256(ethers.toUtf8Bytes("FUTURE")), now + 10, now + 100, 1300, 10, 1000, 1000, 5000);
    await expect(contract.connect(oracle).settleSeason(1, 2000, 200)).to.be.revertedWith("season not ended");

    const id = await createExpiredPolicy(contract);
    await contract.connect(oracle).settleSeason(id, 2000, 200);
    await expect(contract.connect(oracle).settleSeason(id, 2000, 200)).to.be.revertedWith("already settled");
  });

  it("restricts settlement to the configured oracle", async function () {
    const { contract, stranger } = await deployFixture();
    const id = await createExpiredPolicy(contract);
    await expect(contract.connect(stranger).settleSeason(id, 2000, 200)).to.be.revertedWith("not oracle");
  });
});
