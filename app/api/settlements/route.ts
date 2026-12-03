import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
  Contract,
  JsonRpcProvider,
  Wallet,
  formatUnits,
  isAddress,
  keccak256,
  parseUnits,
  toUtf8Bytes,
  verifyMessage
} from "ethers";
import { calculateSettlement, DemoSeason, seasonTimestamps } from "@/lib/demo";
import { SettlementAuthorization, settlementAuthorizationMessage } from "@/lib/settlementAuth";

export const runtime = "nodejs";

const payoutAbi = [
  "function admin() view returns (address)",
  "function oracle() view returns (address)",
  "function payoutToken() view returns (address)",
  "function policyIdForSeasonRef(bytes32) view returns (uint256)",
  "function policies(uint256) view returns (bytes32,address,uint64,uint64,uint256,uint256,uint256,uint256,uint256,bool,uint256,uint256,uint256)",
  "function createPolicy(bytes32,address,uint64,uint64,uint256,uint256,uint256,uint256,uint256) returns (uint256)",
  "function settleSeason(uint256,uint256,uint256)",
  "function getSettlement(uint256) view returns (bool,uint256,uint256,uint256)",
  "event PolicyCreated(uint256 indexed policyId,bytes32 indexed seasonRef,address indexed farmerWallet)"
];

type RequestBody = SettlementAuthorization & { signature: string };

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
}

