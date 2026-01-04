import { toNano } from '@ton/core';
import { TgWallet } from '../wrappers/TgWallet';
import { compile, NetworkProvider } from '@ton/blueprint';

export async function run(provider: NetworkProvider) {
    const tgWallet = provider.open(TgWallet.createFromConfig({}, await compile('TgWallet')));

    await tgWallet.sendDeploy(provider.sender(), toNano('0.05'));

    await provider.waitForDeploy(tgWallet.address);

    // run methods on `tgWallet`
}
