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
        .storeSlice(intToAscii10(self.authDate))
        .storeUint(AsciiNewline, 8)
        .storeSlice(UserIdParam)
        .storeSlice(intToAscii(self.tgUserId))
        .storeSlice(PayloadParam)
        .storeAny(self.request.toCell().hash())
        .toSlice();
        
    return isSliceSignatureValid(tgCheckString, self.tgSignature as slice, TelegramPublicKey);
}

fun intToAscii10(num: int): slice {
    var x = num;
    val d9 = x / 1000000000; x -= d9 * 1000000000;
    val d8 = x / 100000000;  x -= d8 * 100000000;
    val d7 = x / 10000000;   x -= d7 * 10000000;
    val d6 = x / 1000000;    x -= d6 * 1000000;
    val d5 = x / 100000;     x -= d5 * 100000;
    val d4 = x / 10000;      x -= d4 * 10000;
    val d3 = x / 1000;       x -= d3 * 1000;
    val d2 = x / 100;        x -= d2 * 100;
    val d1 = x / 10;         x -= d1 * 10;
    val d0 = x;

    return beginCell()
        .storeUint(0x30 + d9, 8).storeUint(0x30 + d8, 8)
        .storeUint(0x30 + d7, 8).storeUint(0x30 + d6, 8)
        .storeUint(0x30 + d5, 8).storeUint(0x30 + d4, 8)
        .storeUint(0x30 + d3, 8).storeUint(0x30 + d2, 8)
        .storeUint(0x30 + d1, 8).storeUint(0x30 + d0, 8)
        .toSlice();
}

fun intToAscii(num: int): slice {
    if (num == 0) {
        return beginCell().storeUint(0x30, 8).toSlice();
    }

    var x = num;
    val d9 = x / 1000000000; x -= d9 * 1000000000;
    val d8 = x / 100000000;  x -= d8 * 100000000;
    val d7 = x / 10000000;   x -= d7 * 10000000;
    val d6 = x / 1000000;    x -= d6 * 1000000;
    val d5 = x / 100000;     x -= d5 * 100000;
    val d4 = x / 10000;      x -= d4 * 10000;
    val d3 = x / 1000;       x -= d3 * 1000;
    val d2 = x / 100;        x -= d2 * 100;
    val d1 = x / 10;         x -= d1 * 10;
    val d0 = x;

    if (d9 != 0) {
        return beginCell()
            .storeUint(0x30 + d9, 8).storeUint(0x30 + d8, 8)
            .storeUint(0x30 + d7, 8).storeUint(0x30 + d6, 8)
            .storeUint(0x30 + d5, 8).storeUint(0x30 + d4, 8)
            .storeUint(0x30 + d3, 8).storeUint(0x30 + d2, 8)
            .storeUint(0x30 + d1, 8).storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d8 != 0) {
        return beginCell()
            .storeUint(0x30 + d8, 8).storeUint(0x30 + d7, 8)
            .storeUint(0x30 + d6, 8).storeUint(0x30 + d5, 8)
            .storeUint(0x30 + d4, 8).storeUint(0x30 + d3, 8)
            .storeUint(0x30 + d2, 8).storeUint(0x30 + d1, 8)
            .storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d7 != 0) {
        return beginCell()
            .storeUint(0x30 + d7, 8).storeUint(0x30 + d6, 8)
            .storeUint(0x30 + d5, 8).storeUint(0x30 + d4, 8)
            .storeUint(0x30 + d3, 8).storeUint(0x30 + d2, 8)
            .storeUint(0x30 + d1, 8).storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d6 != 0) {
        return beginCell()
            .storeUint(0x30 + d6, 8).storeUint(0x30 + d5, 8)
            .storeUint(0x30 + d4, 8).storeUint(0x30 + d3, 8)
            .storeUint(0x30 + d2, 8).storeUint(0x30 + d1, 8)
            .storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d5 != 0) {
        return beginCell()
            .storeUint(0x30 + d5, 8).storeUint(0x30 + d4, 8)
            .storeUint(0x30 + d3, 8).storeUint(0x30 + d2, 8)
            .storeUint(0x30 + d1, 8).storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d4 != 0) {
        return beginCell()
            .storeUint(0x30 + d4, 8).storeUint(0x30 + d3, 8)
            .storeUint(0x30 + d2, 8).storeUint(0x30 + d1, 8)
            .storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d3 != 0) {
        return beginCell()
            .storeUint(0x30 + d3, 8).storeUint(0x30 + d2, 8)
            .storeUint(0x30 + d1, 8).storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d2 != 0) {
        return beginCell()
            .storeUint(0x30 + d2, 8).storeUint(0x30 + d1, 8)
            .storeUint(0x30 + d0, 8)
            .toSlice();
    }
    if (d1 != 0) {
        return beginCell()
            .storeUint(0x30 + d1, 8).storeUint(0x30 + d0, 8)
            .toSlice();
    }

    return beginCell().storeUint(0x30 + d0, 8).toSlice();
}
