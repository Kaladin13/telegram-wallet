type ExtensionsDict = map<uint256, bool>

const TelegramPublicKey = 0xe7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d
const TelegramMiniAppId = 7308271882

struct Storage {
    isSignatureAllowed: bool
    seqno: uint32
    tgUserId: int128
    extensions: ExtensionsDict // from address hash to true
}

fun Storage.load() {
    return Storage.fromCell(contract.getData());
}

fun Storage.save(self) {
    contract.setData(self.toCell());
}
