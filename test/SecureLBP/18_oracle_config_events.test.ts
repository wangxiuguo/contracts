import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { deployLbpWithPoolFixture } from "../utils/lbpFixtures";

describe("SecureLBP – 18_oracle_config_events", function () {
    it("emits PriceJumpThresholdSet event when setting price jump threshold", async function () {
        const { oracle, owner } = await loadFixture(deployLbpWithPoolFixture);

        const newThreshold = 500n;
        await expect(
            oracle.connect(owner).setPriceJumpThreshold(newThreshold)
        ).to.emit(oracle, "PriceJumpThresholdSet")
            .withArgs(newThreshold);

        expect(await oracle.priceJumpThresholdBP()).to.equal(newThreshold);
    });

    it("emits PauseDurationSet event when setting pause duration", async function () {
        const { oracle, owner } = await loadFixture(deployLbpWithPoolFixture);

        const newDuration = 3600n;
        await expect(
            oracle.connect(owner).setPauseDuration(newDuration)
        ).to.emit(oracle, "PauseDurationSet")
            .withArgs(newDuration);

        expect(await oracle.pauseDuration()).to.equal(newDuration);
    });

    it("emits CooldownSet event when setting cooldown", async function () {
        const { oracle, owner } = await loadFixture(deployLbpWithPoolFixture);

        const newCooldown = 600n;
        await expect(
            oracle.connect(owner).setCooldown(newCooldown)
        ).to.emit(oracle, "CooldownSet")
            .withArgs(newCooldown);

        expect(await oracle.cooldown()).to.equal(newCooldown);
    });

    it("reverts when non-owner sets price jump threshold", async function () {
        const { oracle, user1 } = await loadFixture(deployLbpWithPoolFixture);

        await expect(
            oracle.connect(user1).setPriceJumpThreshold(500)
        ).to.be.revertedWith("not owner");
    });

    it("reverts when non-owner sets pause duration", async function () {
        const { oracle, user1 } = await loadFixture(deployLbpWithPoolFixture);

        await expect(
            oracle.connect(user1).setPauseDuration(3600)
        ).to.be.revertedWith("not owner");
    });

    it("reverts when non-owner sets cooldown", async function () {
        const { oracle, user1 } = await loadFixture(deployLbpWithPoolFixture);

        await expect(
            oracle.connect(user1).setCooldown(600)
        ).to.be.revertedWith("not owner");
    });

    it("reverts when price jump threshold is zero", async function () {
        const { oracle, owner } = await loadFixture(deployLbpWithPoolFixture);

        await expect(
            oracle.connect(owner).setPriceJumpThreshold(0)
        ).to.be.revertedWith("invalid threshold");
    });

    it("reverts when price jump threshold exceeds BP_SCALE", async function () {
        const { oracle, owner } = await loadFixture(deployLbpWithPoolFixture);

        await expect(
            oracle.connect(owner).setPriceJumpThreshold(10001)
        ).to.be.revertedWith("invalid threshold");
    });

    it("reverts when pause duration is zero", async function () {
        const { oracle, owner } = await loadFixture(deployLbpWithPoolFixture);

        await expect(
            oracle.connect(owner).setPauseDuration(0)
        ).to.be.revertedWith("duration must be > 0");
    });

    it("reverts when cooldown is zero", async function () {
        const { oracle, owner } = await loadFixture(deployLbpWithPoolFixture);

        await expect(
            oracle.connect(owner).setCooldown(0)
        ).to.be.revertedWith("cooldown must be > 0");
    });
});
