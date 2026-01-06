import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { Address, beginCell, Cell, Dictionary, internal, SendMode, toNano } from '@ton/core';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';
import { Opcodes, TelegramWallet } from '../wrappers/TgWallet';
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
                    tgUserId: 964514710n, // tg id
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
        console.log(tgWallet.address.toString({bounceable: false, testOnly: true}));
        const f = Address.parse('UQBCFxl-tRSfqwl3CDCMNZ3IAVM1SmBVDlcUvju4SZ80mzRk')
        console.log(f.toString({bounceable: false, testOnly: true}));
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

    it('should validate transfer internal', async () => {
        const testAddress = Address.parse('UQB22lH8P_P2OitCe8UYRxpuDF5GVqCfYTL7PDz3OzbuHebu');

        const simpleAction = new ActionSendMsg(
            SendMode.PAY_GAS_SEPARATELY,
            internal({
                to: testAddress,
                value: 1n,
            }),
        );

        const action = packActionsList([simpleAction]);

        // seqno + actions
        const payload = beginCell().storeUint(0, 32).storeSlice(action.beginParse());

        const signature = Buffer.from(
            'BKBHkObUp71ldri5BkGp_dszpneIAzae95ignSoVo_LGyJND20i_t_F2pwvssAAjfPZ3aQWODV0QOnSfa65RDA',
            'base64url',
        );

        const tgMessage = beginCell()
            .storeInt(964514710, 128) // user id
            .storeUint(1767600023, 32) // auth date
            .storeBuffer(signature) // 128 + 32 + 512
            .storeSlice(payload.asSlice());

        const res = await tgWallet.sendInternal(deployer.getSender(), {
            value: toNano(1),
            body: beginCell().storeUint(Opcodes.auth_signed_internal, 32).storeSlice(tgMessage.asSlice()).asCell(),
            bounce: false,
        });

        expect(res.transactions).toHaveTransaction({
            from: tgWallet.address,
            to: testAddress,
            value: 1n,
        });
    });

    it('should validate transfer external', async () => {
        const testAddress = Address.parse('UQB22lH8P_P2OitCe8UYRxpuDF5GVqCfYTL7PDz3OzbuHebu');

        const simpleAction = new ActionSendMsg(
            SendMode.PAY_GAS_SEPARATELY,
            internal({
                to: testAddress,
                value: 1n,
            }),
        );

        const action = packActionsList([simpleAction]);

        // seqno + actions
        const payload = beginCell().storeUint(0, 32).storeSlice(action.beginParse());

        const signature = Buffer.from(
            'ddZzsY4ztlkirrz-aLu12E2VwGvgYkW6WQZ5K0DNkQe37ATP7S6v2OJku0mkaVfbDQvCt41wA5PB3wWZ1WsHDw',
            'base64url',
        );

        const tgMessage = beginCell()
            .storeInt(964514710, 128) // user id
            .storeUint(1767600443, 32) // auth date
            .storeBuffer(signature) // 128 + 32 + 512
            .storeSlice(payload.asSlice());

        const res = await tgWallet.sendExternal(
            beginCell().storeUint(Opcodes.auth_signed, 32).storeSlice(tgMessage.asSlice()).asCell(),
        );

        expect(res.transactions).toHaveTransaction({
            from: tgWallet.address,
            to: testAddress,
            value: 1n,
        });
    });
});
