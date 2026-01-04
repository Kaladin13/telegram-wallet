import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { Address, beginCell, Cell, Dictionary, internal, SendMode, toNano } from '@ton/core';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';
import { TelegramWallet } from '../wrappers/TgWallet';
import { ActionSendMsg, packActionsList } from '../wrappers/actions';

describe('TgWallet', () => {
    let code: Cell;

    beforeAll(async () => {
        code = await compile('TgWallet');
    });

    let blockchain: Blockchain;
    let deployer: SandboxContract<TreasuryContract>;
    let tgWallet: SandboxContract<TelegramWallet>;

    beforeEach(async () => {
        blockchain = await Blockchain.create();

        tgWallet = blockchain.openContract(
            TelegramWallet.createFromConfig(
                {
                    signatureAllowed: true,
                    tgUserId: 964514710n,
                    seqno: 0,
                    extensions: Dictionary.empty(),
                },
                code,
            ),
        );

        deployer = await blockchain.treasury('deployer');

        const deployResult = await tgWallet.sendDeploy(deployer.getSender(), toNano('0.05'));

        expect(deployResult.transactions).toHaveTransaction({
            from: deployer.address,
            to: tgWallet.address,
            deploy: true,
            success: true,
        });
    });

    it('should check valid signature', async () => {
        const simpleAction = new ActionSendMsg(
            SendMode.PAY_GAS_SEPARATELY,
            internal({
                to: Address.parse('UQB22lH8P_P2OitCe8UYRxpuDF5GVqCfYTL7PDz3OzbuHebu'),
                value: 1n,
            }),
        );

        const action = packActionsList([simpleAction]);

        // seqno + actions
        const payload = beginCell().storeUint(0, 32).storeSlice(action.beginParse());

        // console.log(payload.asCell().hash().toString('base64'));
        // feW//bdzRKnJAVybjkXnslnAmIPj6PJgoooIpp8YrLU=

        const signature = Buffer.from(
            'celnC1BqUN38eIE7PTMsdId-ksj-L1_Mq-vpq81x6A7CYeoWM8yAQ18ZqR4O0Y0X72izmLLOXOJXP9Of80wbDA',
            'base64url',
        );

        const tgMessage = beginCell()
            .storeInt(964514710, 128) // user id
            .storeUint(1767527873, 32) // auth date
            .storeBuffer(signature) // 128 + 32 + 512
            .storeSlice(payload.asSlice());

        const resp = await tgWallet.getTest(tgMessage.asCell());

        expect(resp).toBeTruthy();
    });
});
