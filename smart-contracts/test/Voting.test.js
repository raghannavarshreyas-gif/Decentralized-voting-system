import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("Voting Contract", function () {
  let Voting;
  let voting;
  let owner;
  let voter1;
  let voter2;
  let nonRegistered;

  beforeEach(async function () {
    [owner, voter1, voter2, nonRegistered] = await ethers.getSigners();
    Voting = await ethers.getContractFactory("Voting");
    voting = await Voting.deploy();
  });

  it("should initialize with owner as admin and voting open", async function () {
    expect(await voting.admin()).to.equal(owner.address);
    expect(await voting.votingOpen()).to.equal(true);
  });

  it("should allow admin to add candidates", async function () {
    await voting.addCandidate("Arjun Mehta", "NPP");
    await voting.addCandidate("Priya Sharma", "UDF");

    expect(await voting.candidatesCount()).to.equal(2);

    const c1 = await voting.candidates(1);
    expect(c1.name).to.equal("Arjun Mehta");
    expect(c1.party).to.equal("NPP");
    expect(c1.voteCount).to.equal(0);
  });

  it("should register a voter and allow them to vote", async function () {
    await voting.addCandidate("Arjun Mehta", "NPP");
    await voting.registerVoter(voter1.address);

    const voterStateBefore = await voting.voters(voter1.address);
    expect(voterStateBefore.isRegistered).to.equal(true);
    expect(voterStateBefore.hasVoted).to.equal(false);

    await voting.connect(voter1).vote(1);

    const voterStateAfter = await voting.voters(voter1.address);
    expect(voterStateAfter.hasVoted).to.equal(true);
    expect(voterStateAfter.votedCandidateId).to.equal(1);

    const c1 = await voting.candidates(1);
    expect(c1.voteCount).to.equal(1);
  });

  it("should not allow non-registered voters to vote", async function () {
    await voting.addCandidate("Arjun Mehta", "NPP");
    await expect(voting.connect(nonRegistered).vote(1)).to.be.revertedWith("Not registered");
  });

  it("should not allow double voting", async function () {
    await voting.addCandidate("Arjun Mehta", "NPP");
    await voting.registerVoter(voter1.address);

    await voting.connect(voter1).vote(1);
    await expect(voting.connect(voter1).vote(1)).to.be.revertedWith("Already voted");
  });

  it("should verify and allow voting with hashed credentials", async function () {
    await voting.addCandidate("Arjun Mehta", "NPP");

    const voterId = "VTR-X7K2PL-2025";
    const secretKey = "SK-3FA2B891-C4D1-7E2F";
    
    // Hash credentials using keccak256
    const credentialsString = `${voterId}:${secretKey}`;
    const credentialHash = ethers.solidityPackedKeccak256(["string"], [credentialsString]);

    await voting.registerVoterWithHash(voter1.address, credentialHash);
    
    // Attempt vote with valid credentials
    await voting.connect(voter1).voteWithCredentials(1, voterId, secretKey);

    const voterState = await voting.voters(voter1.address);
    expect(voterState.hasVoted).to.equal(true);

    const c1 = await voting.candidates(1);
    expect(c1.voteCount).to.equal(1);
  });

  it("should fail vote with incorrect credentials", async function () {
    await voting.addCandidate("Arjun Mehta", "NPP");

    const voterId = "VTR-X7K2PL-2025";
    const secretKey = "SK-3FA2B891-C4D1-7E2F";
    const credentialsString = `${voterId}:${secretKey}`;
    const credentialHash = ethers.solidityPackedKeccak256(["string"], [credentialsString]);

    await voting.registerVoterWithHash(voter1.address, credentialHash);

    // Vote with invalid secret key
    await expect(
      voting.connect(voter1).voteWithCredentials(1, voterId, "SK-WRONG-KEY")
    ).to.be.revertedWith("Invalid voter credentials");
  });
});
