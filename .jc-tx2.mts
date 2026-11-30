import { createPublicClient, http, formatGwei } from "viem"; import { base } from "viem/chains";
const c = createPublicClient({ chain: base, transport: http("https://base-rpc.publicnode.com") });
const hs = {
 "50→baby":"0xbf66dbe46bb351eb9ab83e0bb3a071f603f6abbf50ec8b751279b8a8f5f7c11f",
 "50→wenx":"0x62a7d9a0f523b519c2aae0e086ed1ee937b7cf694eded8a0cb7322b7ebefa10e",
 "app commission 22:05":"0x89209accb2ef6b83c13c9e89f78af93d6bd3663747f2faeef157baf1ae6f8697",
 "app subscribe 22:05":"0x30a2a2930e2f291ee0aa65bc8dc050ded338f41704d25a16fb4bf2966827ac34",
 "100 grant 10/26":"0xe9d8c70ca74811c798498a1f06ad8865d6191f023993bcf10ff267c94be13c53"};
for (const [k,h] of Object.entries(hs)) { const t = await c.getTransaction({hash:h as `0x${string}`});
 console.log(k.padEnd(22), "nonce", t.nonce, "type", t.type, "maxFee", t.maxFeePerGas?formatGwei(t.maxFeePerGas):"-", "tip", t.maxPriorityFeePerGas?formatGwei(t.maxPriorityFeePerGas):"-", "gas", t.gas, "from", t.from.slice(0,8)); }
