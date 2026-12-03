import { expect } from "chai";
import { ethers } from "hardhat";

describe("HarvestShieldTokenPayoutDemo", function () {
  async function deployFixture(fundReserve = true) {
    const [admin, oracle, farmer, stranger] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("HarvestShieldDemoToken");
    const token = await Token.deploy();
    await token.waitForDeployment();

    const Factory = await ethers.getContractFactory("HarvestShieldTokenPayoutDemo");
    const contract = await Factory.deploy(oracle.address, await token.getAddress());
    await contract.waitForDeployment();

    const reserve = ethers.parseUnits("10000", 18);
    if (fundReserve) {
      await token.mint(admin.address, reserve);
      await token.approve(await contract.getAddress(), reserve);
      await contract.fundReserve(reserve);
    }
    return { contract, token, admin, oracle, farmer, stranger, reserve };
  }

  async function createExpiredPolicy(contract: any, farmer: string, label = "TEST") {
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    const ref = ethers.keccak256(ethers.toUtf8Bytes(label));
    const policyId = await contract.nextPolicyId();
    await contract.createPolicy(
      ref,
      farmer,
      now - 200,
      now - 100,
      ethers.parseUnits("1300", 18),
      10,
      1500,
      ethers.parseUnits("1500", 18),
      ethers.parseUnits("3000", 18)
    );
    return policyId;
  }

  it("transfers the capped settlement amount to the farmer", async function () {
    const { contract, token, oracle, farmer } = await deployFixture();
    const id = await createExpiredPolicy(contract, farmer.address);
    await expect(contract.connect(oracle).settleSeason(
      id, 2000, ethers.parseUnits("200", 18)
    )).to.emit(contract, "SeasonPaid");

    const [settled, weather, price, paid] = await contract.getSettlement(id);
    expect(settled).to.equal(true);
    expect(weather).to.equal(ethers.parseUnits("1500", 18));
    expect(price).to.equal(ethers.parseUnits("2000", 18));
    expect(paid).to.equal(ethers.parseUnits("3000", 18));
    expect(await token.balanceOf(farmer.address)).to.equal(ethers.parseUnits("3000", 18));
  });

  it("does not mark a policy settled when the reserve cannot pay", async function () {
    const { contract, token, admin, oracle, farmer, reserve } = await deployFixture(false);
    const id = await createExpiredPolicy(contract, farmer.address);
    await expect(contract.connect(oracle).settleSeason(id, 2000, 0))
      .to.be.revertedWith("reserve too low");
    expect((await contract.getSettlement(id))[0]).to.equal(false);

    await token.mint(admin.address, reserve);
    await token.approve(await contract.getAddress(), reserve);
    await contract.fundReserve(reserve);
    await contract.connect(oracle).settleSeason(id, 2000, 0);
    expect((await contract.getSettlement(id))[0]).to.equal(true);
  });

  it("prevents duplicate policies for the same season reference", async function () {
    const { contract, farmer } = await deployFixture();
    await createExpiredPolicy(contract, farmer.address, "SAME_SEASON");
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    await expect(contract.createPolicy(
      ethers.keccak256(ethers.toUtf8Bytes("SAME_SEASON")),
      farmer.address,
      now - 200,
      now - 100,
      ethers.parseUnits("1300", 18),
      10,
      1500,
      ethers.parseUnits("1500", 18),
      ethers.parseUnits("3000", 18)
    )).to.be.revertedWith("season already insured");
  });

  it("restricts settlements to the oracle and still rejects unsettled future seasons", async function () {
    const { contract, oracle, farmer, stranger } = await deployFixture();
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    await contract.createPolicy(
      ethers.keccak256(ethers.toUtf8Bytes("FUTURE")),
      farmer.address,
      now + 10,
      now + 100,
      ethers.parseUnits("1300", 18),
      10,
      1500,
      ethers.parseUnits("1500", 18),
      ethers.parseUnits("3000", 18)
    );
    await expect(contract.connect(oracle).settleSeason(1, 2000, 0))
      .to.be.revertedWith("season not ended");

    const id = await createExpiredPolicy(contract, farmer.address, "ORACLE_ONLY");
    await expect(contract.connect(stranger).settleSeason(id, 2000, 0))
      .to.be.revertedWith("not oracle");
  });
});
