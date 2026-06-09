import pkg from "hardhat";
const { ethers } = pkg;
import fs from "fs";
import path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // 1. Deploy VoterRegistry
  const VoterRegistry = await ethers.getContractFactory("VoterRegistry");
  const voterRegistry = await VoterRegistry.deploy();
  await voterRegistry.waitForDeployment();
  const voterRegistryAddress = await voterRegistry.getAddress();
  console.log("VoterRegistry deployed to:", voterRegistryAddress);

  // 2. Deploy Voting
  const Voting = await ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();
  await voting.waitForDeployment();
  const votingAddress = await voting.getAddress();
  console.log("Voting deployed to:", votingAddress);

  // 3. Pre-register sample candidates
  console.log("Adding sample candidates...");
  const tx1 = await voting.addCandidate("Arjun Mehta", "National Progress Party (NPP)");
  await tx1.wait();
  const tx2 = await voting.addCandidate("Priya Sharma", "United Democratic Front (UDF)");
  await tx2.wait();
  const tx3 = await voting.addCandidate("Rahul Nair", "Green Future Alliance (GFA)");
  await tx3.wait();
  console.log("Candidates registered successfully!");

  // 4. Save deployed addresses to a file for backend & frontend
  const configDir = path.resolve("./deployment-config");
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  const addresses = {
    voterRegistry: voterRegistryAddress,
    voting: votingAddress,
    network: pkg.network.name
  };

  fs.writeFileSync(
    path.join(configDir, "addresses.json"),
    JSON.stringify(addresses, null, 2)
  );
  console.log("Deployment config written to", path.join(configDir, "addresses.json"));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
