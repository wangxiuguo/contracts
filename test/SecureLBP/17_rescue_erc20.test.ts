import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture, time } from "@nomicfoundation/hardhat-network-helpers";
import { deployLbpWithPoolFixture } from "../utils/lbpFixtures";

describe("SecureLBP – 17_rescue_erc20", function () {
    it("allows owner to rescue non-sale tokens", async function () {
        const { lbp, owner, other, token } = await loadFixture(deployLbpWithPoolFixture);

        const OtherToken = await ethers.getContractFactory("TestToken");
        const otherToken = await OtherToken.deploy(ethers.parseEther("1000"));
        await otherToken.waitForDeployment();

        await otherToken.transfer(await lbp.getAddress(), ethers.parseEther("100"));

        const balanceBefore = await otherToken.balanceOf(owner.address);
        await lbp.connect(owner).rescueERC20(
            await otherToken.getAddress(),
            owner.address,
            ethers.parseEther("25")
        );

        expect(await otherToken.balanceOf(owner.address)).to.equal(balanceBefore + ethers.parseEther("25"));
        expect(await otherToken.balanceOf(await lbp.getAddress())).to.equal(ethers.parseEther("75"));
    });

    it("reverts when rescuing sale token", async function () {
        const { lbp, owner, token } = await loadFixture(deployLbpWithPoolFixture);

        await token.transfer(await lbp.getAddress(), ethers.parseEther("10"));

        await expect(
            lbp.connect(owner).rescueERC20(await token.getAddress(), owner.address, 1)
        ).to.be.revertedWithCustomError(lbp, "RescueSaleToken");
    });

    it("reverts when recipient is zero address", async function () {
        const { lbp, owner, token } = await loadFixture(deployLbpWithPoolFixture);

        const OtherToken = await ethers.getContractFactory("TestToken");
        const otherToken = await OtherToken.deploy(ethers.parseEther("1000"));
        await otherToken.waitForDeployment();

        await otherToken.transfer(await lbp.getAddress(), ethers.parseEther("100"));

        await expect(
            lbp.connect(owner).rescueERC20(
                await otherToken.getAddress(),
                ethers.ZeroAddress,
                ethers.parseEther("10")
            )
        ).to.be.revertedWithCustomError(lbp, "ZeroTreasury");
    });

    it("emits ERC20Rescued event on successful rescue", async function () {
        const { lbp, owner } = await loadFixture(deployLbpWithPoolFixture);

        const OtherToken = await ethers.getContractFactory("TestToken");
        const otherToken = await OtherToken.deploy(ethers.parseEther("1000"));
        await otherToken.waitForDeployment();

        const amount = ethers.parseEther("50");
        await otherToken.transfer(await lbp.getAddress(), amount);

        await expect(
            lbp.connect(owner).rescueERC20(
                await otherToken.getAddress(),
                owner.address,
                amount
            )
        ).to.emit(lbp, "ERC20Rescued")
            .withArgs(await otherToken.getAddress(), owner.address, amount);
    });

    it("reverts when non-owner tries to rescue", async function () {
        const { lbp, user1, token } = await loadFixture(deployLbpWithPoolFixture);

        const OtherToken = await ethers.getContractFactory("TestToken");
        const otherToken = await OtherToken.deploy(ethers.parseEther("1000"));
        await otherToken.waitForDeployment();

        await otherToken.transfer(await lbp.getAddress(), ethers.parseEther("100"));

        await expect(
            lbp.connect(user1).rescueERC20(
                await otherToken.getAddress(),
                user1.address,
                1
            )
        ).to.be.revertedWith("Ownable: caller is not the owner");
    });
});