function emailConfiguration() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  const port = Number(SMTP_PORT);
  if (!SMTP_HOST || !Number.isInteger(port) || port < 1 || port > 65535 ||
      !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) {
    throw new Error("SMTP settings are incomplete.");
  }
  return {
    host: SMTP_HOST,
    port,
    secure: SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    from: SMTP_FROM
  };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!rawBody || typeof rawBody !== "object") {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }
  const body = rawBody as RequestBody;

  const {
    season, farmerWallet, email, priceFloor, quantity, weatherTrigger,
    weatherBenefit, maxPayout, issuedAt, signature
  } = body;
  if ((season !== "2024" && season !== "2025") ||
      !isAddress(farmerWallet) ||
      typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !isIntegerInRange(priceFloor, 0, 10000000) ||
      !isIntegerInRange(quantity, 1, 100000) ||
      !isIntegerInRange(weatherTrigger, 0, 10000) ||
      !isIntegerInRange(weatherBenefit, 0, 10000000) ||
      !isIntegerInRange(maxPayout, 1, 10000000) ||
      !isIntegerInRange(issuedAt, Date.now() - 5 * 60 * 1000, Date.now() + 60 * 1000) ||
      typeof signature !== "string") {
    return NextResponse.json({ error: "Invalid settlement inputs or authorization." }, { status: 400 });
  }

  const operatorAddress = process.env.ORACLE_OPERATOR_ADDRESS;
  if (!operatorAddress || !isAddress(operatorAddress)) {
    return NextResponse.json({ error: "Sepolia payout service is not configured." }, { status: 503 });
  }

  const authorization: SettlementAuthorization = {
    season, farmerWallet, email, priceFloor, quantity, weatherTrigger, weatherBenefit, maxPayout, issuedAt
  };
  try {
    let recovered: string;
    try {
      recovered = verifyMessage(settlementAuthorizationMessage(authorization), signature);
    } catch {
      return NextResponse.json({ error: "Wallet authorization is invalid." }, { status: 403 });
    }
    if (recovered.toLowerCase() !== operatorAddress.toLowerCase()) {
      return NextResponse.json({ error: "Wallet is not an authorized settlement operator." }, { status: 403 });
    }

    let mail: ReturnType<typeof emailConfiguration>;
    try {
      mail = emailConfiguration();
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Email is not configured." }, { status: 503 });
    }

    const rpcUrl = process.env.SEPOLIA_RPC_URL;
    const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
    const contractAddress = process.env.PAYOUT_CONTRACT_ADDRESS;
    if (!rpcUrl || !privateKey || !contractAddress || !isAddress(contractAddress)) {
      return NextResponse.json({ error: "Sepolia payout service is not configured." }, { status: 503 });
    }

    const provider = new JsonRpcProvider(rpcUrl);
    const network = await provider.getNetwork();
    if (network.chainId !== 11155111n) {
      return NextResponse.json({ error: "Payout service RPC must connect to Sepolia." }, { status: 503 });
    }
    const signer = new Wallet(privateKey, provider);
    const contract = new Contract(contractAddress, payoutAbi, signer);
    const [admin, oracle] = await Promise.all([contract.admin(), contract.oracle()]);
    if (admin.toLowerCase() !== signer.address.toLowerCase() ||
        oracle.toLowerCase() !== signer.address.toLowerCase()) {
      return NextResponse.json({ error: "Server wallet must be the contract admin and oracle." }, { status: 503 });
    }

    const calc = calculateSettlement({
      season: season as DemoSeason,
      priceFloor,
      coveredQuantity: quantity,
      weatherTrigger,
      weatherBenefit,
      maxPayout
    });
    const timestamps = seasonTimestamps[season];
    const seasonRef = keccak256(toUtf8Bytes(`KOLAR_TOMATO_${season}_${farmerWallet.toLowerCase()}_DEMO`));
    const priceFloorUnits = parseUnits(String(priceFloor), 18);
    const weatherBenefitUnits = parseUnits(String(weatherBenefit), 18);
    const maxPayoutUnits = parseUnits(String(maxPayout), 18);
    const amountDueUnits = parseUnits(String(calc.amountDue), 18);
    let policyId = await contract.policyIdForSeasonRef(seasonRef) as bigint;

    if (policyId === 0n) {
      const tokenAddress = await contract.payoutToken() as string;
      const token = new Contract(tokenAddress, ["function balanceOf(address) view returns (uint256)"], provider);
      const reserveBalance = await token.balanceOf(contractAddress) as bigint;
      if (reserveBalance < amountDueUnits) {
        return NextResponse.json({ error: "The test-token reserve is below the calculated payout amount." }, { status: 503 });
      }

      const created = await contract.createPolicy(
        seasonRef,
        farmerWallet,
        timestamps.start,
        timestamps.end,
        priceFloorUnits,
        quantity,
        weatherTrigger,
        weatherBenefitUnits,
        maxPayoutUnits
      );
      const createdReceipt = await created.wait();
      const createdEvent = createdReceipt.logs
        .map((log: { topics: string[]; data: string }) => {
          try { return contract.interface.parseLog(log); } catch { return null; }
        })
        .find((event: { name: string } | null) => event?.name === "PolicyCreated");
      if (!createdEvent) throw new Error("Policy creation transaction did not emit PolicyCreated.");
      policyId = createdEvent.args.policyId as bigint;
    } else {
      const policy = await contract.policies(policyId);
      if (policy[9]) {
        return NextResponse.json({ error: "A demo policy already exists for this farmer and season." }, { status: 409 });
      }
      if (policy[1].toLowerCase() !== farmerWallet.toLowerCase() ||
          policy[4] !== priceFloorUnits ||
          policy[5] !== BigInt(quantity) ||
          policy[6] !== BigInt(weatherTrigger) ||
          policy[7] !== weatherBenefitUnits ||
          policy[8] !== maxPayoutUnits) {
        return NextResponse.json({ error: "A different policy already exists for this farmer and season." }, { status: 409 });
      }
    }

    const tokenAddress = await contract.payoutToken() as string;
    const token = new Contract(tokenAddress, ["function balanceOf(address) view returns (uint256)"], provider);
    const reserveBalance = await token.balanceOf(contractAddress) as bigint;
    if (reserveBalance < amountDueUnits) {
      return NextResponse.json({ error: "The test-token reserve is below the calculated payout amount." }, { status: 503 });
    }

    const settled = await contract.settleSeason(
      policyId,
      calc.weatherStress,
      parseUnits(String(calc.priceShortfallPerUnit), 18)
    );
    await settled.wait();
    const record = await contract.getSettlement(policyId);
    const amountPaid = formatUnits(record[3] as bigint, 18);

    const transporter = nodemailer.createTransport({
      host: mail.host,
      port: mail.port,
      secure: mail.secure,
      auth: mail.auth
    });
    try {
      await transporter.sendMail({
        from: mail.from,
        to: email,
        subject: `HarvestShield demo settlement for ${season}`,
        text: [
          `Your HarvestShield ${season} season demo settlement has completed.`,
          `Demo token payout: ${amountPaid} HSD.`,
          `Transaction: https://sepolia.etherscan.io/tx/${settled.hash}`,
          "",
          "HSD is a valueless test token. This is a presentation prototype, not insurance or a real payment."
        ].join("\n")
      });
    } catch (error) {
      console.error("Settlement succeeded, but notification delivery failed.", error);
      return NextResponse.json({
        policyId: policyId.toString(),
        transactionHash: settled.hash,
        amountPaid,
        notificationSent: false,
        message: "Settlement succeeded on Sepolia, but the email could not be sent. Check SMTP configuration."
      }, { status: 200 });
    }

    return NextResponse.json({
      policyId: policyId.toString(),
      transactionHash: settled.hash,
      amountPaid,
      notificationSent: true
    });
  } catch (error) {
    console.error("Settlement request failed.", error);
    const detail = error instanceof Error ? error.message : "Unknown server error.";
    const status = detail.toLowerCase().includes("season already insured") ? 409 : 500;
    return NextResponse.json({
      error: status === 409
        ? "A demo policy already exists for this farmer and season."
        : "Could not complete the Sepolia settlement. Check the server logs and contract reserve."
    }, { status });
  }
}
