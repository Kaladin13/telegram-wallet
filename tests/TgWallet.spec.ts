import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { Cell, toNano } from '@ton/core';
import { TgWallet } from '../wrappers/TgWallet';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';

describe('TgWallet', () => {
    let code: Cell;

    beforeAll(async () => {
        code = await compile('TgWallet');
    });

    let blockchain: Blockchain;
    let deployer: SandboxContract<TreasuryContract>;
    let tgWallet: SandboxContract<TgWallet>;

    beforeEach(async () => {
        blockchain = await Blockchain.create();

        tgWallet = blockchain.openContract(TgWallet.createFromConfig({}, code));

        deployer = await blockchain.treasury('deployer');

        const deployResult = await tgWallet.sendDeploy(deployer.getSender(), toNano('0.05'));

        expect(deployResult.transactions).toHaveTransaction({
            from: deployer.address,
            to: tgWallet.address,
            deploy: true,
            success: true,
        });
    });

    it('should deploy', async () => {
        // the check is done inside beforeEach
        // blockchain and tgWallet are ready to use
    });
});
