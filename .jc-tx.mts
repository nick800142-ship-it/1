import { createPublicClient, http } from "viem"; import { base } from "viem/chains";
const c = createPublicClient({ chain: base, transport: http("https://base-rpc.publicnode.com") });
for (const h of ["0xbf66dbe46bb351eb9ab83e0bb3a071f603f6abbf50ec8b751279b8a8f5f7c11f","0x62a7d9a0f523b519c2aae0e086ed1ee937b7cf694eded8a0cb7322b7ebefa10e","0xe9d8c70ca74811c798498a1f06ad8865d6191f023993bcf10ff267c94be13c53"]) {
  const t = await c.getTransaction({ hash: h as `0x${string}` }); const b = await c.getBlock({ blockNumber: t.blockNumber! });
  console.log(h.slice(0,12), new Date(Number(b.timestamp)*1000).toISOString(), "from", t.from, "to", t.to, "nonce", t.nonce, "input", t.input.slice(0,10), "len", t.input.length);
}
const hot="0x9FB5c5315Dc4329BFd04c17AB099a2e01327377F" as const;
console.log("hot nonce now", await c.getTransactionCount({address:hot}));
