import {
    Address,
    beginCell,
    Cell,
    Contract,
    ContractABI,
    contractAddress,
    ContractProvider,
    Sender,
    SendMode
} from '@ton/core';

export type TgWalletConfig = {};

export function tgWalletConfigToCell(config: TgWalletConfig): Cell {
    return beginCell().endCell();
}

export class TgWallet implements Contract {
    abi: ContractABI = { name: 'TgWallet' }

    constructor(readonly address: Address, readonly init?: { code: Cell; data: Cell }) {}

    static createFromAddress(address: Address) {
        return new TgWallet(address);
    }

    static createFromConfig(config: TgWalletConfig, code: Cell, workchain = 0) {
        const data = tgWalletConfigToCell(config);
        const init = { code, data };
        return new TgWallet(contractAddress(workchain, init), init);
    }

    async sendDeploy(provider: ContractProvider, via: Sender, value: bigint) {
        await provider.internal(via, {
            value,
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell().endCell(),
        });
    }
}
