import "messages"
import "storage"

// example of telegram response string:
// '7308271882:WebAppData\nauth_date=1767507608\ninit_data={"user":{"id":964514710}}\npayload=hash'

// to replicate this on-chain, we need some consts
const AsciiNewline = 0x0A
const TelegramPrefix = "7308271882:WebAppData"
const AuthDateParam = "auth_date="
// hex for 'init_data={"user":{"id":'
const UserIdParam = stringHexToSlice("696e69745f646174613d7b2275736572223a7b226964223a")
// hex for '}}\npayload='
const PayloadParam = stringHexToSlice("7d7d0a7061796c6f61643d")

fun TelegramMessage.isTelegramSignatureValid(self) {
    val tgCheckString = beginCell()
        .storeSlice(TelegramPrefix)
        .storeUint(AsciiNewline, 8)
        .storeSlice(AuthDateParam)
        .storeSlice(intToAscii(self.authDate))
        .storeUint(AsciiNewline, 8)
        .storeSlice(UserIdParam)
        .storeSlice(intToAscii(self.tgUserId))
        .storeSlice(PayloadParam)
        .storeAny(self.request.toCell().hash())
        .toSlice();
        
    return isSliceSignatureValid(tgCheckString, self.tgSignature as slice, TelegramPublicKey);
}

fun intToAscii(num: int): slice {
    if (num == 0) {
        return beginCell().storeUint(0x30, 8).toSlice();
    }

    var div = 1;
    while (div <= num / 10) {
        div *= 10;
    }

    var n = num;
    var b = beginCell();
    while (div > 0) {
        val digit = n / div;
        n = n % div;
        b = b.storeUint(0x30 + digit, 8);
        div /= 10;
    }

    return b.toSlice();
}