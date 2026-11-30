import { createPublicClient, http, formatUnits, parseAbiItem, pad } from "viem"; import { base } from "viem/chains";
const c = createPublicClient({ chain: base, transport: http("https://base-rpc.publicnode.com", { retryCount: 6, retryDelay: 1500 }) });
const jc="0xeE12e3829B86265795108E99F161757BBE89199C" as const;
const ev = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");
const users = {baby:"0x92015EAf50655b90e1addb1DA4D95a087e1b8AD3", wenx:"0x4C0E2A720ff8892eeD4a0B0728afdc767AD04fB3"} as const;
const latest = await c.getBlockNumber();
// deploy tx block: find via binary search on code
const lo=52742609n;
console.log("deploy block", lo, "latest", latest);
for (const [n,a] of Object.entries(users)) {
  const out: string[] = [];
  for (const dir of ["to"] as const) {
    let step = 50_000n;
    for (let from=lo; from<=latest; ) {
      const to = from+step-1n > latest ? latest : from+step-1n;
      try {
        const logs = await c.getLogs({ address: jc, event: ev, args: { [dir]: a } as any, fromBlock: from, toBlock: to });
        for (const l of logs) out.push(`${l.blockNumber} ${dir==="to"?"IN ":"OUT"} ${formatUnits(l.args.value!,18)} ${dir==="to"?l.args.from:l.args.to} ${l.transactionHash}`);
        from = to+1n;
      await new Promise(r=>setTimeout(r,150)); } catch (e) { step = step/2n; await new Promise(r=>setTimeout(r,2000)); if (step<500n) throw e; }
    }
  }
  out.sort((x,y)=>Number(BigInt(x.split(" ")[0])-BigInt(y.split(" ")[0])));
  console.log("=== "+n, out.length); for (const l of out) if (Math.abs(Number(l.split(/ +/)[2]))>=1) console.log(l);
}
